const express = require("express");
const { createTestResult, getAllTestResults, getTestResultsByUser,getLeaderboard  } = require("../controllers/testController");
const { authenticateUser, authorizeRole } = require("../middlewares/authMiddleware");
const { requireOwnUser } = require("../utils/profileAccess");

const router = express.Router();

// Save a test result — logged-in user, for their own userId only (2026-11-28:
// was fully public, so anyone could post results for any student).
router.post("/", authenticateUser, requireOwnUser, createTestResult);

// Every student's results — admin only (was open to all students).
router.get("/", authenticateUser, authorizeRole(["admin"]), getAllTestResults);

router.get("/leaders", authenticateUser, authorizeRole(["admin","user"]), getLeaderboard);

// A student's results — their own only (admins: any).
router.get("/:userId", authenticateUser, authorizeRole(["admin", "user"]), requireOwnUser, getTestResultsByUser);

module.exports = router;
