const { PrismaClient } = require('./src/generated/prisma/client');
const axios = require('axios');
const crypto = require('crypto');

const prisma = new PrismaClient();

function decrypt(encryptedText) {
  const ENC_KEY = process.env.ENCRYPTION_KEY || 'default_secret_key_min_32_chars!';
  const textParts = encryptedText.split(':');
  const iv = Buffer.from(textParts.shift(), 'hex');
  const encrypted = Buffer.from(textParts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENC_KEY), iv);
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}

async function test() {
  const account = await prisma.robloxAccount.findFirst();
  if (!account) return console.log('No account found');
  
  const apiKey = decrypt(account.encryptedApiKey);

  try {
    const res = await axios.get('https://apis.roblox.com/assets/v1/assets/99228078482360', {
      headers: { 'x-api-key': apiKey }
    });
    console.log("GET success", res.data);
  } catch (e) {
    console.error("GET error", e.response?.status, e.response?.data);
  }

  process.exit(0);
}
test();
