// Run this once to generate your admin password hash:
// node generate-hash.js yourpassword
const bcrypt = require('bcryptjs');
const password = process.argv[2];
if (!password) { console.log('Usage: node generate-hash.js <password>'); process.exit(1); }
bcrypt.hash(password, 10).then(hash => {
  console.log('ADMIN_PASSWORD_HASH=' + hash);
});
