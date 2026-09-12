const express = require("express");
const Question = require("../models/Question");

const router = express.Router();

// GET all active questions
router.get("/", async (req, res) => {
  try {
    const questions = await Question.find({ active: true });
    res.json({
      success: true,
      count: questions.length,
      questions: questions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET questions by domain/category
router.get("/domain/:category", async (req, res) => {
  try {
    const questions = await Question.find({
      category: req.params.category,
      active: true,
    });
    res.json({
      success: true,
      domain: req.params.category,
      count: questions.length,
      questions: questions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single question by ID
router.get("/:id", async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: "Question not found" });
    }
    res.json({ success: true, question });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST add single question
router.post("/", async (req, res) => {
  try {
    const question = new Question(req.body);
    const savedQuestion = await question.save();
    res.status(201).json({ success: true, question: savedQuestion });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

module.exports = router;