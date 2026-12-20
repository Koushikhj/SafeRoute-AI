
import mongoose from "mongoose";
import Weather from "../models/Weather.js";

const allowedFields = [
  "location",
  "latitude",
  "longitude",
  "temperature",
  "humidity",
  "windSpeed",
  "weatherCondition",
  "visibility",
  "recordedAt",
];

const pickAllowedFields = (body) => {
  const data = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
};

const validateWeatherData = (data, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || data.location !== undefined) {
    if (
      typeof data.location !== "string" ||
      !data.location.trim()
    ) {
      errors.push("Valid location is required");
    }
  }

  const numericFields = [
    "latitude",
    "longitude",
    "temperature",
    "humidity",
    "windSpeed",
    "visibility",
  ];

  for (const field of numericFields) {
    if (
      data[field] !== undefined &&
      (
        typeof data[field] !== "number" ||
        !Number.isFinite(data[field])
      )
    ) {
      errors.push(`${field} must be a valid number`);
    }
  }

  if (
    (!isUpdate || data.latitude !== undefined) &&
    (
      data.latitude === undefined ||
      data.latitude < -90 ||
      data.latitude > 90
    )
  ) {
    errors.push("Latitude must be between -90 and 90");
  }

  if (
    (!isUpdate || data.longitude !== undefined) &&
    (
      data.longitude === undefined ||
      data.longitude < -180 ||
      data.longitude > 180
    )
  ) {
    errors.push("Longitude must be between -180 and 180");
  }

  if (
    (!isUpdate || data.temperature !== undefined) &&
    data.temperature === undefined
  ) {
    errors.push("Temperature is required");
  }

  if (
    (!isUpdate || data.weatherCondition !== undefined) &&
    (
      typeof data.weatherCondition !== "string" ||
      !data.weatherCondition.trim()
    )
  ) {
    errors.push("Weather condition is required");
  }

  for (const field of ["humidity", "windSpeed", "visibility"]) {
    if (data[field] !== undefined && data[field] < 0) {
      errors.push(`${field} cannot be negative`);
    }
  }

  if (data.humidity !== undefined && data.humidity > 100) {
    errors.push("Humidity cannot exceed 100");
  }

  if (
    data.recordedAt !== undefined &&
    (
      typeof data.recordedAt !== "string" &&
      !(data.recordedAt instanceof Date)
    )
  ) {
    errors.push("Invalid recordedAt date");
  } else if (
    data.recordedAt !== undefined &&
    Number.isNaN(Date.parse(data.recordedAt))
  ) {
    errors.push("Invalid recordedAt date");
  }

  return errors;
};

const handleWeatherError = (res, error, operation) => {
  console.error(`${operation} Error:`, error);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid weather data",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Server error while processing weather request",
  });
};

// CREATE WEATHER RECORD
export const createWeather = async (req, res) => {
  try {
    const data = pickAllowedFields(req.body ?? {});
    const errors = validateWeatherData(data);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const weather = await Weather.create(data);

    return res.status(201).json({
      success: true,
      message: "Weather record created successfully",
      weather,
    });
  } catch (error) {
    return handleWeatherError(res, error, "Create Weather");
  }
};

// GET ALL WEATHER RECORDS
export const getAllWeather = async (req, res) => {
  try {
    const weather = await Weather.find().sort({ recordedAt: -1 });

    return res.status(200).json({
      success: true,
      count: weather.length,
      weather,
    });
  } catch (error) {
    return handleWeatherError(res, error, "Get All Weather");
  }
};

// GET WEATHER BY ID
export const getWeatherById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid weather record ID",
      });
    }

    const weather = await Weather.findById(id);

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather record not found",
      });
    }

    return res.status(200).json({
      success: true,
      weather,
    });
  } catch (error) {
    return handleWeatherError(res, error, "Get Weather By ID");
  }
};

// GET LATEST WEATHER BY LOCATION
export const getWeatherByLocation = async (req, res) => {
  try {
    const location = req.params.location?.trim();

    if (!location) {
      return res.status(400).json({
        success: false,
        message: "Location is required",
      });
    }

    const escapedLocation = location.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const weather = await Weather.findOne({
      location: {
        $regex: escapedLocation,
        $options: "i",
      },
    }).sort({ recordedAt: -1 });

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather data not found for this location",
      });
    }

    return res.status(200).json({
      success: true,
      weather,
    });
  } catch (error) {
    return handleWeatherError(res, error, "Get Weather By Location");
  }
};

// UPDATE WEATHER RECORD
export const updateWeather = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid weather record ID",
      });
    }

    const updates = pickAllowedFields(req.body ?? {});

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const errors = validateWeatherData(updates, true);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    const weather = await Weather.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Weather record updated successfully",
      weather,
    });
  } catch (error) {
    return handleWeatherError(res, error, "Update Weather");
  }
};

// DELETE WEATHER RECORD
export const deleteWeather = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid weather record ID",
      });
    }

    const weather = await Weather.findByIdAndDelete(id);

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Weather record deleted successfully",
    });
  } catch (error) {
    return handleWeatherError(res, error, "Delete Weather");
  }
};
