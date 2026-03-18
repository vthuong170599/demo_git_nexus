const userService = require("../services/UserService");

// Middleware giả lập auth bằng header X-User-Id
function authenticate(req, res, next) {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ success: false, error: { message: "Missing X-User-Id header" } });
  }
  try {
    req.user = userService.getUserById(userId);
    next();
  } catch {
    res.status(401).json({ success: false, error: { message: "Invalid user" } });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user?.isAdmin()) {
    return res.status(403).json({ success: false, error: { message: "Admin access required" } });
  }
  next();
}

module.exports = { authenticate, requireAdmin };
