const express = require("express");
const router = express.Router();
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const ctrl = require("../controllers/settingController");

router.get("/", ctrl.getSettings);
// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.put("/:key", authenticateUser, authorizeRole(["admin"]), ctrl.upsertSetting);

module.exports = router;
