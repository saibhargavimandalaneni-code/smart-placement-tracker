const express = require("express");
const Placement = require("../models/Placement");

const router = express.Router();

// Add application
router.post("/", async (req, res) => {
    try {
        const placement = await Placement.create(req.body);
        res.status(201).json(placement);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get all applications
router.get("/", async (req, res) => {
    try {
        const placements = await Placement.find();
        res.json(placements);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update application
router.put("/:id", async (req, res) => {
    try {
        const placement = await Placement.findByIdAndUpdate(
            req.params.id, req.body,
            { new: true, runValidators: true }
        );
        if (!placement)
            return res.status(404).json({ error: "Not found" });

        res.json(placement);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Delete application
router.delete("/:id", async (req, res) => {
    try {
        const placement = await Placement.findByIdAndDelete(req.params.id);
        if (!placement)
            return res.status(404).json({ error: "Not found" });

        res.json({ message: "Deleted successfully" });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;