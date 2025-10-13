import mongoose from 'mongoose';

const ownerPetSchema = new mongoose.Schema({
  // Owner Information (from User model)
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  ownerName: {
    type: String,
    required: true,
    trim: true
  },
  ownerEmail: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  ownerPhone: {
    type: String,
    trim: true
  },
  
  // Pet Details
  petName: {
    type: String,
    required: true,
    trim: true
  },
  species: {
    type: String,
    required: true,
    enum: ['Dog', 'Cat', 'Bird', 'Rabbit', 'Hamster', 'Guinea Pig', 'Fish', 'Turtle', 'Other']
  },
  breed: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true,
    min: 0
  },
  ageUnit: {
    type: String,
    enum: ['months', 'years'],
    default: 'years'
  },
  dateOfBirth: {
    type: Date
  },
  gender: {
    type: String,
    required: true,
    enum: ['Male', 'Female', 'Unknown']
  },
  color: {
    type: String,
    trim: true
  },
  weight: {
    type: Number,
    min: 0
  },
  weightUnit: {
    type: String,
    enum: ['kg', 'lbs'],
    default: 'kg'
  },
  microchipNumber: {
    type: String,
    trim: true,
    unique: true,
    sparse: true // Allows multiple null values
  },
  
  // Medical Information
  medicalConditions: [{
    type: String,
    trim: true
  }],
  allergies: [{
    type: String,
    trim: true
  }],
  currentMedications: [{
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date,
    notes: String
  }],
  isSpayedNeutered: {
    type: Boolean,
    default: false
  },
  lastVaccinationDate: {
    type: Date
  },
  nextVaccinationDue: {
    type: Date
  },
  
  // Additional Details
  specialNeeds: {
    type: String,
    trim: true
  },
  dietaryRequirements: {
    type: String,
    trim: true
  },
  behaviorNotes: {
    type: String,
    trim: true
  },
  petImage: {
    type: String, // URL to uploaded image
    trim: true
  },
  
  // Emergency Contact
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  
  // Registration Information
  registrationDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['Active', 'Deceased', 'Transferred', 'Lost'],
    default: 'Active'
  },
  notes: {
    type: String,
    trim: true
  },
  
  // Tracking
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  lastUpdatedByAdmin: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
ownerPetSchema.index({ ownerId: 1, status: 1 });
ownerPetSchema.index({ ownerEmail: 1 });
ownerPetSchema.index({ petName: 1, ownerId: 1 });
ownerPetSchema.index({ microchipNumber: 1 });
ownerPetSchema.index({ species: 1, breed: 1 });

// Virtual for full age display
ownerPetSchema.virtual('fullAge').get(function() {
  return `${this.age} ${this.ageUnit}`;
});

// Virtual for full weight display
ownerPetSchema.virtual('fullWeight').get(function() {
  return this.weight ? `${this.weight} ${this.weightUnit}` : 'N/A';
});

// Method to get pet summary
ownerPetSchema.methods.getSummary = function() {
  return {
    id: this._id,
    petName: this.petName,
    species: this.species,
    breed: this.breed,
    age: this.fullAge,
    gender: this.gender,
    ownerName: this.ownerName,
    ownerEmail: this.ownerEmail,
    status: this.status,
    registrationDate: this.registrationDate
  };
};

// Static method to get all pets for an owner
ownerPetSchema.statics.getOwnerPets = async function(ownerId, options = {}) {
  const {
    status = 'Active',
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = options;

  const query = { ownerId };
  
  if (status) {
    query.status = status;
  }

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  return this.find(query).sort(sort);
};

// Static method to check if user has any pets
ownerPetSchema.statics.hasUserAddedPets = async function(userId) {
  const count = await this.countDocuments({ 
    ownerId: userId,
    status: { $ne: 'Deceased' }
  });
  return count > 0;
};

// Static method to get pet statistics for owner
ownerPetSchema.statics.getOwnerPetStats = async function(ownerId) {
  const stats = await this.aggregate([
    { $match: { ownerId: new mongoose.Types.ObjectId(ownerId) } },
    {
      $group: {
        _id: null,
        totalPets: { $sum: 1 },
        activePets: {
          $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] }
        },
        species: { $addToSet: '$species' },
        oldestPet: { $min: '$dateOfBirth' },
        newestRegistration: { $max: '$registrationDate' }
      }
    }
  ]);

  return stats[0] || {
    totalPets: 0,
    activePets: 0,
    species: [],
    oldestPet: null,
    newestRegistration: null
  };
};

const OwnerPet = mongoose.models.OwnerPet || mongoose.model('OwnerPet', ownerPetSchema);

export default OwnerPet;

