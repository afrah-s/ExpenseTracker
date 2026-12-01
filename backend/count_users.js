const { MongoClient } = require('mongodb');

async function main() {
  const uri = "mongodb://afrahsaleem1225_db_user:1FJP6jraJSHcno4m@ac-qrhvp1y-shard-00-00.1qwwj9g.mongodb.net:27017,ac-qrhvp1y-shard-00-01.1qwwj9g.mongodb.net:27017,ac-qrhvp1y-shard-00-02.1qwwj9g.mongodb.net:27017/spendtracker?replicaSet=atlas-wrl5x6-shard-0&ssl=true&authSource=admin";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const database = client.db('spendtracker');
    const users = database.collection('users');
    
    const count = await users.countDocuments();
    console.log(`Total users: ${count}`);
  } catch (err) {
    console.error(err);
  } finally {
    await client.close();
  }
}

main().catch(console.dir);
