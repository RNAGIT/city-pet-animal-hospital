import mongoose from 'mongoose';

const ownerPetMedicalRecordSchema = new mongoose.Schema({
  // Pet Reference
  ownerPetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'OwnerPet',
    required: true,
    index: true
  },
  petName: {
    type: String,
    required: true
  },
  
  // Owner Reference
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  ownerName: {
    type: String,
    required: true
  },
  ownerEmail: {
    type: String,
    required: true
  },
  
  // Record Details
  recordType: {
    type: String,
    required: true,
    enum: [
      'Initial Record',
      'Vaccination',
      'Checkup',
      'Treatment',
      'Surgery',
      'Medication',
      'Diagnosis',
      'Emergency',
      'Grooming',
      'Dental',
      'Lab Test',
      'Follow-up',
      'Other'
    ]
  },
  recordDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  
  // Medical Details
  reason: {
    type: String,
    required: true,
    trim: true
  },
  symptoms: [{
    type: String,
    trim: true
  }],
  diagnosis: {
    type: String,
    trim: true
  },
  treatment: {
    type: String,
    trim: true
  },
  prescribedMedications: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
    instructions: String
  }],
  
  // Vital Signs
  vitalSigns: {
    temperature: String,
    weight: String,
    heartRate: String,
    respiratoryRate: String,
    bloodPressure: String
  },
  
  // Vaccination Details (if applicable)
  vaccination: {
    vaccineName: String,
    batchNumber: String,
    manufacturer: String,
    nextDueDate: Date,
    administeredBy: String
  },
  
  // Lab Tests (if applicable)
  labTests: [{
    testName: String,
    testDate: Date,
    results: String,
    normalRange: String,
    notes: String
  }],
  
  // Procedure Details (if applicable)
  procedure: {
    procedureName: String,
    duration: String,
    anesthesiaUsed: Boolean,
    complications: String,
    postOpInstructions: String
  },
  
  // Veterinary Information
  veterinarian: {
    name: String,
    clinic: {
      type: String,
      default: 'City Pet Animal Hospital'
    },
    phone: String,
    email: String
  },
  
  // Follow-up Information
  followUpRequired: {
    type: Boolean,
    default: false
  },
  followUpDate: {
    type: Date
  },
  followUpNotes: {
    type: String,
    trim: true
  },
  
  // Cost Information
  cost: {
    consultationFee: Number,
    medicationCost: Number,
    procedureCost: Number,
    labTestCost: Number,
    otherCosts: Number,
    totalCost: Number,
    currency: {
      type: String,
      default: 'LKR'
    }
  },
  
  // Attachments
  attachments: [{
    type: {
      type: String,
      enum: ['Image', 'Document', 'X-ray', 'Lab Report', 'Prescription']
    },
    url: String,
    filename: String,
    description: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Status and Priority
  status: {
    type: String,
    enum: ['Completed', 'Ongoing', 'Scheduled', 'Cancelled'],
    default: 'Completed'
  },
  priority: {
    type: String,
    enum: ['Routine', 'Important', 'Urgent', 'Emergency'],
    default: 'Routine'
  },
  
  // Additional Notes
  generalNotes: {
    type: String,
    trim: true
  },
  privateNotes: {
    type: String,
    trim: true // Only visible to admins
  },
  
  // Tracking Information
  addedBy: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    userName: String,
    userEmail: String,
    userRole: {
      type: String,
      enum: ['user', 'admin', 'superAdmin']
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  },
  lastUpdatedBy: {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    userName: String,
    userEmail: String,
    userRole: String,
    updatedAt: Date
  },
  updateHistory: [{
    updatedBy: {
      userId: mongoose.Schema.Types.ObjectId,
      userName: String,
      userRole: String
    },
    updatedAt: Date,
    changes: String
  }],
  
  // Flags
  isInitialRecord: {
    type: Boolean,
    default: false
  },
  isEmergency: {
    type: Boolean,
    default: false
  },
  requiresAdminReview: {
    type: Boolean,
    default: false
  },
  reviewedByAdmin: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
ownerPetMedicalRecordSchema.index({ ownerPetId: 1, recordDate: -1 });
ownerPetMedicalRecordSchema.index({ ownerId: 1, recordDate: -1 });
ownerPetMedicalRecordSchema.index({ recordType: 1, recordDate: -1 });
ownerPetMedicalRecordSchema.index({ status: 1, recordDate: -1 });
ownerPetMedicalRecordSchema.index({ 'veterinarian.name': 1 });

// Virtual for formatted date
ownerPetMedicalRecordSchema.virtual('formattedDate').get(function() {
  return this.recordDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for total cost
ownerPetMedicalRecordSchema.virtual('calculatedTotalCost').get(function() {
  if (this.cost && this.cost.totalCost) {
    return this.cost.totalCost;
  }
  const { consultationFee = 0, medicationCost = 0, procedureCost = 0, labTestCost = 0, otherCosts = 0 } = this.cost || {};
  return consultationFee + medicationCost + procedureCost + labTestCost + otherCosts;
});

// Method to get record summary
ownerPetMedicalRecordSchema.methods.getSummary = function() {
  return {
    id: this._id,
    petName: this.petName,
    ownerName: this.ownerName,
    recordType: this.recordType,
    recordDate: this.recordDate,
    reason: this.reason,
    diagnosis: this.diagnosis,
    status: this.status,
    priority: this.priority,
    addedBy: this.addedBy.userName,
    addedByRole: this.addedBy.userRole
  };
};

// Static method to get pet's medical history
ownerPetMedicalRecordSchema.statics.getPetMedicalHistory = async function(ownerPetId, options = {}) {
  const {
    limit = 50,
    skip = 0,
    recordType,
    startDate,
    endDate,
    sortBy = 'recordDate',
    sortOrder = 'desc'
  } = options;

  const query = { ownerPetId };
  
  if (recordType) {
    query.recordType = recordType;
  }
  
  if (startDate || endDate) {
    query.recordDate = {};
    if (startDate) query.recordDate.$gte = new Date(startDate);
    if (endDate) query.recordDate.$lte = new Date(endDate);
  }

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  return this.find(query)
    .sort(sort)
    .limit(limit)
    .skip(skip);
};

// Static method to get owner's all pets medical records
ownerPetMedicalRecordSchema.statics.getOwnerAllMedicalRecords = async function(ownerId, options = {}) {
  const {
    limit = 50,
    skip = 0,
    sortBy = 'recordDate',
    sortOrder = 'desc'
  } = options;

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  return this.find({ ownerId })
    .sort(sort)
    .limit(limit)
    .skip(skip);
};

// Static method to get medical statistics for a pet
ownerPetMedicalRecordSchema.statics.getPetMedicalStats = async function(ownerPetId) {
  const stats = await this.aggregate([
    { $match: { ownerPetId: new mongoose.Types.ObjectId(ownerPetId) } },
    {
      $group: {
        _id: null,
        totalRecords: { $sum: 1 },
        recordTypes: { $addToSet: '$recordType' },
        lastVisit: { $max: '$recordDate' },
        firstVisit: { $min: '$recordDate' },
        totalCost: { $sum: '$cost.totalCost' },
        emergencyVisits: {
          $sum: { $cond: [{ $eq: ['$isEmergency', true] }, 1, 0] }
        },
        completedRecords: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] }
        }
      }
    }
  ]);

  return stats[0] || {
    totalRecords: 0,
    recordTypes: [],
    lastVisit: null,
    firstVisit: null,
    totalCost: 0,
    emergencyVisits: 0,
    completedRecords: 0
  };
};

const OwnerPetMedicalRecord = mongoose.models.OwnerPetMedicalRecord || 
  mongoose.model('OwnerPetMedicalRecord', ownerPetMedicalRecordSchema);

export default OwnerPetMedicalRecord;

