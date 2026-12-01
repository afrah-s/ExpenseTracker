const dns = require('dns');
dns.setServers(['8.8.8.8']);

require('dotenv').config();
const { MongoClient } = require('mongodb');

async function main() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is missing. Check backend/.env');
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();

    const database = client.db('spendtracker');
    const users = database.collection('users');

    const count = await users.countDocuments();
    console.log(`Total users: ${count}`);
  } catch (err) {
    console.error(err);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});