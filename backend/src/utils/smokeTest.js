import "dotenv/config";

const BASE = process.env.API_URL ?? "http://localhost:3000";

async function run() {
  console.log(`\n🔍 Smoke Test — ${BASE}\n`);

  console.log("1. Health check...");
  const h = await fetch(`${BASE}/health`);
  const hd = await h.json();
  if (hd.status !== "ok") throw new Error("Health failed");
  console.log("   ✓ Server up\n");

  console.log("2. Login...");
  const lr = await fetch(`${BASE}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "john@securebank.com", password: "password123" }),
  });
  if (lr.status !== 200) throw new Error(`Login failed: ${lr.status}`);
  const { token } = await lr.json();
  console.log("   ✓ JWT received\n");

  console.log("3. Create conversation...");
  const cr = await fetch(`${BASE}/api/conversation`, {
    method: "POST", headers: { Authorization: `Bearer ${token}` },
  });
  if (cr.status !== 201) throw new Error(`Conversation failed: ${cr.status}`);
  const { id } = await cr.json();
  console.log(`   ✓ conversationId: ${id}\n`);

  console.log("4. Send chat message...");
  const chat = await fetch(`${BASE}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ conversationId: id, question: "What is the refund policy?" }),
  });
  if (chat.status !== 200) throw new Error(`Chat failed: ${chat.status}`);
  const { answer } = await chat.json();
  if (!answer || answer.length < 10) throw new Error("Answer too short");
  console.log(`   ✓ Got answer (${answer.length} chars)\n`);

  console.log("5. Unauthorized test (no token)...");
  const unauth = await fetch(`${BASE}/api/chat`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId: id, question: "test" }),
  });
  if (unauth.status !== 401) throw new Error(`Expected 401, got ${unauth.status}`);
  console.log("   ✓ 401 returned correctly\n");

  console.log("🎉 All tests passed!\n");
}

run().catch((err) => { console.error("❌ Smoke test failed:", err.message); process.exit(1); });
