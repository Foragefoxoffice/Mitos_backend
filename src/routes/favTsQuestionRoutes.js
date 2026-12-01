const express = require("express");
const { requireOwnUser } = require("../utils/profileAccess");
const router = express.Router();
const { addFavTsQuestion, getUserFavTsQuestions, removeFavTsQuestion } = require("../controllers/favTsQuestionController");
const { authenticateUser } = require("../middlewares/authMiddleware");

router.get("/:userId", authenticateUser, requireOwnUser, getUserFavTsQuestions);
router.post("/", authenticateUser, requireOwnUser, addFavTsQuestion);
router.delete("/", authenticateUser, requireOwnUser, removeFavTsQuestion);

module.exports = router;
