import { env } from "../config/env.js";

export const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err);
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({
    error: message,
    ...(env.NODE_ENV === "development" ? { stack: err.stack } : {}),
  });
};
