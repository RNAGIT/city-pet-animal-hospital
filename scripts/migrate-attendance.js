const mongoose = require('mongoose');
require('dotenv').config();

// Local database connection (where your data is)
const LOCAL_MONGODB_URI = process.env.LOCAL_MONGODB_URI || 'mongodb://localhost:27017/petcare-hub';

// Production database connection (Vercel)
const PROD_MONGODB_URI = process.env.MONGODB_URI;

async function migrateAttendanceData() {
  try {
    console.log('🔄 Starting attendance data migration...');

    // Connect to local database
    console.log('📡 Connecting to local database...');
    const localConnection = await mongoose.createConnection(LOCAL_MONGODB_URI);
    
    // Connect to production database
    console.log('📡 Connecting to production database...');
    const prodConnection = await mongoose.createConnection(PROD_MONGODB_URI);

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

    // Create models for both connections
    const LocalStaffAttendance = localConnection.model('StaffAttendance', StaffAttendanceSchema);
    const LocalUser = localConnection.model('User', UserSchema);
    
    const ProdStaffAttendance = prodConnection.model('StaffAttendance', StaffAttendanceSchema);
    const ProdUser = prodConnection.model('User', UserSchema);

    // Get all attendance records from local database
    console.log('📊 Fetching attendance records from local database...');
    const localAttendance = await LocalStaffAttendance.find({}).lean();
    console.log(`Found ${localAttendance.length} attendance records in local database`);

    if (localAttendance.length === 0) {
      console.log('❌ No attendance records found in local database');
      return;
    }

    // Get all users from local database
    console.log('👥 Fetching users from local database...');
    const localUsers = await LocalUser.find({}).lean();
    console.log(`Found ${localUsers.length} users in local database`);

    // Migrate users first
    console.log('👥 Migrating users to production database...');
    for (const user of localUsers) {
      const existingUser = await ProdUser.findOne({ email: user.email });
      if (!existingUser) {
        await ProdUser.create(user);
        console.log(`✅ Migrated user: ${user.name} (${user.email})`);
      } else {
        console.log(`⏭️  User already exists: ${user.name} (${user.email})`);
      }
    }

    // Migrate attendance records
    console.log('📅 Migrating attendance records to production database...');
    let migratedCount = 0;
    let skippedCount = 0;

    for (const record of localAttendance) {
      try {
        // Check if record already exists in production
        const existingRecord = await ProdStaffAttendance.findOne({
          staffId: record.staffId,
          date: record.date
        });

        if (existingRecord) {
          console.log(`⏭️  Attendance record already exists for ${record.staffName} on ${record.date}`);
          skippedCount++;
          continue;
        }

        // Create new record in production
        await ProdStaffAttendance.create(record);
        console.log(`✅ Migrated attendance record for ${record.staffName} on ${record.date}`);
        migratedCount++;
      } catch (error) {
        console.error(`❌ Error migrating record for ${record.staffName}:`, error.message);
      }
    }

    console.log('\n🎉 Migration completed!');
    console.log(`✅ Migrated: ${migratedCount} attendance records`);
    console.log(`⏭️  Skipped: ${skippedCount} existing records`);
    console.log(`📊 Total processed: ${localAttendance.length} records`);

  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    // Close connections
    await mongoose.disconnect();
    process.exit(0);
  }
}

// Run migration
migrateAttendanceData();
