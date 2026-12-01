const express = require("express");
const {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deleteMyAccount,
  getCurrentUser,
  upload,
  saveFcmToken,
  updateUserSubscription,
  listDeletedContacts,
  unblockDeletedContact,
} = require("../controllers/userController");

const { authenticateUser, verifyAdmin, verifyUser } = require("../middlewares/authMiddleware");
const { requireSelfOrAdmin } = require("../utils/profileAccess");

const router = express.Router();

// ✅ User can access their own profile (Only requires authentication)
router.get("/me", authenticateUser, getCurrentUser);
// Must stay above the admin DELETE "/:id" — otherwise "/me" matches it as
// id="me" and students get 403 "Admins only".
router.delete("/me", authenticateUser, deleteMyAccount);

// ✅ Users can update their own profile (Requires authentication and same user ID)
// Must be logged in, and only your own profile (or admin). Auth runs before
// multer so unauthorised uploads are never saved. See utils/profileAccess.js.
router.put("/update-profile/:id", authenticateUser, requireSelfOrAdmin, upload.single("profile"), updateUser);

// 🔒 Admin Routes (Restricted to Admins only)
// Deleted-account contact blocks — must stay above "/:id" routes.
router.get("/deleted-contacts", verifyAdmin, listDeletedContacts);
router.delete("/deleted-contacts/:id", verifyAdmin, unblockDeletedContact);
router.get("/", verifyAdmin, getAllUsers);
router.get("/:id", verifyAdmin, getUserById);
router.post("/", verifyAdmin, createUser);
router.delete("/:id", verifyAdmin, deleteUser);
router.put("/:id/subscription", verifyAdmin, updateUserSubscription);
router.post("/save-fcm-token", authenticateUser, saveFcmToken);

module.exports = router;
