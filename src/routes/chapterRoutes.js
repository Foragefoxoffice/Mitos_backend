const express = require("express");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const {
  createChapter,
  editChapter,
  deleteChapter,
  getChapterByParentId,
  getChaptersBySubjectWithCounts,
  getAllChapters,
  getChapterById,
} = require("../controllers/chapterController");

const router = express.Router();

// Create a new chapter
// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/", authenticateUser, authorizeRole(["admin"]), createChapter);

// Edit a chapter by ID
router.put("/:id", authenticateUser, authorizeRole(["admin"]), editChapter);

// Delete a chapter by ID
router.delete("/:id", authenticateUser, authorizeRole(["admin"]), deleteChapter);

// Get all chapters
router.get("/", getAllChapters);

// Get a chapter by its ID
router.get("/:id", getChapterById);

// Get chapters by subjectId
router.get("/chapter/:subjectId", getChapterByParentId);

// Get chapters by subjectId with topic and question counts
router.get("/chapters-with-counts/:subjectId", getChaptersBySubjectWithCounts);

module.exports = router;
