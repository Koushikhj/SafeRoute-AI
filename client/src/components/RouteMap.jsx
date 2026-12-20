import { useEffect, useState, useRef } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";

import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  LoaderCircle,
  MapPin,
  Navigation,
  Clock,
  Route,
} from "lucide-react";

import api from "../services/api";
import "leaflet/dist/leaflet.css";


const geocodeCache = new Map();
let geocodeQueue = Promise.resolve();
let lastGeocodeRequest = 0;

function geocode(path, params, isCurrent) {
  const url = `https://nominatim.openstreetmap.org/${path}?${new URLSearchParams(params)}`;

  const task = geocodeQueue.then(async () => {
    if (!isCurrent()) throw new Error("Request cancelled");

    const cached = geocodeCache.get(url);
    if (cached && Date.now() - cached.time < 600000) {
      return cached.data;
    }

    const delay = Math.max(
      0,
      1100 - (Date.now() - lastGeocodeRequest)
    );

    if (delay) {
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    if (!isCurrent()) throw new Error("Request cancelled");

    lastGeocodeRequest = Date.now();

    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      throw new Error("Location search unavailable. Please try again.");
    }

    const data = await response.json();

    if (geocodeCache.size >= 100) {
      geocodeCache.delete(geocodeCache.keys().next().value);
    }

    geocodeCache.set(url, {
      time: Date.now(),
      data,
    });

    return data;
  });

  geocodeQueue = task.catch(() => {});
  return task;
}

// Handle map clicks
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(event) {
      onMapClick(event.latlng);
    },
  });

  return null;
}

// Fix map rendering size
function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => clearTimeout(timer);
  }, [map]);

  return null;
}


function MapViewHandler({ start, end, route }) {
  const map = useMap();

  useEffect(() => {
    if (start && end) {
      map.fitBounds([start, end, ...route], {
        padding: [35, 35],
        maxZoom: 15,
      });
    } else if (start || end) {
      map.flyTo(start || end, 15, {
        animate: true,
        duration: 1,
      });
    }
  }, [start, end, route, map]);

  return null;
}

