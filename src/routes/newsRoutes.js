const express = require('express');
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const router = express.Router();
const getMulterUpload = require('../middlewares/upload');
const uploadNews = getMulterUpload('news');
const {
  getAllNews,
  getNewsById,
  createNews,
  updateNews,
  deleteNews,
  uploadContentImage
} = require('../controllers/newsController');

// GET all news
router.get('/', getAllNews);

// GET single news item
router.get('/:id', getNewsById);

// POST create new news (with cover image)
// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.post('/', authenticateUser, authorizeRole(["admin"]), uploadNews.single('image'), createNews);

// PUT update news item
router.put('/:id',authenticateUser, authorizeRole(["admin"]), uploadNews.single('image'), updateNews);  

// POST endpoint for uploading content images
router.post('/upload-content-image', authenticateUser, authorizeRole(["admin"]), uploadNews.single('file'), uploadContentImage);


// DELETE news item
router.delete('/:id', authenticateUser, authorizeRole(["admin"]), deleteNews);

module.exports = router;