const logger = require("../utils/logger");

function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  if (status >= 500) {
    logger.error("Unhandled error", { message, stack: err.stack, path: req.path });
  }

  res.status(status).json({
    success: false,
    error: {
      message,
      field: err.field || undefined,
    },
  });
}

function notFound(req, res) {
  res.status(404).json({ success: false, error: { message: `Route not found: ${req.path}` } });
}

module.exports = { errorHandler, notFound };