function RouteMap({ onLocationName, onRouteSelected, disabled = false }) {
  // Route states
  const [startPosition, setStartPosition] = useState(null);
  const [endPosition, setEndPosition] = useState(null);
  const [viaPosition, setViaPosition] = useState(null);
  const [selectingVia, setSelectingVia] = useState(false);
  const [viaError, setViaError] = useState("");
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  const [routeDistance, setRouteDistance] = useState(null);
  const [routeDuration, setRouteDuration] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Safety score states
  const [safetyScore, setSafetyScore] = useState(null);
  const [safetyAnalysis, setSafetyAnalysis] = useState(null);
  const [safetyError, setSafetyError] = useState("");
  // Alternative route comparison states
  const [alternativeRoutes, setAlternativeRoutes] = useState([]);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(null);
  const [comparisonLoading, setComparisonLoading] = useState(false);


  const [startQuery, setStartQuery] = useState("");
  const [endQuery, setEndQuery] = useState("");
  const [searchField, setSearchField] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const routeRequestRef = useRef(null);
  const selectionRef = useRef({
    start: 0,
    destination: 0,
  });

  const searchRequestRef = useRef(0);
  const gpsRequestRef = useRef(0);

  useEffect(() => () => {
    searchRequestRef.current++;
    gpsRequestRef.current++;
    selectionRef.current.start++;
    selectionRef.current.destination++;
  }, []);

  // Reset route and safety information
  const resetRouteData = () => {
    setViaPosition(null);
    setSelectingVia(false);
    setViaError("");
    routeRequestRef.current?.abort();
    onRouteSelected?.(null);
setAlternativeRoutes([]);
setSelectedRouteIndex(null);
setComparisonLoading(false);
    setRouteCoordinates([]);
    setRouteDistance(null);
    setRouteDuration(null);

    setSafetyScore(null);
    setSafetyAnalysis(null);
    setSafetyError("");

    setLoading(false);
    setError("");
  };


  const resetSearch = () => {
    searchRequestRef.current++;
    setSearchField(null);
    setSearchResults([]);
    setSearchLoading(false);
    setSearchError("");
  };

  const updateEndpoint = (field, position, name) => {
    if (field === "start") {
      setStartPosition(position);
      setStartQuery(name);
    } else {
      setEndPosition(position);
      setEndQuery(name);
    }

    onLocationName?.(field, name);
  };

  const identifyEndpoint = async (field, position) => {
    const revision = ++selectionRef.current[field];

    const isCurrent = () =>
      selectionRef.current[field] === revision;

    const [latitude, longitude] = position;

    updateEndpoint(
      field,
      position,
      "Identifying location..."
    );

    let name =
      `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;

    try {
      const data = await geocode("reverse", {
        format: "jsonv2",
        lat: latitude,
        lon: longitude,
      }, isCurrent);

      name = data.display_name || data.name || name;
    } catch {
      // Use coordinates if the place name is unavailable.
    }

    if (isCurrent()) {
      updateEndpoint(field, position, name);
    }
  };

  const handleQueryChange = (field, value) => {
    if (disabled) return;

    gpsRequestRef.current++;
    selectionRef.current[field]++;

    resetSearch();
    resetRouteData();

    if (field === "start") {
      setStartQuery(value);
      setStartPosition(null);
    } else {
      setEndQuery(value);
      setEndPosition(null);
    }

    onLocationName?.(field, "");
  };

  const searchLocation = async (field) => {
    if (disabled) return;

    const query = (
      field === "start" ? startQuery : endQuery
    ).trim();

    resetSearch();
    setSearchField(field);

    if (
      query.length < 3 ||
      query === "Identifying location..."
    ) {
      setSearchError("Enter a valid place name.");
      return;
    }

    const requestId = searchRequestRef.current;

    const isCurrent = () =>
      searchRequestRef.current === requestId;

    setSearchLoading(true);

    try {
      const data = await geocode("search", {
        format: "jsonv2",
        q: query,
        countrycodes: "in",
        limit: "5",
        addressdetails: "1",
      }, isCurrent);

      if (!isCurrent()) return;

      const results = Array.isArray(data)
        ? data.filter(place =>
            place.lat != null &&
            place.lon != null &&
            Number.isFinite(Number(place.lat)) &&
            Number.isFinite(Number(place.lon)) &&
            Math.abs(Number(place.lat)) <= 90 &&
            Math.abs(Number(place.lon)) <= 180 &&
            typeof place.display_name === "string"
          )
        : [];

      setSearchResults(results);

      if (!results.length) {
        setSearchError(
          "No locations found. Try including the city name."
        );
      }
    } catch (error) {
      if (isCurrent()) {
        setSearchError(
          error.message || "Location search failed."
        );
      }
    } finally {
      if (isCurrent()) {
        setSearchLoading(false);
      }
    }
  };

  const selectSearchLocation = (field, place) => {
    if (disabled) return;

    gpsRequestRef.current++;
    selectionRef.current[field]++;

    resetSearch();
    resetRouteData();

    updateEndpoint(
      field,
      [Number(place.lat), Number(place.lon)],
      place.display_name
    );
  };

  const handleMapClick = (latlng) => {
    if (disabled) return;

    if (selectingVia && startPosition && endPosition) {
      resetSearch();
      resetRouteData();
      setViaPosition([latlng.lat, latlng.lng]);
      return;
    }

    gpsRequestRef.current++;

    resetSearch();
    resetRouteData();

    const position = [latlng.lat, latlng.lng];

    if (startPosition && endPosition) {
      selectionRef.current.destination++;

      updateEndpoint("destination", null, "");
      identifyEndpoint("start", position);
    } else {
      identifyEndpoint(
        startPosition ? "destination" : "start",
        position
      );
    }
  };

  const handleRemoveWaypoint = () => {
    if (disabled) return;
    resetRouteData();
  };

  const handleClearRoute = () => {
    if (disabled) return;

    gpsRequestRef.current++;
    selectionRef.current.start++;
    selectionRef.current.destination++;

    resetSearch();
    resetRouteData();

    updateEndpoint("start", null, "");
    updateEndpoint("destination", null, "");
  };

  const handleCurrentLocation = () => {
    if (disabled) return;

    if (!navigator.geolocation) {
      setError("Geolocation is not supported.");
      return;
    }

    resetSearch();
    resetRouteData();

    selectionRef.current.start++;
    updateEndpoint("start", null, "");

    const requestId = ++gpsRequestRef.current;

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (gpsRequestRef.current !== requestId) return;

        setLoading(false);

        identifyEndpoint("start", [
          position.coords.latitude,
          position.coords.longitude,
        ]);
      },
      () => {
        if (gpsRequestRef.current !== requestId) return;

        setError(
          "Unable to access your location. Allow location permission."
        );

        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const nearSameRoute = (a, b) => {
    if (
      a.geometry.coordinates.length < 2 ||
      b.geometry.coordinates.length < 2
    ) return false;

    if (
      Math.abs(a.distance - b.distance) >
      Math.max(30, 0.01 * Math.max(a.distance, b.distance))
    ) {
      return false;
    }

    const sample = (points) => {
      const cumulative = [0];

      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1];
        const [u, v] = points[i];

        cumulative.push(
          cumulative[i - 1] + Math.hypot(
            (u - x) * Math.cos((y + v) * Math.PI / 360),
            v - y
          )
        );
      }

      const total = cumulative[cumulative.length - 1];

      let i = 1;

      return Array.from({ length: 41 }, (_, k) => {
        const target = total * k / 40;

        while (
          i < points.length - 1 &&
          cumulative[i] < target
        ) i++;

        const span = cumulative[i] - cumulative[i - 1];

        const t = span > 0
          ? (target - cumulative[i - 1]) / span
          : 0;

        return [
          points[i - 1][0] +
            t * (points[i][0] - points[i - 1][0]),

          points[i - 1][1] +
            t * (points[i][1] - points[i - 1][1]),
        ];
      });
    };

    const x = sample(a.geometry.coordinates);
    const y = sample(b.geometry.coordinates);

    return x.every((p, i) => Math.hypot(
      (p[0] - y[i][0]) *
        Math.cos(p[1] * Math.PI / 180),

      p[1] - y[i][1]
    ) < 0.0006);
  };

  // Evaluate alternatives without saving provisional scores
const evaluateAlternativeRoutes = async (routes, signal) => {
  setComparisonLoading(true);

  const evaluatedRoutes = [];

  try {
    for (const [index, route] of routes.slice(0, 3).entries()) {
      if (signal.aborted) return [];

      const routeData = {
        index,
        via: route.via === true,
        distance: route.distance / 1000,
        duration: route.duration / 60,
        originalCoordinates: route.geometry.coordinates,
        coordinates: route.geometry.coordinates.map(
          ([longitude, latitude]) => [latitude, longitude]
        ),
        safetyScore: null,
        analysis: null,
        error: null,
      };

      try {
        const response = await api.post(
          "/safety-scores/calculate",
          {
            coordinates: routeData.originalCoordinates,
            save: false,
          },
          {
            signal,
            timeout: 60000,
          }
        );

        if (signal.aborted) return [];

        if (
          !response.data.success ||
          !response.data.safetyScore
        ) {
          throw new Error("Assessment unavailable");
        }

        routeData.safetyScore = response.data.safetyScore;
        routeData.analysis = response.data.analysis;

      } catch (error) {
        if (signal.aborted) return [];

        routeData.error =
          error.response?.data?.message ||
          error.message ||
          "Safety assessment unavailable";
      }

      evaluatedRoutes.push(routeData);
    }

    if (signal.aborted) return [];


    console.table(
      evaluatedRoutes.map((route) => ({
        route: route.index + 1,
        distance: route.distance.toFixed(2) + " km",
        duration: Math.round(route.duration) + " min",
        safetyScore: route.safetyScore?.score ?? "Unavailable",
        riskLevel: route.safetyScore?.riskLevel ?? "Unknown",
        completeData:
          route.analysis?.dataSourcesResponded ?? false,
      }))
    );

    return evaluatedRoutes;

  } finally {
    if (!signal.aborted) {
      setComparisonLoading(false);
    }
  }
};

const rankAlternativeRoutes = (routes) => {
  return [...routes].sort((a, b) => {
    // Prefer successfully assessed routes
    const aValid = Boolean(a.safetyScore);
    const bValid = Boolean(b.safetyScore);

    if (aValid !== bValid) {
      return aValid ? -1 : 1;
    }

    // Prefer assessments with all data sources responding
    const aComplete =
      a.analysis?.dataSourcesResponded === true;

    const bComplete =
      b.analysis?.dataSourcesResponded === true;

    if (aComplete !== bComplete) {
      return aComplete ? -1 : 1;
    }

    // Highest estimated safety score first
    const scoreDifference =
      (b.safetyScore?.score ?? -1) -
      (a.safetyScore?.score ?? -1);

    if (scoreDifference !== 0) {
      return scoreDifference;
    }

    // If scores are equal, prefer shorter travel time
    if (a.duration !== b.duration) {
      return a.duration - b.duration;
    }

    // If travel times are equal, prefer shorter distance
    return a.distance - b.distance;
  });
};

  const selectAlternativeRoute = (route) => {
    if (!route) return;
    onRouteSelected?.({ distance: route.distance, duration: route.duration, routeCoordinates: route.originalCoordinates });
    setSelectedRouteIndex(route.index);
    setRouteCoordinates(route.coordinates);
    setRouteDistance(route.distance);
    setRouteDuration(route.duration);
    setSafetyScore(route.safetyScore);
    setSafetyAnalysis(route.analysis);
    setSafetyError(route.error || "");
  };

  // Fetch road route from OSRM
  useEffect(() => {
    if (!startPosition || !endPosition) return;

    const controller = new AbortController();

    routeRequestRef.current = controller;

    const getRoute = async () => {
      setLoading(true);
      setError("");

      setAlternativeRoutes([]);
      setSelectedRouteIndex(null);
      setComparisonLoading(false);
      setRouteCoordinates([]);
      setRouteDistance(null);
      setRouteDuration(null);

      setSafetyScore(null);
      setSafetyAnalysis(null);
        setSafetyError("");

      try {
        const coordinates =
          `${startPosition[1]},${startPosition[0]};` +
          `${endPosition[1]},${endPosition[0]}`;

        const response = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${coordinates}?alternatives=3&overview=full&geometries=geojson`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to contact the routing service."
          );
        }

        const data = await response.json();

        if (
          data.code !== "Ok" ||
          !data.routes?.length
        ) {
          throw new Error(
            "No road route found between these locations."
          );
        }

        if (controller.signal.aborted) return;
        const directRoutes = [];

        for (const route of data.routes) {
          if (!directRoutes.some(item =>
            nearSameRoute(item, route)
          )) {
            directRoutes.push(route);
          }
        }

        data.routes = directRoutes;
        setViaError("");

        if (viaPosition) {
          try {
            const viaCoords = [
              startPosition,
              viaPosition,
              endPosition
            ].map(([lat, lon]) =>
              `${lon},${lat}`
            ).join(";");

            const viaResponse = await fetch(
              `https://router.project-osrm.org/route/v1/driving/${viaCoords}?alternatives=false&overview=full&geometries=geojson`,
              { signal: controller.signal }
            );

            if (controller.signal.aborted) return;

            if (!viaResponse.ok) {
              throw new Error("Waypoint route request failed.");
            }

            const viaData = await viaResponse.json();

            if (controller.signal.aborted) return;

            const viaRoute =
              viaData.code === "Ok" && viaData.routes?.[0];

            if (!viaRoute) {
              throw new Error(
                "No road route found through this waypoint."
              );
            }

            if (directRoutes.some(route =>
              nearSameRoute(route, viaRoute)
            )) {
              setViaError(
                "This waypoint follows an existing route. Try a different town or road."
              );
            } else {
              data.routes = [
                ...directRoutes.slice(0, 2),
                {
                  ...viaRoute,
                  via: true,
                }
              ];
            }

          } catch (err) {
            if (controller.signal.aborted) return;

            setViaError(
              err.message || "Waypoint route unavailable."
            );
          }
        }

        if (controller.signal.aborted) return;

        console.log("Available routes:", data.routes.length);

