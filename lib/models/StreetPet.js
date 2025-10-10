import mongoose from 'mongoose';

const StreetPetSchema = new mongoose.Schema({
  // Pet Information
  petName: {
    type: String,
    required: true,
    trim: true
  },
  petType: {
    type: String,
    enum: ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'],
    required: true,
    default: 'Dog'
  },
  breed: {
    type: String,
    trim: true,
    default: 'Mixed/Unknown'
  },
  age: {
    type: String,
    trim: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Unknown'],
    required: true
  },
  size: {
    type: String,
    enum: ['Small', 'Medium', 'Large', 'Extra Large'],
    default: 'Medium'
  },
  color: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  specialNeeds: {
    type: String,
    trim: true
  },
  
  // Images
  images: [{
    originalName: String,
    cloudinaryUrl: String,
    cloudinaryPublicId: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Poster Information (User who posted)
  postedBy: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['Available', 'Adopted', 'Removed'],
    default: 'Available'
  },
  
  // Metadata
  views: {
    type: Number,
    default: 0
  },
  contactsRevealed: {
    type: Number,
    default: 0
  },
  postedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  adoptedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
StreetPetSchema.index({ status: 1, postedAt: -1 });
StreetPetSchema.index({ location: 1 });
StreetPetSchema.index({ 'postedBy.userId': 1 });
StreetPetSchema.index({ gender: 1, size: 1 });
StreetPetSchema.index({ petType: 1 });

// Pre-save middleware to update the updatedAt field
StreetPetSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance method to check if user can edit
StreetPetSchema.methods.canEdit = function(userId) {
  return this.postedBy.userId.toString() === userId.toString();
};

// Static method to get available street pets
StreetPetSchema.statics.getAvailable = function(filters = {}) {
  const query = { status: 'Available' };
  
  if (filters.location) query.location = new RegExp(filters.location, 'i');
  if (filters.gender) query.gender = filters.gender;
  if (filters.size) query.size = filters.size;
  if (filters.petType) query.petType = filters.petType;
  
  return this.find(query).sort({ postedAt: -1 });
};

export default mongoose.models.StreetPet || mongoose.model('StreetPet', StreetPetSchema);
