import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: ["error"],
});

// Wrap every Prisma call with retry logic for Neon cold starts
const handler = {
  get(target, prop) {
    const value = target[prop];
    if (typeof value === "object" && value !== null) {
      return new Proxy(value, {
        get(innerTarget, innerProp) {
          const fn = innerTarget[innerProp];
          if (typeof fn !== "function") return fn;
          return async (...args) => {
            for (let i = 0; i < 3; i++) {
              try {
                return await fn.apply(innerTarget, args);
              } catch (err) {
                const isConnectionError =
                  err.message?.includes("Can't reach database") ||
                  err.message?.includes("Connection refused") ||
                  err.message?.includes("Connection reset");
                if (isConnectionError && i < 2) {
                  console.log(`DB connection failed, retrying in ${(i + 1)}s...`);
                  await new Promise(r => setTimeout(r, 1000 * (i + 1)));
                  continue;
                }
                throw err;
              }
            }
          };
        },
      });
    }
    return value;
  },
};

const prismaWithRetry = new Proxy(prisma, handler);

process.on("beforeExit", async () => {
  await prisma.$disconnect();
});

export default prismaWithRetry;