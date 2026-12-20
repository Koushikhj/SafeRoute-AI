
import HelpCentre from "../models/HelpCentre.js";

// Overpass API endpoints
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

const SEARCH_RADIUS = 5000;
const CACHE_DURATION = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 100;

const cache = new Map();

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Calculate straight-line distance in kilometres
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const earthRadius = 6371;
  const toRadians = (degree) => (degree * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return Number(
    (
      earthRadius *
      2 *
      Math.asin(Math.sqrt(Math.min(1, a)))
    ).toFixed(2)
  );
};

// Fetch data from Overpass with limited fallback
const fetchOverpassData = async (lat, lon) => {
  const query = `
    [out:json][timeout:15];
    (
      nwr["amenity"="hospital"](around:${SEARCH_RADIUS},${lat},${lon});
      nwr["amenity"="police"](around:${SEARCH_RADIUS},${lat},${lon});
      nwr["amenity"="fire_station"](around:${SEARCH_RADIUS},${lat},${lon});
    );
    out center;
  `;

  for (let i = 0; i < OVERPASS_ENDPOINTS.length; i++) {
    const endpoint = OVERPASS_ENDPOINTS[i];

    try {
      const url = `${endpoint}?${new URLSearchParams({
        data: query,
      })}`;

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
          "User-Agent": "SafeRouteAI/2.0",
        },
        signal: AbortSignal.timeout(20000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const rawData = await response.text();
      const data = JSON.parse(rawData);

      if (!Array.isArray(data.elements) || data.remark) {
        throw new Error("Incomplete Overpass response");
      }

      console.log("Overpass API connected:", endpoint);

      return data.elements;
    } catch (error) {
      console.error(
        `Overpass failed (${endpoint}):`,
        error.message
      );

      if (i < OVERPASS_ENDPOINTS.length - 1) {
        await sleep(2000 * 2 ** i);
      }
    }
  }

  throw new Error("All Overpass endpoints failed");
};

// Format OpenStreetMap data
const formatLiveCentres = (elements, lat, lon) => {
  return elements
    .map((element) => {
      const tags = element.tags || {};

      const centreLat =
        element.lat ?? element.center?.lat;

      const centreLon =
        element.lon ?? element.center?.lon;

      if (
        !Number.isFinite(centreLat) ||
        !Number.isFinite(centreLon)
      ) {
        return null;
      }

      const typeNames = {
        hospital: "Hospital",
        police: "Police Station",
        fire_station: "Fire Station",
      };

      const address = [
        tags["addr:housenumber"],
        tags["addr:street"],
        tags["addr:suburb"],
        tags["addr:city"],
      ]
        .filter(Boolean)
        .join(", ");

      return {
        id: `${element.type}-${element.id}`,

        name:
          tags.name ||
          typeNames[tags.amenity] ||
          "Help Centre",

        type: tags.amenity,

        address: address || "Address unavailable",

        phone:
          tags.phone ||
          tags["contact:phone"] ||
          null,

        openingHours: tags.opening_hours || null,

        location: {
          type: "Point",
          coordinates: [centreLon, centreLat],
        },

        distance: calculateDistance(
          lat,
          lon,
          centreLat,
          centreLon
        ),

        directionsUrl:
          `https://www.google.com/maps/dir/?api=1&destination=${centreLat},${centreLon}`,

        source: "OpenStreetMap",
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.distance - b.distance);
};

// MongoDB fallback
const fetchStoredCentres = async (lat, lon) => {
  const centres = await HelpCentre.find({
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [lon, lat],
        },
        $maxDistance: SEARCH_RADIUS,
      },
    },
    isAvailable: true,
  })
    .limit(100)
    .lean();

  return centres.map((centre) => {
    const [centreLon, centreLat] =
      centre.location.coordinates;

    return {
      id: centre._id.toString(),

      name: centre.name,

      type:
        centre.type === "police_station"
          ? "police"
          : centre.type,

      address: centre.address,

      phone: centre.phone,

      openingHours: null,

      location: centre.location,

      distance: calculateDistance(
        lat,
        lon,
        centreLat,
        centreLon
      ),

      directionsUrl:
        `https://www.google.com/maps/dir/?api=1&destination=${centreLat},${centreLon}`,

      source: "MongoDB",
    };
  });
};

// Generate consistent API response
const createResponse = (centres, source, dataMode) => ({
  success: true,

  source,

  dataMode,

  radius: SEARCH_RADIUS / 1000,

  distanceUnit: "km",

  count: centres.length,

  statistics: {
    hospitals: centres.filter(
      (centre) => centre.type === "hospital"
    ).length,

    policeStations: centres.filter(
      (centre) => centre.type === "police"
    ).length,

    fireStations: centres.filter(
      (centre) => centre.type === "fire_station"
    ).length,
  },

  helpCentres: centres,
});

// Main controller
export const getLiveHelpCentres = async (req, res) => {
  try {
    const { latitude, longitude } = req.query;

    // Validate coordinates
    if (
      typeof latitude !== "string" ||
      typeof longitude !== "string" ||
      !latitude.trim() ||
      !longitude.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude are required",
      });
    }

    const lat = Number(latitude);
    const lon = Number(longitude);

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid GPS coordinates",
      });
    }

    const cacheKey = `${lat},${lon}`;

    // Check cached data
    const cached = cache.get(cacheKey);

    if (
      cached &&
      Date.now() - cached.timestamp < CACHE_DURATION
    ) {
      return res.status(200).json({
        ...createResponse(
          cached.centres,
          "OpenStreetMap",
          "cached"
        ),
        fetchedAt: new Date(cached.timestamp).toISOString(),
      });
    }

    if (cached) {
      cache.delete(cacheKey);
    }

    // Try live API
    try {
      const elements = await fetchOverpassData(lat, lon);

      const centres = formatLiveCentres(
        elements,
        lat,
        lon
      );

      if (cache.size >= MAX_CACHE_ENTRIES) {
        cache.delete(cache.keys().next().value);
      }

      cache.set(cacheKey, {
        centres,
        timestamp: Date.now(),
      });

      return res.status(200).json({
        ...createResponse(
          centres,
          "OpenStreetMap Overpass API",
          "live"
        ),
        fetchedAt: new Date().toISOString(),
      });
    } catch (liveError) {
      console.warn(
        "Live API unavailable. Using MongoDB fallback."
      );
    }

    // Retrieve stored facilities
    const storedCentres = await fetchStoredCentres(
      lat,
      lon
    );

    if (storedCentres.length > 0) {
      return res.status(200).json({
        ...createResponse(
          storedCentres,
          "MongoDB",
          "fallback"
        ),

        message:
          "Live API unavailable. Showing stored help centres.",
      });
    }

    return res.status(503).json({
      success: false,
      dataMode: "unavailable",
      message:
        "Live help centres are unavailable and no nearby stored facilities were found.",
      count: 0,
      helpCentres: [],
    });
  } catch (error) {
    console.error(
      "Live Help Centre Error:",
      error.message
    );

    return res.status(503).json({
      success: false,
      message: "Unable to fetch help centres.",
    });
  }
};
