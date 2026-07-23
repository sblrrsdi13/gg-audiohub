const { Pool } = require('pg');
require('dotenv').config();

async function main() {
  const email = process.argv[2];

  if (!email) {
    console.error('Harap masukkan email pengguna! Contoh: node make_admin.js email@domain.com');
    process.exit(1);
  }

  const connectionString = process.env.DATABASE_URL || 'postgresql://audiohub:audiohub_dev_password@localhost:5433/audiohub';
  
  const pool = new Pool({
    connectionString,
  });

  try {
    const result = await pool.query(
      "UPDATE \"user\" SET role = 'SUPER_ADMIN' WHERE email = $1 RETURNING *",
      [email]
    );

    if (result.rows.length > 0) {
      const user = result.rows[0];
      console.log(`\nBerhasil! 🎉`);
      console.log(`Akun dengan email ${user.email} (Nama: ${user.name}) sekarang memiliki akses SUPER_ADMIN.`);
      console.log(`Pengguna ini sekarang bisa mengakses Admin Panel.`);
    } else {
      console.error(`\nGagal mengubah role. Apakah email '${email}' sudah terdaftar di database?`);
    }
  } catch (error) {
    console.error('Terjadi kesalahan:', error.message);
  } finally {
    await pool.end();
  }
}

main();