console.table(
  data.routes.map((route, index) => ({
    route: index + 1,
    distance: (route.distance / 1000).toFixed(2) + " km",
    duration: Math.round(route.duration / 60) + " min",
    coordinates: route.geometry.coordinates.length,
  }))
);

        const route = data.routes[0];

        const distanceInKm = route.distance / 1000;
        const durationInMinutes = route.duration / 60;

        // Original OSRM coordinates: longitude, latitude
        const originalCoordinates =
          route.geometry.coordinates;

        // Leaflet coordinates: latitude, longitude
        const points = originalCoordinates.map(
          ([longitude, latitude]) => [
            latitude,
            longitude,
          ]
        );

        setRouteCoordinates(points);
        setRouteDistance(distanceInKm);
        setRouteDuration(durationInMinutes);

        setLoading(false);

        const evaluatedRoutes = await evaluateAlternativeRoutes(
          data.routes, controller.signal
        );
        if (controller.signal.aborted) return;
        const rankedRoutes = rankAlternativeRoutes(evaluatedRoutes);
        setAlternativeRoutes(rankedRoutes);
        if (rankedRoutes.length) {
          selectAlternativeRoute(rankedRoutes[0]);
          console.log("Selected route:", rankedRoutes[0].index + 1);
          console.log("Estimated safety score:", rankedRoutes[0].safetyScore?.score ?? "Unavailable");
        }
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.message || "Something went wrong."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    getRoute();

    return () => {
      controller.abort();
    };
  }, [startPosition, endPosition, viaPosition]);

  // Dynamic risk styling
  const riskStyles = {
    low: {
      text: "text-emerald-400",
      border: "border-emerald-500/30",
      background: "bg-emerald-500/10",
      bar: "bg-emerald-500",
      label: "Low Estimated Risk",
      color: "#10b981",
    },
    medium: {
      text: "text-amber-400",
      border: "border-amber-500/30",
      background: "bg-amber-500/10",
      bar: "bg-amber-500",
      label: "Medium Estimated Risk",
      color: "#f59e0b",
    },
    high: {
      text: "text-red-400",
      border: "border-red-500/30",
      background: "bg-red-500/10",
      bar: "bg-red-500",
      label: "High Estimated Risk",
      color: "#ef4444",
    },
  };

  const recommendedRoute = alternativeRoutes[0];
  const currentRisk = safetyScore
    ? riskStyles[safetyScore.riskLevel]
    : null;

  return (
    <div>

      <div className="mb-5 space-y-4">
        {[
          {
            field: "start",
            label: "Starting Location",
            query: startQuery,
            selected: startPosition,
            Icon: MapPin,
          },
          {
            field: "destination",
            label: "Destination",
            query: endQuery,
            selected: endPosition,
            Icon: Navigation,
          },
        ].map(({ field, label, query, selected, Icon }) => (
          <div key={field}>
            <label
              htmlFor={`route-${field}`}
              className="mb-2 block text-sm text-slate-300"
            >
              {label}
            </label>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                searchLocation(field);
              }}
              className="flex items-center gap-2"
            >
              <div className="flex min-w-0 flex-1 items-center rounded-xl border border-white/10 bg-[#080f1c] px-3 focus-within:border-emerald-400">
                <Icon
                  size={19}
                  className="shrink-0 text-emerald-400"
                />

                <input
                  id={`route-${field}`}
                  type="text"
                  value={query}
                  disabled={disabled}
                  autoComplete="off"
                  onChange={(event) =>
                    handleQueryChange(field, event.target.value)
                  }
                  placeholder={
                    field === "start"
                      ? "Enter starting location"
                      : "Enter destination"
                  }
                  className="w-full min-w-0 bg-transparent px-3 py-4 text-sm outline-none placeholder:text-slate-600"
                />
              </div>

              <button
                type="submit"
                disabled={disabled || searchLoading}
                className="shrink-0 rounded-xl bg-emerald-400 px-4 py-4 text-sm font-semibold text-slate-950 hover:bg-emerald-300 disabled:opacity-50"
              >
                {searchLoading && searchField === field
                  ? "Searching..."
                  : "Search"}
              </button>
            </form>

            {selected &&
              query !== "Identifying location..." && (
                <p className="mt-1 text-xs text-emerald-400">
                  Location selected on map
                </p>
              )}

            {searchField === field && (
              <div aria-live="polite" className="mt-2">
                {searchError && (
                  <p className="text-sm text-amber-300">
                    {searchError}
                  </p>
                )}

                {searchResults.length > 0 && (
                  <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#080f1c]">
                    <p className="px-3 py-2 text-xs text-slate-400">
                      Choose the correct location:
                    </p>

                    {searchResults.map((place) => (
                      <button
                        key={place.place_id}
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          selectSearchLocation(field, place)
                        }
                        className="block w-full border-t border-slate-800 px-3 py-3 text-left text-sm text-slate-200 hover:bg-slate-800"
                      >
                        {place.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        <p className="text-xs text-slate-400">
          Search places in India or select locations on the map.
          Search data from{" "}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            OpenStreetMap
          </a>.
        </p>
      </div>

      {/* Status message */}
      <div className="mb-4 text-sm text-slate-300">
        {!loading && !startPosition &&
          "Click the map or use your current location to select a starting point."}

        {!loading && startPosition && !endPosition &&
          "Now select your destination."}

        {startPosition &&
          endPosition &&
          !loading &&
          !error &&
          routeCoordinates.length > 0 &&
          "Route successfully loaded!"}

        {loading && (
          <div className="flex items-center gap-2">
            <LoaderCircle
              size={16}
              className="animate-spin text-emerald-400"
            />
            {endPosition
              ? "Finding your road route..."
              : "Identifying your location..."}
          </div>
        )}

        {error && (
          <p className="mt-2 text-red-400">
            {error}
          </p>
        )}
      </div>

      {/* Location and Clear Route buttons */}
      <div className="mb-4 flex flex-wrap gap-3">
        <button
          onClick={handleCurrentLocation}
          disabled={loading || disabled}
          className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          <MapPin size={16} />
          Use My Location
        </button>

        <button
          onClick={handleClearRoute}
          disabled={disabled || (!startPosition && !endPosition && !startQuery && !endQuery && !loading && !searchLoading)}
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-500/20 disabled:opacity-40"
        >
          Clear Route
        </button>
      </div>

      {startPosition && endPosition && (
        <div className="mb-4 rounded-xl border border-slate-700 bg-slate-900 p-4">

          <div className="flex flex-wrap gap-2">

            <button
              type="button"
              disabled={disabled || loading || comparisonLoading}
              onClick={() =>
                setSelectingVia(value => !value)
              }
              className="rounded-lg bg-sky-500/15 px-4 py-2 text-sm font-semibold text-sky-300 hover:bg-sky-500/25 disabled:opacity-50"
            >
              {selectingVia
                ? "Cancel waypoint selection"
                : viaPosition
                  ? "Change waypoint"
                  : "Compare via a waypoint"}
            </button>

            {viaPosition && (
              <button
                type="button"
                disabled={disabled || loading || comparisonLoading}
                onClick={handleRemoveWaypoint}
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 disabled:opacity-50"
              >
                Remove waypoint
              </button>
            )}

          </div>

          <p className="mt-2 text-xs text-slate-400">
            {selectingVia
              ? "Click an intermediate location on the map, away from the existing route."
              : "Optional: compare a route through another town or road."}
          </p>

          {viaError && (
            <p role="status" className="mt-2 text-sm text-amber-300">
              {viaError}
            </p>
          )}

        </div>
      )}

      {/* Route information */}
      {routeDistance !== null &&
        routeDuration !== null && (
          <div className="mb-4 grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Route size={16} />
                Total Distance
              </div>

              <h3 className="mt-2 text-2xl font-bold text-emerald-400">
                {routeDistance.toFixed(2)} km
              </h3>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Clock size={16} />
                Estimated Time
              </div>

              <h3 className="mt-2 text-2xl font-bold text-emerald-400">
                {Math.round(routeDuration)} min
              </h3>
            </div>
          </div>
        )}

      {/* Alternative route comparison */}
      {alternativeRoutes.length > 0 && !comparisonLoading && (
        <section className="mb-4 rounded-xl border border-slate-700 bg-slate-900 p-4">
          <h3 className="font-bold text-white">Route Comparison</h3>
          <p className="mt-1 text-xs text-slate-400">
            {alternativeRoutes.length === 1 ? "Only one distinct route available. Try another waypoint to compare." : "Ranked by assessment availability, data-source response, score, then travel time and distance."}
            {" "}Scores are estimates, not guarantees of safety.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {alternativeRoutes.map((route) => {
              const selected = selectedRouteIndex === route.index;
              const complete = route.analysis?.dataSourcesResponded === true;
              const risk = route.safetyScore && riskStyles[route.safetyScore.riskLevel];
              const recommended = alternativeRoutes.length > 1 && route.index === recommendedRoute?.index && complete && !!route.safetyScore;
              return (
                <button type="button" key={route.index} aria-pressed={selected}
                  disabled={disabled} onClick={() => selectAlternativeRoute(route)}
                  className={`rounded-xl border p-4 text-left ${selected ? "border-sky-400 bg-sky-500/10" : "border-slate-700 bg-slate-800 hover:border-slate-500"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-white">Route {route.index + 1}{route.via ? " (Via waypoint)" : ""}</span>
                    {selected && <span className="text-xs text-sky-300">Selected</span>}
                  </div>
                  {recommended && <p className="mt-1 text-xs text-emerald-400">Top-ranked estimate</p>}
                  <p className="mt-2 text-sm text-slate-300">{route.distance.toFixed(2)} km · {Math.round(route.duration)} min</p>
                  <p className={`mt-2 text-2xl font-bold ${risk?.text || "text-slate-400"}`}>
                    {route.safetyScore ? `${route.safetyScore.score}/100` : "Unavailable"}
                  </p>
                  <p className="text-xs text-slate-300">{risk?.label || "Risk unknown"}</p>
                  <p className="mt-2 text-xs text-slate-400">{complete ? "All sources responded" : route.safetyScore ? "Incomplete data sources" : "Assessment unavailable"}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Interactive map */}
      <div
        style={{ width: "100%", height: "450px" }}
        className="overflow-hidden rounded-2xl border border-slate-700"
      >
        <MapContainer
          center={[12.9716, 77.5946]}
          zoom={13}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onMapClick={handleMapClick} />
          <MapResizeHandler />
          <MapViewHandler start={startPosition} end={endPosition} route={routeCoordinates} />

          {startPosition && (
            <Marker position={startPosition}>
              <Popup>{startQuery || "Starting Location"}</Popup>
            </Marker>
          )}

          {viaPosition && (
            <Marker position={viaPosition}>
              <Popup>
                Comparison waypoint (via route only)
              </Popup>
            </Marker>
          )}

          {endPosition && (
            <Marker position={endPosition}>
              <Popup>{endQuery || "Destination"}</Popup>
            </Marker>
          )}

          {alternativeRoutes.filter((route) => route.index !== selectedRouteIndex).map((route) => (
            <Polyline key={route.index} positions={route.coordinates}
              pathOptions={{ color: "#94a3b8", weight: 4, opacity: 0.65, dashArray: "8 8", interactive: false }} />
          ))}
          {routeCoordinates.length > 0 && (
            <Polyline
              positions={routeCoordinates}
              pathOptions={{
                color: "#38bdf8",
                weight: 6,
                interactive: false,
              }}
            />
          )}
        </MapContainer>
      </div>

      {/* Safety score loading */}
      {comparisonLoading && (
        <div className="mt-5 rounded-xl border border-slate-700 bg-slate-800 p-5">
          <div className="flex items-center gap-3">
            <LoaderCircle
              size={25}
              className="animate-spin text-emerald-400"
            />

            <div>
              <h3 className="font-semibold text-white">
                Comparing Alternative Routes
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Checking reported incidents, weather,
                emergency facilities and travel time...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Safety assessment error */}
      {safetyError && (
        <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-amber-400">
            <AlertTriangle size={20} />

            <h3 className="font-semibold">
              Safety Assessment Unavailable
            </h3>
          </div>

          <p className="mt-2 text-sm text-slate-300">
            {safetyError}
          </p>

          <p className="mt-2 text-xs text-slate-400">
            Your route remains available, but its safety
            has not been assessed.
          </p>
        </div>
      )}

      {/* Automatic safety score */}
      {safetyScore && currentRisk && (
        <div className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-5">

          {/* Header */}
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <ShieldCheck
                size={25}
                className="text-emerald-400"
              />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                Route Safety Assessment
              </h3>

              <p className="text-xs text-slate-400">
                Automatic rule-based risk analysis
              </p>
            </div>
          </div>

          {/* Score and risk level */}
          <div
            className={`rounded-xl border p-5 ${currentRisk.border} ${currentRisk.background}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-400">
                  Estimated Safety Score
                </p>

                <div className="mt-1 flex items-baseline gap-1">
                  <span
                    className={`text-5xl font-bold ${currentRisk.text}`}
                  >
                    {safetyScore.score}
                  </span>

                  <span className="text-lg text-slate-400">
                    /100
                  </span>
                </div>
              </div>

              <div
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${currentRisk.border} ${currentRisk.text}`}
              >
                <ShieldAlert size={18} />
                {currentRisk.label}
              </div>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-700">
              <div
                className={`h-full rounded-full transition-all duration-700 ${currentRisk.bar}`}
                style={{
                  width: `${safetyScore.score}%`,
                }}
              />
            </div>

            <div className="mt-2 flex justify-between text-xs text-slate-400">
              <span>Higher estimated risk</span>
              <span>Lower estimated risk</span>
            </div>
          </div>

          {/* Data source status */}
          {safetyAnalysis && (
            <div className="mt-4 rounded-lg border border-slate-700 bg-slate-800/60 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-400">
                  Sampled locations:{" "}
                  {safetyAnalysis.sampledPoints}
                </span>

                <span
                  className={`text-xs font-medium ${
                    safetyAnalysis.dataSourcesResponded
                      ? "text-emerald-400"
                      : "text-amber-400"
                  }`}
                >
                  {safetyAnalysis.dataSourcesResponded
                    ? "All data sources responded"
                    : "Incomplete data sources"}
                </span>
              </div>

              {safetyAnalysis.unavailableFactors?.length > 0 && (
                <p className="mt-2 text-xs text-amber-400">
                  Unavailable:{" "}
                  {safetyAnalysis.unavailableFactors.join(", ")}
                </p>
              )}
            </div>
          )}

          {/* Safety factors */}
          <div className="mt-5">
            <h4 className="mb-3 font-semibold text-white">
              Safety Analysis Breakdown
            </h4>

            <div className="space-y-2">
              {safetyScore.factors?.map(
                (factor, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-800/60 p-3"
                  >
                    <span className="text-sm text-slate-300">
                      {factor.name}
                    </span>

                    <span
                      className={`whitespace-nowrap text-sm font-semibold ${
                        factor.impact < 0
                          ? "text-amber-400"
                          : "text-slate-300"
                      }`}
                    >
                      {factor.impact === 0
                        ? "0 deduction"
                        : `${factor.impact} points`}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Safety recommendations */}
          <div className="mt-5">
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-white">
              <Navigation
                size={18}
                className="text-emerald-400"
              />
              Safety Recommendations
            </h4>

            <div className="space-y-2">
              {safetyScore.recommendations?.map(
                (recommendation, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-lg bg-slate-800/60 p-3"
                  >
                    <AlertTriangle
                      size={16}
                      className="mt-0.5 shrink-0 text-amber-400"
                    />

                    <p className="text-sm leading-relaxed text-slate-300">
                      {recommendation}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Assessment disclaimer */}
          <div className="mt-5 border-t border-slate-700 pt-4">
            <p className="text-xs leading-relaxed text-slate-400">
              This assessment uses sampled route locations,
              reported incidents, current weather and mapped
              emergency facilities. It does not guarantee
              safe travel or represent a probability of safety.
            </p>

            {safetyScore.evaluatedAt && (
              <p className="mt-2 text-xs text-slate-500">
                Last evaluated:{" "}
                {new Date(
                  safetyScore.evaluatedAt
                ).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                })}{" "}
                IST
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default RouteMap;