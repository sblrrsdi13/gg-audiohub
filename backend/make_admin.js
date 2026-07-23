const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error('Harap masukkan email pengguna! Contoh: node make_admin.js email@domain.com');
    process.exit(1);
  }

  try {
    const user = await prisma.user.update({
      where: { email },
      data: { role: 'SUPER_ADMIN' },
    });

    console.log(`\nBerhasil! 🎉`);
    console.log(`Akun dengan email ${user.email} (Nama: ${user.name}) sekarang memiliki akses SUPER_ADMIN.`);
    console.log(`Pengguna ini sekarang bisa mengakses Admin Panel.`);
  } catch (error) {
    console.error(`\nGagal mengubah role. Apakah email '${email}' sudah terdaftar di database?`);
    console.error(error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
