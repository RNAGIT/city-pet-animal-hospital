const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Database connection
const MONGODB_URI = process.env.MONGODB_URI;

async function importAttendanceData() {
  try {
    console.log('🔄 Starting attendance data import...');

    // Check if export file exists
    const exportPath = path.join(__dirname, 'attendance-export.json');
    if (!fs.existsSync(exportPath)) {
      console.log('❌ Export file not found. Please run export-attendance.js first.');
      return;
    }

    // Read export data
    console.log('📁 Reading export file...');
    const exportData = JSON.parse(fs.readFileSync(exportPath, 'utf8'));
    console.log(`Found data from: ${exportData.timestamp}`);
    console.log(`Source database: ${exportData.database}`);

    // Connect to target database
    console.log('📡 Connecting to target database...');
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

    // Import users first
    console.log('👥 Importing users...');
    let importedUsers = 0;
    let skippedUsers = 0;

    for (const user of exportData.users) {
      try {
        const existingUser = await User.findOne({ email: user.email });
        if (!existingUser) {
          await User.create(user);
          console.log(`✅ Imported user: ${user.name} (${user.email})`);
          importedUsers++;
        } else {
          console.log(`⏭️  User already exists: ${user.name} (${user.email})`);
          skippedUsers++;
        }
      } catch (error) {
        console.error(`❌ Error importing user ${user.name}:`, error.message);
      }
    }

    // Import attendance records
    console.log('📅 Importing attendance records...');
    let importedRecords = 0;
    let skippedRecords = 0;

    for (const record of exportData.attendanceRecords) {
      try {
        // Check if record already exists
        const existingRecord = await StaffAttendance.findOne({
          staffId: record.staffId,
          date: record.date
        });

        if (existingRecord) {
          console.log(`⏭️  Attendance record already exists for ${record.staffName} on ${record.date}`);
          skippedRecords++;
          continue;
        }

        // Create new record
        await StaffAttendance.create(record);
        console.log(`✅ Imported attendance record for ${record.staffName} on ${record.date}`);
        importedRecords++;
      } catch (error) {
        console.error(`❌ Error importing record for ${record.staffName}:`, error.message);
      }
    }

    console.log('\n🎉 Import completed!');
    console.log(`✅ Imported: ${importedUsers} users, ${importedRecords} attendance records`);
    console.log(`⏭️  Skipped: ${skippedUsers} users, ${skippedRecords} attendance records`);

  } catch (error) {
    console.error('❌ Import failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run import
importAttendanceData();
