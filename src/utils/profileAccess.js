// Who may edit a profile via PUT /users/update-profile/:id.
// Security fix 2026-11-27: the route had NO auth — anyone could change any
// student's name/phone/photo by id. Now: the logged-in user themselves, or an
// admin (admin panel edits users).
function canEditUser(reqUser, targetId) {
  if (!reqUser || reqUser.id === undefined || reqUser.id === null) return false;
  const target = Number(targetId);
  if (!Number.isInteger(target)) return false;
  if (reqUser.role === "admin") return true;
  return Number(reqUser.id) === target;
}

// Express middleware — runs AFTER authenticateUser and BEFORE multer, so an
// unauthorised request never gets its upload written to disk.
function requireSelfOrAdmin(req, res, next) {
  if (!canEditUser(req.user, req.params.id)) {
    const status = req.user?.id ? 403 : 401;
    return res.status(status).json({ message: status === 401 ? "Please log in again." : "You can only edit your own profile." });
  }
  next();
}

// Same rule for routes that carry the student's id as :userId or body.userId
// (error book, favourites). Before 2026-11-28 any logged-in student could
// read/change another student's error book or favourites by changing the id.
function requireOwnUser(req, res, next) {
  const target = req.params?.userId ?? req.body?.userId;
  if (!canEditUser(req.user, target)) {
    const status = req.user?.id ? 403 : 401;
    return res.status(status).json({ message: status === 401 ? "Please log in again." : "You can only access your own data." });
  }
  next();
}

module.exports = { canEditUser, requireSelfOrAdmin, requireOwnUser };
