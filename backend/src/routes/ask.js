// src/routes/ask.js
import express from "express";
import { z } from "zod";
import askHelpdesk from "../rag/ragAgent.js";

const router = express.Router();

const chatSchema = z.object({
  conversationId: z.string().uuid(),
  question: z.string().min(1).max(2000),
});

router.post("/chat", async (req, res, next) => {
  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid request",
      details: parsed.error.flatten().fieldErrors,
    });
  }

  try {
    const answer = await askHelpdesk(
      parsed.data.conversationId,
      parsed.data.question,
      req.userId,   // pass userId for ownership check
      req.userName  // personalise the system prompt
    );
    res.json({ answer });
  } catch (error) {
    next(error);
  }
});

export default router;
