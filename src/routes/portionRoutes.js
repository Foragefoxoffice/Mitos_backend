const express = require("express");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const {
  createPortion,
  editPortion,
  deletePortion,
  getAllPortions,
  getPortionById,
} = require("../controllers/portionController");

const router = express.Router();

// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/", authenticateUser, authorizeRole(["admin"]), createPortion);
router.put("/:id", authenticateUser, authorizeRole(["admin"]), editPortion);
router.delete("/:id", authenticateUser, authorizeRole(["admin"]), deletePortion);
router.get("/", getAllPortions); // Get all
router.get("/:id", getPortionById); // Get by ID

module.exports = router;
