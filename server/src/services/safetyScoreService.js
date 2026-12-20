
import Incident from "../models/Incident.js";
import HelpCentre from "../models/HelpCentre.js";

const INCIDENT_RADIUS = 1000;
const FACILITY_RADIUS = 5000;
const MAX_SAMPLE_POINTS = 10;

const severityWeights = {
  low: 3,
  medium: 6,
  high: 10,
  critical: 20,
};

// Validate GeoJSON coordinates: [longitude, latitude]
const isValidCoordinate = (point) =>
  Array.isArray(point) &&
  point.length === 2 &&
  point.every(Number.isFinite) &&
  Math.abs(point[0]) <= 180 &&
  Math.abs(point[1]) <= 90;

// Select points across the supplied route
const sampleRoute = (coordinates) => {
  if (coordinates.length <= MAX_SAMPLE_POINTS) {
    return coordinates;
  }

  return Array.from(
    { length: MAX_SAMPLE_POINTS },
    (_, index) =>
      coordinates[
        Math.round(
          (index * (coordinates.length - 1)) /
            (MAX_SAMPLE_POINTS - 1)
        )
      ]
  );
};

// 1. Nearby incident analysis
const analyzeIncidents = async (points) => {
  const uniqueIncidents = new Map();

  const since = new Date(
    Date.now() - 48 * 60 * 60 * 1000
  );

  for (const coordinates of points) {
    const incidents = await Incident.find({
      status: { $in: ["pending", "verified"] },
      createdAt: { $gte: since },
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates,
          },
          $maxDistance: INCIDENT_RADIUS,
        },
      },
    })
      .select("severity status")
      .lean();

    for (const incident of incidents) {
      uniqueIncidents.set(
        incident._id.toString(),
        incident
      );
    }
  }

  let deduction = 0;

  for (const incident of uniqueIncidents.values()) {
    const weight =
      severityWeights[incident.severity] || 0;

    deduction +=
      incident.status === "pending"
        ? weight * 0.5
        : weight;
  }

  return {
    deduction: Math.min(40, deduction),
    count: uniqueIncidents.size,
  };
};

