// src/db/seed.js
// Run: node src/db/seed.js
// Creates demo users for testing the banking app

import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "./prisma.js";

const users = [
  { email: "john@securebank.com",  password: "password123", name: "John Smith",    role: "customer" },
  { email: "sarah@securebank.com", password: "password123", name: "Sarah Johnson", role: "customer" },
  { email: "admin@securebank.com", password: "admin123",    name: "Admin User",    role: "admin" },
];

async function seed() {
  console.log("\n🌱 Seeding demo users...\n");

  for (const user of users) {
    const hashed = await bcrypt.hash(user.password, 10);
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: { ...user, password: hashed },
    });
    console.log(`  ✓ ${user.email} (${user.role})`);
  }

  console.log("\n✅ Seed complete!\n");
  console.log("Demo credentials:");
  console.log("  john@securebank.com   / password123");
  console.log("  sarah@securebank.com  / password123");
  console.log("  admin@securebank.com  / admin123\n");

  await prisma.$disconnect();
}

seed().catch(console.error);
