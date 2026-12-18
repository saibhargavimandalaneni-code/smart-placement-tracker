const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema({
    companyName: {
        type: String,
        required: true,
        trim: true
    },
    jobRole: {
        type: String,
        required: true,
        trim: true
    },
    jobType: {
        type: String,
        enum: ["Internship", "Full-time"],
        default: "Full-time"
    },
    applicationDate: {
        type: Date,
        default: Date.now
    },
    deadline: Date,
    status: {
        type: String,
        enum: [
            "Applied",
            "Shortlisted",
            "Assessment",
            "Interview",
            "Selected",
            "Rejected"
        ],
        default: "Applied"
    },
    applicationLink: String,
    requiredSkills: [String],
    notes: String
}, { timestamps: true });

module.exports = mongoose.model("Placement", placementSchema);