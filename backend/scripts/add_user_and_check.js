require('dotenv').config();
const mongoose = require('mongoose');

async function main() {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  const db = mongoose.connection;
  const users = db.collection('users');
  const newUser = {
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'pass123',
    isEmailVerified: false,
    currency: 'USD'
  };
  const result = await users.insertOne(newUser);
  console.log('Inserted ID:', result.insertedId);
  const count = await users.countDocuments();
  console.log('User count after insert:', count);
  await mongoose.disconnect();
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
