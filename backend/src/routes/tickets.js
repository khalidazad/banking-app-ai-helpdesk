import express from "express";
import prisma from "../db/prisma.js";

const router = express.Router();

router.get("/tickets", async (req, res, next) => {
  try {
    const tickets = await prisma.ticket.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
    });
    res.json({ tickets });
  } catch (error) { next(error); }
});

export default router;