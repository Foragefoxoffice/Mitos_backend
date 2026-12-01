const express = require("express");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const {
  createQuestionType,
  editQuestionType,
  deleteQuestionType,
  getAllQuestionTypes,
  getQuestionTypeById,
  getQuestionTypesByChapterWithCounts,
} = require("../controllers/questionTypeController");

const router = express.Router();

// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/", authenticateUser, authorizeRole(["admin"]), createQuestionType);
router.put("/:id", authenticateUser, authorizeRole(["admin"]), editQuestionType);
router.delete("/:id", authenticateUser, authorizeRole(["admin"]), deleteQuestionType);
router.get("/", getAllQuestionTypes); // Get all
router.get("/by-chapter/:chapterId", getQuestionTypesByChapterWithCounts); // Get by chapter with counts
router.get("/:id", getQuestionTypeById); // Get by ID

module.exports = router;
