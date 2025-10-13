# Attendance Data Migration Guide

## Problem
Attendance records added on localhost are not showing up in Vercel deployment because they're stored in different databases.

## Solution
This guide provides multiple methods to migrate attendance data from localhost to Vercel.

## Method 1: Export/Import Scripts (Recommended)

### Step 1: Export Data from Localhost
Run this command on your local machine:
```bash
node scripts/export-attendance.js
```
This will create an `attendance-export.json` file in the scripts directory.

### Step 2: Import Data to Vercel
1. Copy the `attendance-export.json` file to your Vercel deployment
2. Run the import script:
```bash
node scripts/import-attendance.js
```

## Method 2: Manual Data Entry
Use the "Add Record" button in the attendance management interface to manually add records.

## Method 3: Database Direct Access
If you have direct access to both databases, you can use MongoDB tools to export/import data.

## Method 4: Using the Data Sync Feature
1. Go to the Attendance Management page
2. Click the "Data Sync" button
3. Check the current database status
4. Follow the instructions in the modal

## Files Created
- `scripts/export-attendance.js` - Exports data from local database
- `scripts/import-attendance.js` - Imports data to production database
- `app/api/admin/sync-attendance/route.js` - API endpoint for data sync
- `ATTENDANCE_DATA_MIGRATION.md` - This guide

## Environment Variables
Make sure your `.env.local` and Vercel environment variables are properly configured:

```env
MONGODB_URI=your_mongodb_connection_string
```

## Troubleshooting
1. **No data showing**: Check if the database connection is correct
2. **Import errors**: Ensure the export file is valid JSON
3. **Permission errors**: Make sure you have admin/superAdmin role
4. **Connection issues**: Verify your MongoDB URI is correct

## Notes
- The export/import scripts preserve all data including timestamps
- Duplicate records are automatically skipped during import
- Users are imported first, then attendance records
- The system maintains data integrity during migration
