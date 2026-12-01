const express = require("express");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const router = express.Router();
const {
  createLiveTestOrder,
  verifyLiveTestPayment
} = require("../controllers/razorpayLiveTest");

// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/live-test/create-order", authenticateUser, authorizeRole(["admin"]), createLiveTestOrder);
router.post("/live-test/verify", authenticateUser, authorizeRole(["admin"]), verifyLiveTestPayment);

module.exports = router;
