import HelpCentre from "../models/HelpCentre.js";
// Create a new help centre
export const createHelpCentre = async (req, res) => {
  try {
    const {
      name,
      type,
      address,
      phone,
      location,
      isAvailable
    } = req.body;

    const helpCentre = await HelpCentre.create({
      name,
      type,
      address,
      phone,
      location,
      isAvailable
    });

    res.status(201).json({
      success: true,
      message: "Help centre created successfully",
      helpCentre
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get all help centres
export const getAllHelpCentres = async (req, res) => {
  try {
    const helpCentres = await HelpCentre.find();

    res.status(200).json({
      success: true,
      count: helpCentres.length,
      helpCentres
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get help centre by ID
export const getHelpCentreById = async (req, res) => {
  try {
    const helpCentre = await HelpCentre.findById(req.params.id);

    if (!helpCentre) {
      return res.status(404).json({
        success: false,
        message: "Help centre not found"
      });
    }

    res.status(200).json({
      success: true,
      helpCentre
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Find nearby help centres
export const getNearbyHelpCentres = async (req, res) => {
  try {
    const { longitude, latitude } = req.query;

    if (longitude === undefined || latitude === undefined) {
      return res.status(400).json({
        success: false,
        message: "Longitude and latitude are required"
      });
    }

    const helpCentres = await HelpCentre.find({
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [
              Number(longitude),
              Number(latitude)
            ]
          },
          $maxDistance: 10000
        }
      },
      isAvailable: true
    });

    res.status(200).json({
      success: true,
      count: helpCentres.length,
      helpCentres
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update a help centre
export const updateHelpCentre = async (req, res) => {
  try {
    const helpCentre = await HelpCentre.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!helpCentre) {
      return res.status(404).json({
        success: false,
        message: "Help centre not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Help centre updated successfully",
      helpCentre
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Delete a help centre
export const deleteHelpCentre = async (req, res) => {
  try {
    const helpCentre = await HelpCentre.findByIdAndDelete(
      req.params.id
    );

    if (!helpCentre) {
      return res.status(404).json({
        success: false,
        message: "Help centre not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Help centre deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};