const express = require("express");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const {
  createTopic,
  editTopic,
  deleteTopic,
  getTopicByParentId,
  getAllTopics,
  getTopicById,
  getTopicByChapter,
  getTopicsByChapterWithCounts,
} = require("../controllers/topicController");

const router = express.Router();

// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/", authenticateUser, authorizeRole(["admin"]), createTopic);
router.put("/:id", authenticateUser, authorizeRole(["admin"]), editTopic);
router.delete("/:id", authenticateUser, authorizeRole(["admin"]), deleteTopic);
router.get("/", getAllTopics); // Get all
router.get("/by-chapter-with-counts/:chapterId", getTopicsByChapterWithCounts); // Get topics with counts
router.get("/:id", getTopicById); // Get by ID
router.get("/chapter/:chapterId", getTopicByChapter);
// Get chapters by subjectId
router.get("/topic/:chapterId", getTopicByParentId);

module.exports = router;
