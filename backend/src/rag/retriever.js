import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { getEmbeddings } from "./embeddings.js";

let _retriever = null;

export async function getRetriever() {
  if (_retriever) return _retriever;

  if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
    throw new Error("Missing PINECONE_API_KEY or PINECONE_INDEX in environment.");
  }

  const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  const index    = pinecone.Index(process.env.PINECONE_INDEX);

  const vectorStore = await PineconeStore.fromExistingIndex(getEmbeddings(), {
    pineconeIndex: index,
  });

  _retriever = vectorStore.asRetriever({ k: 4 });
  return _retriever;
}
