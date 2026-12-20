
import mongoose from "mongoose";
import HelpCentre from "../models/HelpCentre.js";

const isValidLocation = (location) => {
  if (
    !location ||
    location.type !== "Point" ||
    !Array.isArray(location.coordinates) ||
    location.coordinates.length !== 2
  ) {
    return false;
  }

  const [longitude, latitude] = location.coordinates;

  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
};

const handleHelpCentreError = (res, error, operation) => {
  console.error(`${operation} Error:`, error);

  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid help centre data",
    });
  }

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Help centre already exists",
    });
  }

  return res.status(500).json({
    success: false,
    message: "Server error while processing help centre request",
  });
};

// CREATE A NEW HELP CENTRE
export const createHelpCentre = async (req, res) => {
  try {
    const {
      name,
      type,
      address,
      phone,
      location,
      isAvailable,
    } = req.body ?? {};

    if (!isValidLocation(location)) {
      return res.status(400).json({
        success: false,
        message: "Valid GeoJSON location is required",
      });
    }

    const helpCentre = await HelpCentre.create({
      name,
      type,
      address,
      phone,
      location,
      isAvailable,
    });

    return res.status(201).json({
      success: true,
      message: "Help centre created successfully",
      helpCentre,
    });
  } catch (error) {
    return handleHelpCentreError(res, error, "Create Help Centre");
  }
};

// GET ALL HELP CENTRES
export const getAllHelpCentres = async (req, res) => {
  try {
    const helpCentres = await HelpCentre.find();

    return res.status(200).json({
      success: true,
      count: helpCentres.length,
      helpCentres,
    });
  } catch (error) {
    console.error("Get All Help Centres Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch help centres",
    });
  }
};

// GET HELP CENTRE BY ID
export const getHelpCentreById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid help centre ID",
      });
    }

    const helpCentre = await HelpCentre.findById(id);

    if (!helpCentre) {
      return res.status(404).json({
        success: false,
        message: "Help centre not found",
      });
    }

    return res.status(200).json({
      success: true,
      helpCentre,
    });
  } catch (error) {
    console.error("Get Help Centre By ID Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch help centre",
    });
  }
};

// FIND NEARBY HELP CENTRES (WITHIN 10 KM)
export const getNearbyHelpCentres = async (req, res) => {
  try {
    const longitudeValue = req.query.longitude;
    const latitudeValue = req.query.latitude;

    if (
      typeof longitudeValue !== "string" ||
      typeof latitudeValue !== "string" ||
      longitudeValue.trim() === "" ||
      latitudeValue.trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Longitude and latitude are required",
      });
    }

    const longitude = Number(longitudeValue);
    const latitude = Number(latitudeValue);

    if (
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude) ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid longitude and latitude are required",
      });
    }

    const helpCentres = await HelpCentre.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [longitude, latitude],
          },
          $maxDistance: 10000,
        },
      },
      isAvailable: true,
    });

    return res.status(200).json({
      success: true,
      count: helpCentres.length,
      helpCentres,
    });
  } catch (error) {
    console.error("Get Nearby Help Centres Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch nearby help centres",
    });
  }
};

// UPDATE A HELP CENTRE
export const updateHelpCentre = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid help centre ID",
      });
    }

    const allowedFields = [
      "name",
      "type",
      "address",
      "phone",
      "location",
      "isAvailable",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (
      updates.location !== undefined &&
      !isValidLocation(updates.location)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid GeoJSON location",
      });
    }

    if (
      updates.isAvailable !== undefined &&
      typeof updates.isAvailable !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be a boolean",
      });
    }

    const helpCentre = await HelpCentre.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!helpCentre) {
      return res.status(404).json({
        success: false,
        message: "Help centre not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Help centre updated successfully",
      helpCentre,
    });
  } catch (error) {
    return handleHelpCentreError(res, error, "Update Help Centre");
  }
};

// DELETE A HELP CENTRE
export const deleteHelpCentre = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid help centre ID",
      });
    }

    const helpCentre = await HelpCentre.findByIdAndDelete(id);

    if (!helpCentre) {
      return res.status(404).json({
        success: false,
        message: "Help centre not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Help centre deleted successfully",
    });
  } catch (error) {
    console.error("Delete Help Centre Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete help centre",
    });
  }
};
