const express = require("express");
const mongoose = require("mongoose");
const Placement = require("../models/Placement");
const auth = require("../middleware/auth");

const router = express.Router();

router.use(auth);

const allowedFields = [
  "companyName",
  "jobRole",
  "jobType",
  "status",
  "deadline",
  "requiredSkills",
  "applicationLink",
  "notes"
];

function getFields(body) {
  const data = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  return data;
}

// GET applications
router.get("/", async (req, res) => {
  try {
    const placements = await Placement.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json(placements);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch applications"
    });
  }
});

// ADD application
router.post("/", async (req, res) => {
  try {
    const placement = await Placement.create({
      ...getFields(req.body),
      user: req.user.id
    });

    res.status(201).json(placement);
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500)
      .json({ message: "Failed to add application" });
  }
});

// UPDATE application
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid application ID"
      });
    }

    const placement = await Placement.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      { $set: getFields(req.body) },
      { new: true, runValidators: true }
    );

    if (!placement) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json(placement);
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500)
      .json({ message: "Failed to update application" });
  }
});

// DELETE application
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid application ID"
      });
    }

    const placement = await Placement.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!placement) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json({
      message: "Application deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete application"
    });
  }
});

module.exports = router;