const mongoose = require('mongoose');
require('dotenv').config();

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/petcare-hub';

async function exportAttendanceData() {
  try {
    console.log('🔄 Starting attendance data export...');

    // Connect to database
    console.log('📡 Connecting to database...');
    await mongoose.connect(MONGODB_URI);

    // Define schemas
    const StaffAttendanceSchema = new mongoose.Schema({
      staffId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true,
      },
      staffName: {
        type: String,
        required: true,
      },
      staffEmail: {
        type: String,
        required: true,
      },
      date: {
        type: Date,
        required: true,
        index: true,
      },
      status: {
        type: String,
        enum: ['Present', 'Absent', 'Leave'],
        required: true,
      },
      checkInTime: {
        type: Date,
        default: null,
      },
      checkOutTime: {
        type: Date,
        default: null,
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
    });

    const UserSchema = new mongoose.Schema({
      name: String,
      email: String,
      role: String,
      department: String
    });

    // Create models
    const StaffAttendance = mongoose.model('StaffAttendance', StaffAttendanceSchema);
    const User = mongoose.model('User', UserSchema);

    // Get all attendance records
    console.log('📊 Fetching attendance records...');
    const attendanceRecords = await StaffAttendance.find({}).lean();
    console.log(`Found ${attendanceRecords.length} attendance records`);

    // Get all users
    console.log('👥 Fetching users...');
    const users = await User.find({}).lean();
    console.log(`Found ${users.length} users`);

    // Create export data
    const exportData = {
      timestamp: new Date().toISOString(),
      database: MONGODB_URI,
      attendanceRecords: attendanceRecords,
      users: users,
      summary: {
        totalAttendanceRecords: attendanceRecords.length,
        totalUsers: users.length,
        staffUsers: users.filter(u => ['admin', 'superAdmin'].includes(u.role)).length
      }
    };

    // Write to file
    const fs = require('fs');
    const path = require('path');
    const exportPath = path.join(__dirname, 'attendance-export.json');
    
    fs.writeFileSync(exportPath, JSON.stringify(exportData, null, 2));
    
    console.log('\n🎉 Export completed!');
    console.log(`📁 Data exported to: ${exportPath}`);
    console.log(`📊 Summary:`);
    console.log(`   - Attendance Records: ${exportData.summary.totalAttendanceRecords}`);
    console.log(`   - Total Users: ${exportData.summary.totalUsers}`);
    console.log(`   - Staff Users: ${exportData.summary.staffUsers}`);

  } catch (error) {
    console.error('❌ Export failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run export
exportAttendanceData();
