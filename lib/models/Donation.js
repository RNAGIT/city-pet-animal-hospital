import mongoose from 'mongoose';

const DonationSchema = new mongoose.Schema({
  // Donor Information
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  
  // Donation Basic Info
  category: {
    type: String,
    required: true,
    enum: ['cash', 'non-cash']
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  
  // Cash Donation Fields
  donationType: {
    type: String,
    enum: ['one-time', 'monthly'],
    required: function() {
      return this.category === 'cash';
    }
  },
  amount: {
    type: Number,
    required: function() {
      return this.category === 'cash';
    },
    min: 0
  },
  currency: {
    type: String,
    default: 'LKR'
  },
  
  // Non-Cash Donation Fields
  items: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: String,
      default: '1'
    },
    condition: {
      type: String,
      trim: true
    }
  }],
  description: {
    type: String,
    trim: true
  },
  deliveryMethod: {
    type: String,
    enum: ['drop-off', 'pickup'],
    required: function() {
      return this.category === 'non-cash';
    }
  },
  
  // Receipt File Attachment (single image)
  receipt: {
    originalName: String,
    cloudinaryUrl: String,
    cloudinaryPublicId: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  
  // Administrative Fields
  adminNotes: {
    type: String,
    trim: true
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  
  // Metadata
  submittedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
DonationSchema.index({ status: 1, submittedAt: -1 });
DonationSchema.index({ category: 1, status: 1 });
DonationSchema.index({ email: 1 });

// Virtual for full donor name
DonationSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Pre-save middleware to update the updatedAt field
DonationSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Instance method to check if donation is editable
DonationSchema.methods.isEditable = function() {
  return this.status === 'pending';
};

// Static method to get donations with filters
DonationSchema.statics.getFilteredDonations = function(filters = {}) {
  const query = {};
  
  if (filters.status) query.status = filters.status;
  if (filters.category) query.category = filters.category;
  if (filters.dateFrom) query.submittedAt = { $gte: new Date(filters.dateFrom) };
  if (filters.dateTo) {
    query.submittedAt = query.submittedAt || {};
    query.submittedAt.$lte = new Date(filters.dateTo);
  }
  
  return this.find(query)
    .populate('reviewedBy', 'name email')
    .sort({ submittedAt: -1 });
};

export default mongoose.models.Donation || mongoose.model('Donation', DonationSchema);
