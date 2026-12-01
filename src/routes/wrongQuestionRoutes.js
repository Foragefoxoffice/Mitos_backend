const express = require('express');
const router = express.Router();
const {reportWrongQuestion,getAllReports,updateReportStatus} = require('../controllers/wrongQuestionController');
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");

router.post('/', authenticateUser, reportWrongQuestion);
router.get('/', authenticateUser, getAllReports);
// Security fix 2026-11-27: admin-only writes. These had no auth (or only
// authenticateUser, which lets token-less guests through) — anyone could
// edit/delete content, coupons, prices, settings.
router.patch('/:id', authenticateUser, authorizeRole(["admin"]), updateReportStatus);

module.exports = router;
