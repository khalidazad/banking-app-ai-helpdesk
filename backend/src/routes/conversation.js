// src/routes/conversation.js
import express from "express";
import prisma from "../db/prisma.js";

const router = express.Router();

// POST /api/conversation — create new conversation for logged-in user
router.post("/conversation", async (req, res, next) => {
  try {
    const conversation = await prisma.conversation.create({
      data: { userId: req.userId },
      select: { id: true, createdAt: true },
    });
    res.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
});

// GET /api/conversation/:id/messages — get messages for a conversation
router.get("/conversation/:id/messages", async (req, res, next) => {
  try {
    const conversation = await prisma.conversation.findFirst({
      where: { id: req.params.id, userId: req.userId }, // user can only access their own
    });

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    const messages = await prisma.message.findMany({
      where: { conversationId: req.params.id },
      orderBy: { createdAt: "asc" },
      select: { id: true, role: true, content: true, createdAt: true },
    });

    res.json({ messages });
  } catch (error) {
    next(error);
  }
});

// GET /api/conversations — list all conversations for logged-in user
router.get("/conversations", async (req, res, next) => {
  try {
    const conversations = await prisma.conversation.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { messages: { take: 1, orderBy: { createdAt: "desc" } } },
    });
    res.json({ conversations });
  } catch (error) {
    next(error);
  }
});

export default router;
