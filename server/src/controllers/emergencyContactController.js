
import mongoose from "mongoose";
import EmergencyContact from "../models/EmergencyContact.js";

const ALLOWED_RELATIONSHIPS = [
  "parent",
  "sibling",
  "friend",
  "spouse",
  "relative",
  "other",
];

const isValidPhone = (phone) =>
  typeof phone === "string" &&
  /^\+?[0-9]{7,15}$/.test(phone.trim());

const isDuplicateKeyError = (error) => error?.code === 11000;

// ADD EMERGENCY CONTACT
export const addEmergencyContact = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();

    const { name, phone, relationship, isPrimary } = req.body ?? {};

    if (
      typeof name !== "string" ||
      !name.trim() ||
      !isValidPhone(phone) ||
      !ALLOWED_RELATIONSHIPS.includes(relationship)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid name, phone, and relationship",
      });
    }

    if (isPrimary !== undefined && typeof isPrimary !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPrimary must be a boolean",
      });
    }

    let newContact;
    let limitReached = false;

    await session.withTransaction(async () => {
      const contactCount = await EmergencyContact.countDocuments({
        user: req.user.id,
      }).session(session);

      if (contactCount >= 10) {
        limitReached = true;
        return;
      }

      const shouldBePrimary = isPrimary === true || contactCount === 0;

      if (shouldBePrimary) {
        await EmergencyContact.updateMany(
          { user: req.user.id, isPrimary: true },
          { $set: { isPrimary: false } },
          { session }
        );
      }

      const contacts = await EmergencyContact.create(
        [
          {
            user: req.user.id,
            name: name.trim(),
            phone: phone.trim(),
            relationship,
            isPrimary: shouldBePrimary,
          },
        ],
        { session }
      );

      newContact = contacts[0];
    });

    if (limitReached) {
      return res.status(400).json({
        success: false,
        message: "Maximum of 10 emergency contacts allowed",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Emergency contact added successfully",
      contact: newContact,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "A primary emergency contact already exists",
      });
    }

    console.error("Add Emergency Contact Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add emergency contact",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// GET ALL EMERGENCY CONTACTS
export const getEmergencyContacts = async (req, res) => {
  try {
    const contacts = await EmergencyContact.find({
      user: req.user.id,
    }).sort({ isPrimary: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    console.error("Get Emergency Contacts Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch emergency contacts",
    });
  }
};

// UPDATE EMERGENCY CONTACT
export const updateEmergencyContact = async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency contact ID",
      });
    }

    const allowedFields = ["name", "phone", "relationship"];
    const fields = Object.keys(body);

    if (
      fields.length === 0 ||
      fields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid fields to update",
      });
    }

    if (
      body.name !== undefined &&
      (typeof body.name !== "string" || !body.name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Name must be a non-empty string",
      });
    }

    if (body.phone !== undefined && !isValidPhone(body.phone)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid phone number",
      });
    }

    if (
      body.relationship !== undefined &&
      !ALLOWED_RELATIONSHIPS.includes(body.relationship)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid relationship",
      });
    }

    const updates = { ...body };

    if (updates.name !== undefined) {
      updates.name = updates.name.trim();
    }

    if (updates.phone !== undefined) {
      updates.phone = updates.phone.trim();
    }

    const contact = await EmergencyContact.findOneAndUpdate(
      { _id: id, user: req.user.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Emergency contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency contact updated successfully",
      contact,
    });
  } catch (error) {
    console.error("Update Emergency Contact Error:", error);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency contact data",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update emergency contact",
    });
  }
};

// DELETE EMERGENCY CONTACT
export const deleteEmergencyContact = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency contact ID",
      });
    }

    let deletedContact;

    await session.withTransaction(async () => {
      deletedContact = await EmergencyContact.findOneAndDelete(
        { _id: id, user: req.user.id },
        { session }
      );

      if (deletedContact?.isPrimary) {
        await EmergencyContact.findOneAndUpdate(
          { user: req.user.id },
          { $set: { isPrimary: true } },
          {
            sort: { createdAt: 1, _id: 1 },
            new: true,
            session,
          }
        );
      }
    });

    if (!deletedContact) {
      return res.status(404).json({
        success: false,
        message: "Emergency contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Emergency contact deleted successfully",
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "Primary contact conflict. Please try again",
      });
    }

    console.error("Delete Emergency Contact Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete emergency contact",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// SET PRIMARY EMERGENCY CONTACT
export const setPrimaryContact = async (req, res) => {
  let session;

  try {
    session = await mongoose.startSession();

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid emergency contact ID",
      });
    }

    let updatedContact;

    await session.withTransaction(async () => {
      const contact = await EmergencyContact.findOne({
        _id: id,
        user: req.user.id,
      }).session(session);

      if (!contact) {
        return;
      }

      await EmergencyContact.updateMany(
        { user: req.user.id, isPrimary: true },
        { $set: { isPrimary: false } },
        { session }
      );

      updatedContact = await EmergencyContact.findOneAndUpdate(
        { _id: id, user: req.user.id },
        { $set: { isPrimary: true } },
        { new: true, session }
      );
    });

    if (!updatedContact) {
      return res.status(404).json({
        success: false,
        message: "Emergency contact not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Primary emergency contact updated successfully",
      contact: updatedContact,
    });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "Primary contact conflict. Please try again",
      });
    }

    console.error("Set Primary Contact Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to set primary emergency contact",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
