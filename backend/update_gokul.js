const bcrypt = require('bcryptjs');
const { run, get } = require('./db');

async function updateGokul() {
  const hash = await bcrypt.hash('@1234', 10);
  const existing = await get('SELECT id FROM users WHERE email = ?', ['Gokul@grootx.com']);
  if (existing) {
    await run('UPDATE users SET password = ? WHERE id = ?', [hash, existing.id]);
    console.log('Gokul@grootx.com password updated to @1234');
  } else {
    await run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', ['Gokul Krisnan', 'Gokul@grootx.com', hash, 'student']);
    console.log('Gokul@grootx.com user created with password @1234');
  }
}

updateGokul().catch(console.error);