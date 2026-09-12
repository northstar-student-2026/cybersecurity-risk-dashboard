const mongoose = require("mongoose");

const assessmentAnswerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Question",
    required: true,
  },
  questionText: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  weight: {
    type: Number,
    required: true,
  },
  answer: {
    type: String,
    enum: ["yes", "partial", "no"],
    required: true,
  },
  score: {
    type: Number,
    required: true,
  },
});

const assessmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    answers: [assessmentAnswerSchema],
    domainScores: {
      "Access Control": { type: Number, default: 0 },
      "Data Protection": { type: Number, default: 0 },
      "Network Security": { type: Number, default: 0 },
      "Incident Response": { type: Number, default: 0 },
      "Physical Security": { type: Number, default: 0 },
    },
    overallScore: {
      type: Number,
      default: 0,
    },
    riskLevel: {
      type: String,
      enum: ["Low Risk", "Medium Risk", "High Risk", "Critical Risk"],
    },
    recommendations: [
      {
        domain: String,
        questionText: String,
        recommendation: String,
        priority: String,
        weight: Number,
      },
    ],
    status: {
      type: String,
      enum: ["in-progress", "completed"],
      default: "completed",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);