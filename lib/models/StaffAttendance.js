import mongoose from 'mongoose';
import { fromSriLankanTime, toSriLankanTime, formatSriLankanTime } from '../timezone-utils.js';

const staffAttendanceSchema = new mongoose.Schema({
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  staffName: {
    type: String,
    required: true,
    trim: true
  },
  staffEmail: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true,
    index: true
  },
  status: {
    type: String,
    required: true,
    enum: ['Present', 'Absent', 'Leave'],
    default: 'Absent'
  },
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },
  leaveType: {
    type: String,
    enum: ['Sick Leave', 'Personal Leave', 'Vacation', 'Emergency', 'Other'],
    default: null
  },
  leaveReason: {
    type: String,
    trim: true,
    maxlength: 500
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  markedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  markedByName: {
    type: String,
    required: true
  },
  createdAt: {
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

// Compound index for efficient queries
staffAttendanceSchema.index({ staffId: 1, date: 1 }, { unique: true });

// Pre-save middleware to update updatedAt
staffAttendanceSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Virtual fields for Sri Lankan time display
staffAttendanceSchema.virtual('checkInTimeSriLankan').get(function() {
  if (!this.checkInTime) return null;
  return toSriLankanTime(this.checkInTime);
});

staffAttendanceSchema.virtual('checkOutTimeSriLankan').get(function() {
  if (!this.checkOutTime) return null;
  return toSriLankanTime(this.checkOutTime);
});

staffAttendanceSchema.virtual('checkInTimeFormatted').get(function() {
  if (!this.checkInTime) return null;
  return formatSriLankanTime(this.checkInTime);
});

staffAttendanceSchema.virtual('checkOutTimeFormatted').get(function() {
  if (!this.checkOutTime) return null;
  return formatSriLankanTime(this.checkOutTime);
});

// Ensure virtual fields are included in JSON output
staffAttendanceSchema.set('toJSON', { virtuals: true });
staffAttendanceSchema.set('toObject', { virtuals: true });


// Static method to get attendance for a specific date range
staffAttendanceSchema.statics.getAttendanceByDateRange = async function(startDate, endDate, staffId = null) {
  const query = {
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  };
  
  if (staffId) {
    query.staffId = staffId;
  }
  
  return await this.find(query)
    .populate('staffId', 'name email role department')
    .populate('markedBy', 'name email')
    .sort({ date: -1, staffName: 1 });
};

// Static method to get monthly attendance summary
staffAttendanceSchema.statics.getMonthlySummary = async function(year, month, staffId = null) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);
  
  const query = {
    date: {
      $gte: startDate,
      $lte: endDate
    }
  };
  
  if (staffId) {
    query.staffId = staffId;
  }
  
  const attendance = await this.find(query);
  
  // Calculate summary statistics
  const summary = {
    totalDays: endDate.getDate(),
    presentDays: 0,
    absentDays: 0,
    leaveDays: 0,
    totalHours: 0,
    staffSummary: {}
  };
  
  attendance.forEach(record => {
    const staffId = record.staffId.toString();
    
    if (!summary.staffSummary[staffId]) {
      summary.staffSummary[staffId] = {
        staffName: record.staffName,
        staffEmail: record.staffEmail,
        presentDays: 0,
        absentDays: 0,
        leaveDays: 0,
        totalHours: 0
      };
    }
    
    summary.staffSummary[staffId][`${record.status.toLowerCase()}Days`]++;
    summary.staffSummary[staffId].totalHours += record.totalHours || 0;
    
    summary[`${record.status.toLowerCase()}Days`]++;
    summary.totalHours += record.totalHours || 0;
  });
  
  return summary;
};

export default mongoose.models.StaffAttendance || mongoose.model('StaffAttendance', staffAttendanceSchema);
