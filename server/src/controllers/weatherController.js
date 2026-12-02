import Weather from "../models/Weather.js";

// Create weather record
export const createWeather = async (req, res) => {
  try {
    const {
      location,
      latitude,
      longitude,
      temperature,
      humidity,
      windSpeed,
      weatherCondition,
      visibility
    } = req.body;

    const weather = await Weather.create({
      location,
      latitude,
      longitude,
      temperature,
      humidity,
      windSpeed,
      weatherCondition,
      visibility
    });

    res.status(201).json({
      success: true,
      message: "Weather record created successfully",
      weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all weather records
export const getAllWeather = async (req, res) => {
  try {
    const weather = await Weather.find()
      .sort({ recordedAt: -1 });

    res.status(200).json({
      success: true,
      count: weather.length,
      weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get weather by ID
export const getWeatherById = async (req, res) => {
  try {
    const weather = await Weather.findById(req.params.id);

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather record not found"
      });
    }

    res.status(200).json({
      success: true,
      weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get weather by location
export const getWeatherByLocation = async (req, res) => {
  try {
    const weather = await Weather.findOne({
      location: {
        $regex: req.params.location,
        $options: "i"
      }
    }).sort({ recordedAt: -1 });

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather data not found for this location"
      });
    }

    res.status(200).json({
      success: true,
      weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update weather record
export const updateWeather = async (req, res) => {
  try {
    const weather = await Weather.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather record not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Weather record updated successfully",
      weather
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete weather record
export const deleteWeather = async (req, res) => {
  try {
    const weather = await Weather.findByIdAndDelete(
      req.params.id
    );

    if (!weather) {
      return res.status(404).json({
        success: false,
        message: "Weather record not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Weather record deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};