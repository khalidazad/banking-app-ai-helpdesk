import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import prisma from "../db/prisma.js";
import { getRetriever } from "./retriever.js";

export const searchDocsTool = new DynamicStructuredTool({
  name: "search_docs",
  description: "Search the banking knowledge base for policies, procedures, fees, and general banking information. Use this to answer questions about refunds, payments, cards, accounts, and loans.",
  schema: z.object({
    query: z.string().describe("The search query to find relevant documents"),
  }),
  func: async ({ query }) => {
    const retriever = await getRetriever();
    const docs      = await retriever.invoke(query);
    return docs.map(d => `[${d.metadata?.source}]\n${d.pageContent}`).join("\n\n---\n\n");
  },
});

export const createTicketTool = (userId, userName) => new DynamicStructuredTool({
  name: "create_ticket",
  description: "Create a support ticket when the customer has an issue needing human follow-up — complaints, unresolved problems, refund requests, card disputes. Always confirm intent before creating.",
  schema: z.object({
    title:       z.string().describe("Short title e.g. 'Refund request for Amazon charge'"),
    description: z.string().describe("Full description of the issue"),
    priority:    z.enum(["low", "medium", "high"]).describe("Priority based on urgency"),
    category:    z.enum(["refund", "card", "payment", "account", "loan", "other"]).describe("Issue category"),
  }),
  func: async ({ title, description, priority, category }) => {
    const ticket = await prisma.ticket.create({
      data: { userId, title, description, priority, category, status: "open" },
    });
    return `Ticket created. ID: ${ticket.id.slice(0,8).toUpperCase()}. Our team will contact ${userName} within 1-2 business days.`;
  },
});

export const getTicketsTool = (userId) => new DynamicStructuredTool({
  name: "get_tickets",
  description: "Retrieve the customer's existing support tickets to check status of previous issues.",
  schema: z.object({
    status: z.enum(["open", "in_progress", "resolved", "all"]).optional().describe("Filter by status"),
  }),
  func: async ({ status }) => {
    const where = { userId };
    if (status && status !== "all") where.status = status;
    const tickets = await prisma.ticket.findMany({
      where, orderBy: { createdAt: "desc" }, take: 5,
    });
    if (!tickets.length) return "No tickets found.";
    return tickets.map(t =>
      `#${t.id.slice(0,8).toUpperCase()} | ${t.status.toUpperCase()} | ${t.category} | "${t.title}" | ${t.createdAt.toDateString()}`
    ).join("\n");
  },
});

export const checkBalanceTool = (userId, userName) => new DynamicStructuredTool({
  name: "check_balance",
  description: "Check the customer's account balance. Use when customer asks about their balance or account status.",
  schema: z.object({
    accountType: z.enum(["current", "savings", "all"]).describe("Which account to check"),
  }),
  func: async ({ accountType }) => {
    const accounts = {
      current: { balance: 12458.50, number: "****4821" },
      savings: { balance: 34920.00, number: "****7293" },
    };
    if (accountType === "all") {
      return `${userName}'s accounts:\n- Current (${accounts.current.number}): $${accounts.current.balance.toLocaleString()}\n- Savings (${accounts.savings.number}): $${accounts.savings.balance.toLocaleString()}`;
    }
    const acc = accounts[accountType];
    return `${userName}'s ${accountType} account (${acc.number}): $${acc.balance.toLocaleString()}`;
  },
});