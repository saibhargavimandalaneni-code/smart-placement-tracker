require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const placementRoutes = require("./routes/placementRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("Smart Placement Tracker API is running");
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Server is healthy",
        timestamp: new Date().toISOString()
    });
});

// Placement APIs
app.use("/api/placements", placementRoutes);

// MongoDB connection and server startup
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err.message);
    });

module.exports = app;