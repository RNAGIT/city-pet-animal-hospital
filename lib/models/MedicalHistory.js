import mongoose from 'mongoose';

const medicalHistorySchema = new mongoose.Schema({
  petId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Pet',
    required: true,
    index: true
  },
  petName: {
    type: String,
    required: true
  },
  recordType: {
    type: String,
    required: true,
    enum: [
      'vaccination',
      'checkup',
      'treatment',
      'surgery',
      'medication',
      'diagnosis',
      'emergency',
      'grooming',
      'dental',
      'other'
    ]
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  veterinarian: {
    type: String,
    required: true,
    trim: true
  },
  clinic: {
    type: String,
    trim: true,
    default: 'City Pet Animal Hospital'
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  nextAppointment: {
    type: Date
  },
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String,
    notes: String
  }],
  vaccinations: [{
    name: String,
    date: Date,
    nextDue: Date,
    batchNumber: String,
    manufacturer: String
  }],
  vitalSigns: {
    temperature: String,
    heartRate: String,
    weight: String,
    bloodPressure: String,
    notes: String
  },
  diagnosis: {
    primary: String,
    secondary: [String],
    icd10: String,
    notes: String
  },
  treatment: {
    procedure: String,
    medications: [String],
    followUp: String,
    restrictions: String,
    notes: String
  },
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'document', 'xray', 'lab_report']
    },
    url: String,
    filename: String,
    description: String
  }],
  cost: {
    amount: Number,
    currency: {
      type: String,
      default: 'LKR'
    },
    breakdown: [{
      item: String,
      amount: Number
    }]
  },
  status: {
    type: String,
    enum: ['completed', 'ongoing', 'scheduled', 'cancelled'],
    default: 'completed'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  notes: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  createdByName: {
    type: String,
    required: true
  },
  createdByEmail: {
    type: String,
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId
  },
  updatedByName: {
    type: String
  },
  updatedByEmail: {
    type: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
medicalHistorySchema.index({ petId: 1, date: -1 });
medicalHistorySchema.index({ recordType: 1, date: -1 });
medicalHistorySchema.index({ veterinarian: 1, date: -1 });
medicalHistorySchema.index({ status: 1, date: -1 });

// Virtual for formatted date
medicalHistorySchema.virtual('formattedDate').get(function() {
  return this.date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for age at time of record
medicalHistorySchema.virtual('petAgeAtRecord').get(function() {
  // This would need to be calculated based on pet's birth date
  // For now, we'll return a placeholder
  return 'N/A';
});

// Method to get summary
medicalHistorySchema.methods.getSummary = function() {
  return {
    id: this._id,
    petName: this.petName,
    recordType: this.recordType,
    title: this.title,
    date: this.date,
    veterinarian: this.veterinarian,
    status: this.status,
    priority: this.priority
  };
};

// Static method to get pet's medical history
medicalHistorySchema.statics.getPetHistory = async function(petId, options = {}) {
  const {
    limit = 50,
    skip = 0,
    recordType,
    startDate,
    endDate,
    sortBy = 'date',
    sortOrder = 'desc'
  } = options;

  const query = { petId };
  
  if (recordType) {
    query.recordType = recordType;
  }
  
  if (startDate || endDate) {
    query.date = {};
    if (startDate) query.date.$gte = new Date(startDate);
    if (endDate) query.date.$lte = new Date(endDate);
  }

  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

  return this.find(query)
    .sort(sort)
    .limit(limit)
    .skip(skip);
};

// Static method to get medical statistics
medicalHistorySchema.statics.getPetMedicalStats = async function(petId) {
  const stats = await this.aggregate([
    { $match: { petId: new mongoose.Types.ObjectId(petId) } },
    {
      $group: {
        _id: null,
        totalRecords: { $sum: 1 },
        recordTypes: { $addToSet: '$recordType' },
        lastVisit: { $max: '$date' },
        firstVisit: { $min: '$date' },
        totalCost: { $sum: '$cost.amount' },
        vaccinations: {
          $sum: {
            $cond: [{ $eq: ['$recordType', 'vaccination'] }, 1, 0]
          }
        },
        treatments: {
          $sum: {
            $cond: [{ $eq: ['$recordType', 'treatment'] }, 1, 0]
          }
        },
        emergencies: {
          $sum: {
            $cond: [{ $eq: ['$recordType', 'emergency'] }, 1, 0]
          }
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
    vaccinations: 0,
    treatments: 0,
    emergencies: 0
  };
};

const MedicalHistory = mongoose.models.MedicalHistory || mongoose.model('MedicalHistory', medicalHistorySchema);

export default MedicalHistory;
