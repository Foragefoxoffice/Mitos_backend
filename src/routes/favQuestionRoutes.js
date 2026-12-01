const express = require('express');
const { requireOwnUser } = require("../utils/profileAccess");
const router = express.Router();
const {addFavQuestion,getUserFavQuestions,removeFavQuestion} = require('../controllers/favQuestionController');
const { authenticateUser, requireOwnUser, authorizeRole } = require("../middlewares/authMiddleware");

router.post('/',authenticateUser, requireOwnUser, addFavQuestion);
router.get('/:userId',authenticateUser, requireOwnUser, getUserFavQuestions);
router.delete('/',authenticateUser, requireOwnUser, removeFavQuestion);

module.exports = router;
