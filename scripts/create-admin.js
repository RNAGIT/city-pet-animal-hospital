const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

async function createAdmin() {
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable');
  }

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db();
    
    console.log('Connected to MongoDB');
    
    // Admin user details
    const adminEmail = process.argv[2] || 'admin@petcare.com';
    const adminPassword = process.argv[3] || 'admin123';
    const adminName = process.argv[4] || 'Admin User';
    const adminRole = process.argv[5] || 'admin'; // Can be 'admin' or 'superAdmin'
    
    // Check if user already exists
    const existingUser = await db.collection('users').findOne({ email: adminEmail });
    if (existingUser) {
      console.log(`User with email ${adminEmail} already exists`);
      console.log(`Current role: ${existingUser.role}`);
      
      // Ask if user wants to update the role
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      rl.question(`Update role to ${adminRole}? (y/N): `, async (answer) => {
        if (answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
          await db.collection('users').updateOne(
            { email: adminEmail },
            { $set: { role: adminRole } }
          );
          console.log(`Updated ${adminEmail} role to ${adminRole}`);
        } else {
          console.log('No changes made');
        }
        rl.close();
        await client.close();
      });
      return;
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    // Create admin user
    const adminUser = {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: adminRole,
      status: 'Active',
      department: 'Administration',
      createdAt: new Date(),
      lastLogin: null,
    };
    
    const result = await db.collection('users').insertOne(adminUser);
    
    console.log('\n✅ Admin user created successfully!');
    console.log(`📧 Email: ${adminEmail}`);
    console.log(`🔑 Password: ${adminPassword}`);
    console.log(`👤 Name: ${adminName}`);
    console.log(`🏷️ Role: ${adminRole}`);
    console.log(`🆔 ID: ${result.insertedId}`);
    console.log('\n⚠️  Please change the password after first login!');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

// Usage information
if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(`
Usage: node scripts/create-admin.js [email] [password] [name] [role]

Arguments:
  email     Admin email (default: admin@petcare.com)
  password  Admin password (default: admin123)
  name      Admin full name (default: Admin User)
  role      Admin role - 'admin' or 'superAdmin' (default: admin)

Examples:
  node scripts/create-admin.js
  node scripts/create-admin.js admin@hospital.com mypassword "John Doe" admin
  node scripts/create-admin.js super@hospital.com mypassword "Super Admin" superAdmin

Roles:
  admin      - Can manage regular users, limited admin access
  superAdmin - Full admin access, can manage other admins
  `);
  process.exit(0);
}

createAdmin();
