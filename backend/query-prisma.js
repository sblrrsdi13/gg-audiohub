const { PrismaClient } = require('./src/generated/prisma/client');
const prisma = new PrismaClient();

async function main() {
  const jobs = await prisma.uploadJob.findMany({ 
    orderBy: { createdAt: 'desc' }, 
    take: 5
  });
  console.log(JSON.stringify(jobs, null, 2));
}
main().catch(console.error);
