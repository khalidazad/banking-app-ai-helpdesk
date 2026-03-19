import dotenv from "dotenv";
dotenv.config();

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { getEmbeddings } from "./embeddings.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const DOCS_PATH  = path.resolve(__dirname, "../../docs");

async function loadDocuments() {
  if (!fs.existsSync(DOCS_PATH)) throw new Error(`Docs folder not found: ${DOCS_PATH}`);
  const files    = fs.readdirSync(DOCS_PATH);
  const txtFiles = files.filter((f) => f.endsWith(".txt"));
  const pdfFiles = files.filter((f) => f.endsWith(".pdf"));
  if (!txtFiles.length && !pdfFiles.length) throw new Error("No .txt or .pdf files in docs/");

  const documents = [];
  for (const file of txtFiles) {
    console.log(`  Loading: ${file}`);
    const text = fs.readFileSync(path.join(DOCS_PATH, file), "utf8");
    documents.push(new Document({ pageContent: text, metadata: { source: file } }));
  }
  if (pdfFiles.length) {
    let pdfParse;
    try {
      const mod = await import("pdf-parse/lib/pdf-parse.js");
      pdfParse = mod.default ?? mod;
    } catch { console.warn("  pdf-parse not available, skipping PDFs"); return documents; }
    for (const file of pdfFiles) {
      console.log(`  Loading PDF: ${file}`);
      const buf  = fs.readFileSync(path.join(DOCS_PATH, file));
      const data = await pdfParse(buf);
      documents.push(new Document({ pageContent: data.text, metadata: { source: file } }));
    }
  }
  return documents;
}

async function ingest() {
  console.log("\n🏦 Banking App — Document Ingestion\n");
  if (!process.env.PINECONE_API_KEY) throw new Error("Missing PINECONE_API_KEY");
  if (!process.env.PINECONE_INDEX)   throw new Error("Missing PINECONE_INDEX");
  if (!process.env.EMBEDDING_PROVIDER) throw new Error("Missing EMBEDDING_PROVIDER");

  console.log("Step 1: Loading documents...");
  const rawDocs = await loadDocuments();
  console.log(`  ✓ ${rawDocs.length} document(s)\n`);

  console.log("Step 2: Splitting into chunks...");
  const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 500, chunkOverlap: 100 });
  const chunks   = await splitter.splitDocuments(rawDocs);
  console.log(`  ✓ ${chunks.length} chunks\n`);

  console.log("Step 3: Connecting to Pinecone...");
  const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
  const index    = pinecone.Index(process.env.PINECONE_INDEX);
  console.log(`  ✓ Connected to: ${process.env.PINECONE_INDEX}\n`);

  console.log("Step 4: Embedding and upserting...");
  await PineconeStore.fromDocuments(chunks, getEmbeddings(), { pineconeIndex: index });
  console.log("  ✓ Done\n🎉 Ingestion complete!\n");
}

ingest().catch((err) => { console.error("❌ Ingestion failed:", err.message); process.exit(1); });
