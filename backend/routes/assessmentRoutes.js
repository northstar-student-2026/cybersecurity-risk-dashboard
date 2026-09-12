const express = require("express");
const Assessment = require("../models/Assessment");
const Question = require("../models/Question");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// ── SCORING ENGINE ──────────────────────────────────────────
const calculateScore = (answer, weight) => {
  if (answer === "yes") return weight * 1.0;
  if (answer === "partial") return weight * 0.5;
  return 0;
};

const classifyRisk = (score) => {
  if (score >= 80) return "Low Risk";
  if (score >= 60) return "Medium Risk";
  if (score >= 40) return "High Risk";
  return "Critical Risk";
};

const generateRecommendations = (answers) => {
  const recommendations = [];
  const domainRecs = {
    "Access Control": {
      yes: "Access control policy is in place.",
      partial: "Strengthen your access control policy — ensure it is formally documented and enforced.",
      no: "Implement a formal access control policy immediately to restrict access to sensitive systems.",
    },
    "Data Protection": {
      yes: "Data protection measures are in place.",
      partial: "Improve data protection — ensure all sensitive data is fully encrypted at rest and in transit.",
      no: "Implement data protection measures immediately — encrypt all sensitive data and establish backup procedures.",
    },
    "Network Security": {
      yes: "Network security controls are in place.",
      partial: "Strengthen network security — ensure firewall rules are reviewed and all systems are patched.",
      no: "Implement network security controls immediately — install and configure a firewall and enable endpoint protection.",
    },
    "Incident Response": {
      yes: "Incident response procedures are in place.",
      partial: "Improve your incident response plan — ensure all staff are trained and procedures are tested.",
      no: "Create an incident response plan immediately — define roles, reporting procedures, and recovery steps.",
    },
    "Physical Security": {
      yes: "Physical security controls are in place.",
      partial: "Strengthen physical security — ensure access to server rooms is restricted and monitored.",
      no: "Implement physical security controls — restrict access to sensitive areas and secure all IT equipment.",
    },
  };

  for (const answer of answers) {
    if (answer.answer !== "yes") {
      const priority =
        answer.weight === 3 ? "High" :
        answer.weight === 2 ? "Medium" : "Low";

      recommendations.push({
        domain: answer.category,
        questionText: answer.questionText,
        recommendation:
          domainRecs[answer.category]?.[answer.answer] ||
          "Review and improve this control.",
        priority,
        weight: answer.weight,
      });
    }
  }

  // Sort by weight (highest first)
  recommendations.sort((a, b) => b.weight - a.weight);
  return recommendations;
};

// ── SUBMIT ASSESSMENT ───────────────────────────────────────
router.post("/submit", protect, async (req, res) => {
  try {
    const { answers } = req.body;

    if (!answers || answers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No answers provided",
      });
    }

    // Get all questions from database
    const questions = await Question.find({ active: true });
    if (questions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No questions found in database",
      });
    }

    // Build answer details
    const answerDetails = [];
    for (const ans of answers) {
      const question = questions.find(
        (q) => q._id.toString() === ans.questionId
      );
      if (question) {
        const score = calculateScore(ans.answer, question.weight);
        answerDetails.push({
          questionId: question._id,
          questionText: question.questionText,
          category: question.category,
          weight: question.weight,
          answer: ans.answer,
          score,
        });
      }
    }

    // Calculate domain scores
    const domains = [
      "Access Control",
      "Data Protection",
      "Network Security",
      "Incident Response",
      "Physical Security",
    ];

    const domainScores = {};
    for (const domain of domains) {
      const domainAnswers = answerDetails.filter(
        (a) => a.category === domain
      );
      const totalScore = domainAnswers.reduce((sum, a) => sum + a.score, 0);
      const maxScore = domainAnswers.reduce((sum, a) => sum + a.weight, 0);
      domainScores[domain] =
        maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    }

    // Calculate overall score
    const overallScore = Math.round(
      domains.reduce((sum, d) => sum + domainScores[d], 0) / domains.length
    );

    // Classify risk level
    const riskLevel = classifyRisk(overallScore);

    // Generate recommendations
    const recommendations = generateRecommendations(answerDetails);

    // Save assessment
    const assessment = await Assessment.create({
      userId: req.user._id,
      companyName: req.user.companyName,
      answers: answerDetails,
      domainScores,
      overallScore,
      riskLevel,
      recommendations,
      status: "completed",
    });

    res.status(201).json({
      success: true,
      message: "Assessment completed successfully",
      assessment: {
        id: assessment._id,
        overallScore,
        riskLevel,
        domainScores,
        recommendations,
        createdAt: assessment.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ── GET ALL ASSESSMENTS FOR USER ────────────────────────────
router.get("/history", protect, async (req, res) => {
  try {
    const assessments = await Assessment.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select(
        "overallScore riskLevel domainScores createdAt companyName"
      );

    res.json({
      success: true,
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ── GET SINGLE ASSESSMENT ───────────────────────────────────
router.get("/:id", protect, async (req, res) => {
  try {
    const assessment = await Assessment.findById(req.params.id);

    if (!assessment) {
      return res.status(404).json({
        success: false,
        message: "Assessment not found",
      });
    }

    // Make sure user owns this assessment
    if (assessment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Not authorised to view this assessment",
      });
    }

    res.json({
      success: true,
      assessment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;