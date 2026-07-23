const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function main() {
  const accounts = await prisma.robloxAccount.findMany();
  console.log(accounts);
}

main().catch(console.error).finally(() => prisma.$disconnect());
