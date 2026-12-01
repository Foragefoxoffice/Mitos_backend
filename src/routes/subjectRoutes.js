const express = require("express");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const {
  createSubject,
  editSubject,
  deleteSubject,
  getAllSubjects,
  getSubjectById,
  getSubjectByParentId,
} = require("../controllers/subjectController");

const router = express.Router();

// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/", authenticateUser, authorizeRole(["admin"]), createSubject);
router.put("/:id", authenticateUser, authorizeRole(["admin"]), editSubject);
router.delete("/:id", authenticateUser, authorizeRole(["admin"]), deleteSubject);
router.get("/", getAllSubjects); // Get all
router.get("/:id", getSubjectById); // Get by ID
// Get chapters by subjectId
router.get("/subject/:portionId", getSubjectByParentId);

module.exports = router;
