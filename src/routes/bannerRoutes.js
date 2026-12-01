const express = require('express');
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const router = express.Router();
const getMulterUpload = require('../middlewares/upload');
const uploadBanner = getMulterUpload('banners');

const {
  getAllBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
} = require('../controllers/bannerController');

router.get('/', getAllBanners);
router.get('/:id', getBannerById);
// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post('/', authenticateUser, authorizeRole(["admin"]), uploadBanner.single('image'), createBanner);
router.put('/:id', authenticateUser, authorizeRole(["admin"]), uploadBanner.single('image'), updateBanner); // ✅ FIXED
router.delete('/:id', authenticateUser, authorizeRole(["admin"]), deleteBanner);

module.exports = router;
