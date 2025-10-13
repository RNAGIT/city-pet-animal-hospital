require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: String,
}, { timestamps: true });

const OwnerPetSchema = new mongoose.Schema({
  ownerId: mongoose.Schema.Types.ObjectId,
  ownerName: String,
  ownerEmail: String,
  petName: String,
  species: String,
  status: String,
}, { timestamps: true });

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const OwnerPet = mongoose.models.OwnerPet || mongoose.model('OwnerPet', OwnerPetSchema);

async function checkUserPets() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Find all users
    const users = await User.find({}).lean();
    
    console.log('=== USERS AND THEIR PETS ===\n');
    
    for (const user of users) {
      const pets = await OwnerPet.find({ ownerId: user._id }).lean();
      
      console.log(`User: ${user.name} (${user.email})`);
      console.log(`Role: ${user.role}`);
      console.log(`ID: ${user._id}`);
      console.log(`Pets Count: ${pets.length}`);
      
      if (pets.length > 0) {
        console.log('Pets:');
        pets.forEach((pet, index) => {
          console.log(`  ${index + 1}. ${pet.petName} (${pet.species}) - Status: ${pet.status}`);
        });
      } else {
        console.log('✅ NO PETS - Popup SHOULD show for this user');
      }
      
      console.log('---\n');
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit();
  }
}

checkUserPets();

