const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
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
      default: "Internship"
    },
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
    deadline: {
      type: Date,
      default: null
    },
    requiredSkills: {
      type: [String],
      default: []
    },
    applicationLink: {
      type: String,
      default: "",
      validate: {
        validator: function (value) {
          if (!value) return true;
          try {
            const url = new URL(value);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        },
        message: "Invalid application URL"
      }
    },
    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Placement", placementSchema);