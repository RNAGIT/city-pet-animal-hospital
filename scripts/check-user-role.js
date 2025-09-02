const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

async function checkUserRoles() {
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable');
  }

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db();
    
    console.log('Connected to MongoDB');
    
    // Find all users
    const users = await db.collection('users').find({}).toArray();
    console.log('\nFound users:');
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. Email: ${user.email}`);
      console.log(`   Name: ${user.name || 'N/A'}`);
      console.log(`   Role: ${user.role || 'N/A'}`);
      console.log(`   ID: ${user._id}`);
      console.log('---');
    });

    // If no users have admin role, update the first user to be admin
    const adminUser = users.find(user => user.role === 'admin');
    
    if (!adminUser && users.length > 0) {
      console.log('\nNo admin user found. Making the first user an admin...');
      const firstUser = users[0];
      
      await db.collection('users').updateOne(
        { _id: firstUser._id },
        { $set: { role: 'admin' } }
      );
      
      console.log(`Updated ${firstUser.email} to admin role`);
    } else if (adminUser) {
      console.log(`\nAdmin user found: ${adminUser.email}`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

checkUserRoles();