// 2. Current weather analysis
const analyzeWeather = async (points) => {
  const latitudes = points.map((point) => point[1]);
  const longitudes = points.map((point) => point[0]);

  const params = new URLSearchParams({
    latitude: latitudes.join(","),
    longitude: longitudes.join(","),
    current:
      "weather_code,precipitation,wind_speed_10m",
    timezone: "auto",
  });

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${params}`,
    {
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error("Weather API unavailable");
  }

  const data = await response.json();

  const locations = Array.isArray(data)
    ? data
    : [data];

  if (
    locations.length !== points.length ||
    locations.some(
      (location) =>
        !Number.isFinite(location.current?.weather_code) ||
        !Number.isFinite(location.current?.precipitation) ||
        !Number.isFinite(location.current?.wind_speed_10m)
    )
  ) {
    throw new Error("Incomplete weather data");
  }

  let deduction = 0;

  for (const location of locations) {
    const weather = location.current;
    const code = weather.weather_code;

    let localDeduction = 0;

    if (code >= 95) {
      localDeduction = 25;
    } else if ([65, 67, 75, 82, 86].includes(code)) {
      localDeduction = 20;
    } else if ([45, 48, 66, 71, 73, 77, 85].includes(code)) {
      localDeduction = 15;
    } else if (code >= 51) {
      localDeduction = 10;
    }

    if (weather.precipitation >= 5) {
      localDeduction += 5;
    }

    if (weather.wind_speed_10m >= 40) {
      localDeduction += 10;
    }

    deduction = Math.max(
      deduction,
      Math.min(25, localDeduction)
    );
  }

  return { deduction };
};

// 3. Emergency facility proximity
const analyzeHelpCentres = async (points) => {
  let coveredPoints = 0;

  for (const coordinates of points) {
    const centre = await HelpCentre.findOne({
      isAvailable: true,
      type: {
        $in: [
          "hospital",
          "police_station",
          "fire_station",
        ],
      },
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates,
          },
          $maxDistance: FACILITY_RADIUS,
        },
      },
    })
      .select("_id")
      .lean();

    if (centre) {
      coveredPoints++;
    }
  }

  const coverage = coveredPoints / points.length;

  return {
    deduction: Math.round((1 - coverage) * 20),
    coverage: Math.round(coverage * 100),
  };
};

// 4. Travel time analysis (India Standard Time)
const analyzeTravelTime = () => {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(new Date())
  );

  let deduction = 0;

  if (hour >= 23 || hour < 5) {
    deduction = 15;
  } else if (hour >= 20 || hour < 6) {
    deduction = 8;
  }

  return { deduction, hour };
};

// Main safety scoring engine
export const calculateRouteSafety = async (
  coordinates
) => {
  if (
    !Array.isArray(coordinates) ||
    coordinates.length < 2 ||
    coordinates.length > 50000 ||
    !coordinates.every(isValidCoordinate)
  ) {
    const error = new Error(
      "Valid route coordinates are required"
    );
    error.statusCode = 400;
    throw error;
  }

  const points = sampleRoute(coordinates);

  const results = await Promise.allSettled([
    analyzeIncidents(points),
    analyzeWeather(points),
    analyzeHelpCentres(points),
  ]);

  const factors = [];
  const recommendations = [];
  const unavailableFactors = [];

  let totalDeduction = 0;

  const addFactor = (name, deduction) => {
    totalDeduction += deduction;

    factors.push({
      name,
      impact: -deduction,
    });
  };

  // Incident results
  if (results[0].status === "fulfilled") {
    const incident = results[0].value;

    addFactor(
      "Nearby reported incidents",
      incident.deduction
    );

    if (incident.count > 0) {
      recommendations.push(
        `${incident.count} recent reported incident(s) detected near sampled route locations. Exercise caution.`
      );
    }
  } else {
    unavailableFactors.push("Incidents");
    addFactor("Incident data unavailable", 20);
  }

  // Weather results
  if (results[1].status === "fulfilled") {
    const weather = results[1].value;

    addFactor(
      "Current weather conditions",
      weather.deduction
    );

    if (weather.deduction > 0) {
      recommendations.push(
        "Adverse weather detected. Reduce speed and check local weather alerts."
      );
    }
  } else {
    unavailableFactors.push("Weather");
    addFactor("Weather data unavailable", 12);
  }

  // Emergency facility results
  if (results[2].status === "fulfilled") {
    const facilities = results[2].value;

    addFactor(
      "Emergency facility proximity",
      facilities.deduction
    );

    if (facilities.coverage < 100) {
      recommendations.push(
        "Some sampled route locations lack mapped emergency facilities within 5 km."
      );
    }
  } else {
    unavailableFactors.push("Emergency facilities");
    addFactor("Facility data unavailable", 10);
  }

  // Travel time results
  const travelTime = analyzeTravelTime();

  addFactor(
    "Current travel time",
    travelTime.deduction
  );

  if (travelTime.deduction > 0) {
    recommendations.push(
      "Travelling after dark: prefer well-lit roads and share your journey with trusted contacts."
    );
  }

  let score = Math.max(
    0,
    Math.min(100, Math.round(100 - totalDeduction))
  );

  // Prevent low-risk classification when a source fails
  if (unavailableFactors.length > 0) {
    const adjustedScore = Math.min(score, 69);

    if (adjustedScore < score) {
      factors.push({
        name: "Incomplete data adjustment",
        impact: adjustedScore - score,
      });
    }

    score = adjustedScore;

    recommendations.push(
      "Some data sources are unavailable. Treat this assessment as incomplete."
    );
  }

  const riskLevel =
    score >= 70
      ? "low"
      : score >= 40
      ? "medium"
      : "high";

  recommendations.push(
    "Keep emergency contacts updated and share your journey with someone you trust."
  );

  recommendations.push(
    "This score is a heuristic estimate, not a guarantee of safety. Unreported hazards may exist."
  );

  return {
    score,
    riskLevel,
    factors,
    recommendations,
    unavailableFactors,
    sampledPoints: points.length,
    evaluatedAt: new Date(),
    assessmentType: "rule-based",
  };
};
