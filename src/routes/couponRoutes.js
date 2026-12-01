const express = require("express");
const router = express.Router();
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const ctrl = require("../controllers/couponController");

// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post("/create", authenticateUser, authorizeRole(["admin"]), ctrl.createCoupon);
router.post("/validate", authenticateUser, ctrl.validateCoupon);
router.get("/list", authenticateUser, authorizeRole(["admin"]), ctrl.getCoupons);

router.put("/:id", authenticateUser, authorizeRole(["admin"]), ctrl.updateCoupon);
router.patch("/:id/toggle", authenticateUser, authorizeRole(["admin"]), ctrl.toggleCoupon);
router.delete("/:id", authenticateUser, authorizeRole(["admin"]), ctrl.deleteCoupon);

module.exports = router;
