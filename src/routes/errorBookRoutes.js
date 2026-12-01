const express = require("express");
const { requireOwnUser } = require("../utils/profileAccess");
const { getErrorBook, removeFromErrorBook, rebuildErrorBook } = require("../controllers/errorBookController");
const { authenticateUser } = require("../middlewares/authMiddleware");

const router = express.Router();

// Get user's error book (all wrong questions stored in DB)
router.get("/:userId", authenticateUser, requireOwnUser, getErrorBook);

// Remove a specific question from error book (called when answered correctly during practice)
router.delete("/:userId/question/:questionId", authenticateUser, requireOwnUser, removeFromErrorBook);

// Rebuild error book — removes unanswered questions, keeps only answered wrong
router.post("/:userId/rebuild", authenticateUser, requireOwnUser, rebuildErrorBook);

module.exports = router;
