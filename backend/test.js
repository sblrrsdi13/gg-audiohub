const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();
prisma.robloxAccount.findMany().then(r => console.log(r)).catch(console.error).finally(() => prisma.$disconnect());
