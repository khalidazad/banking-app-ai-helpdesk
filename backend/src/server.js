import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import ticketRoute from "./routes/tickets.js";

import authRoute from "./routes/auth.js";
import chatRoute from "./routes/ask.js";
import conversationRoute from "./routes/conversation.js";
import { verifyToken } from "./middleware/authMiddleware.js";
import { errorHandler } from "./middleware/errorHandler.js";
import logger from "./utils/logger.js";

const app  = express();
const PORT = process.env.PORT ?? 3000;

app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN ?? "http://localhost:3001",
  methods: ["GET", "POST", "PUT"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json({ limit: "10kb" }));
app.use("/api", verifyToken, ticketRoute);
// Rate limiting
app.use("/api", rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests" },
}));

// Health check (public)
app.get("/health", (req, res) => res.json({ status: "ok", ts: new Date().toISOString() }));

// Public routes
app.use("/api/auth", authRoute);

// Protected routes — all require valid JWT
app.use("/api", verifyToken, chatRoute);
app.use("/api", verifyToken, conversationRoute);

// 404
app.use((req, res) => res.status(404).json({ error: `${req.method} ${req.path} not found` }));

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info("Banking App API started", {
    env:  process.env.NODE_ENV ?? "development",
    port: PORT,
    origin: process.env.ALLOWED_ORIGIN,
    embeddings: process.env.EMBEDDING_PROVIDER,
  });
});
