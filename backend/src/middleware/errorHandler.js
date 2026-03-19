// src/middleware/errorHandler.js
import logger from "../utils/logger.js";

export function errorHandler(err, req, res, next) {
  logger.error("Request error", {
    method: req.method,
    path: req.path,
    message: err.message,
    userId: req.userId ?? "unauthenticated",
  });

  if (err.code === "P2025") return res.status(404).json({ error: "Not found" });
  if (err.code?.startsWith("P2")) return res.status(400).json({ error: "Database error" });

  const status  = err.statusCode ?? 500;
  const message = process.env.NODE_ENV === "production" ? "An error occurred" : err.message;
  res.status(status).json({ error: message });
}
