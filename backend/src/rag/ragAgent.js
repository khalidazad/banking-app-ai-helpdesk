import prisma from "../db/prisma.js";
import { ChatGroq } from "@langchain/groq";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { searchDocsTool, createTicketTool, getTicketsTool, checkBalanceTool } from "./tools.js";

const llm = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "llama-3.1-8b-instant",
  temperature: 0.2,
  maxTokens: 1024,
});

const MAX_HISTORY = 10;

async function askHelpdesk(conversationId, question, userId, userName = "Customer") {
  // Verify conversation belongs to this user
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
  });
  if (!conversation) {
    throw Object.assign(new Error("Conversation not found"), { statusCode: 404 });
  }

  // Load history from DB
  const recentMessages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: MAX_HISTORY,
  });

  // Build tools with user context
  const tools = [
    searchDocsTool,
    createTicketTool(userId, userName),
    getTicketsTool(userId),
    checkBalanceTool(userId, userName),
  ];

  // Create the agent
  const agent = createReactAgent({
    llm,
    tools,
    messageModifier: `You are a professional AI banking agent for SecureBank, helping ${userName}.

You have 4 tools:
- search_docs: answer questions about policies, fees, procedures
- create_ticket: raise a support ticket for issues needing human help  
- get_tickets: check status of existing support tickets
- check_balance: check account balance

Rules:
- For policy/information questions → use search_docs
- For complaints, refund requests, unresolved issues → offer to create_ticket
- For balance queries → use check_balance
- For ticket status → use get_tickets
- Never invent policy details — always use search_docs first
- Always confirm before creating a ticket
- Be concise and professional`,
  });

  // Build message history
  const messages = [
    ...recentMessages.map(m =>
      m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
    ),
    new HumanMessage(question),
  ];

  // Run the agent
  const result = await agent.invoke({ messages });

  // Extract the final answer from the last AI message
  const lastMessage = result.messages[result.messages.length - 1];
  const answer = lastMessage.content;

  // Save to DB
  await prisma.message.createMany({
    data: [
      { conversationId, role: "user",      content: question },
      { conversationId, role: "assistant", content: String(answer) },
    ],
  });

  return String(answer);
}

export default askHelpdesk;