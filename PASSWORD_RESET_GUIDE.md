# Password Reset Functionality

This document describes the password reset system implemented in the PetCare Hub application.

## Overview

The password reset functionality allows users to reset their password directly without receiving email links. Users enter their email, verify it exists in the database, and then set a new password immediately.

## Features

### 1. Two-Step Process
- **Step 1**: User enters email address for verification
- **Step 2**: User sets new password with confirmation

### 2. Email Verification
- Checks if email exists in database
- Provides immediate feedback
- No email sending required

### 3. Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

### 4. Security Features
- Password strength validation
- Password confirmation
- Secure password hashing (bcrypt)
- Real-time password requirements display

## User Flow

1. **Access Forgot Password**
   - User clicks "Forgot password?" on login page
   - Redirected to `/forgot-password`

2. **Email Verification**
   - User enters email address
   - System verifies email exists in database
   - If valid, proceeds to password reset step

3. **Password Reset**
   - User enters new password
   - User confirms new password
   - System validates password strength
   - Password is updated in database

4. **Completion**
   - Success message displayed
   - Automatic redirect to login page
   - User can login with new password

## API Endpoints

### POST `/api/auth/reset-password`

**Request Body:**
```json
{
  "email": "user@example.com",
  "action": "check" | "reset",
  "password": "NewPassword123!" // Required for reset action
}
```

**Response Examples:**

**Email Check (action: "check"):**
```json
{
  "message": "Email verified",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "User Name"
  }
}
```

**Password Reset (action: "reset"):**
```json
{
  "message": "Password reset successfully. You can now login with your new password."
}
```

**Error Response:**
```json
{
  "error": "No account found with this email address"
}
```

## Password Validation Rules

The system enforces the following password requirements:

1. **Length**: Minimum 8 characters
2. **Uppercase**: At least one uppercase letter (A-Z)
3. **Lowercase**: At least one lowercase letter (a-z)
4. **Numbers**: At least one digit (0-9)
5. **Special Characters**: At least one special character (!@#$%^&*(),.?":{}|<>)

## Security Considerations

1. **No Email Links**: Eliminates email-based security risks
2. **Immediate Verification**: Email existence verified instantly
3. **Strong Password Requirements**: Enforces secure password creation
4. **Secure Hashing**: Passwords hashed with bcrypt (12 rounds)
5. **Input Validation**: Server-side validation of all inputs
6. **Error Handling**: Secure error messages without information leakage

## Testing

### Manual Testing
1. Navigate to `/forgot-password`
2. Enter a valid email address
3. Verify email step completes successfully
4. Enter a new password meeting all requirements
5. Confirm password matches
6. Verify password reset completes
7. Test login with new password

### Automated Testing
Run the test script to verify functionality:

```bash
node scripts/test-password-reset.js
```

## Error Handling

### Common Error Scenarios

1. **Invalid Email**
   - Error: "No account found with this email address"
   - Action: User should check email spelling

2. **Weak Password**
   - Error: "Password must be at least 8 characters long and contain uppercase, lowercase, number, and special character"
   - Action: User should follow password requirements

3. **Password Mismatch**
   - Error: "Passwords do not match"
   - Action: User should ensure both passwords are identical

4. **Server Error**
   - Error: "Failed to process request. Please try again."
   - Action: User should retry the operation

## Implementation Details

### Frontend Components
- `app/forgot-password/page.js` - Main password reset page
- Real-time password validation
- Step-by-step form progression
- Responsive design

### Backend API
- `app/api/auth/reset-password/route.js` - Password reset API
- Database integration with MongoDB
- Password hashing with bcrypt
- Input validation and sanitization

### Database Updates
- Password field updated with new hashed password
- `updatedAt` timestamp updated
- User record remains unchanged except for password

## Usage Examples

### Creating a Test User
```javascript
// Use the super admin creation script
node scripts/create-super-admin.js

// Or create a regular test user
node scripts/test-password-reset.js
```

### Testing Password Reset
1. Login with test credentials
2. Go to forgot password page
3. Enter test email
4. Set new password
5. Verify login works with new password

## Troubleshooting

### Common Issues

1. **Email Not Found**
   - Verify email exists in database
   - Check email spelling
   - Ensure user account is active

2. **Password Reset Fails**
   - Check password meets all requirements
   - Verify passwords match
   - Check server logs for errors

3. **Database Connection Issues**
   - Verify MongoDB connection
   - Check environment variables
   - Ensure database is accessible

### Debug Steps

1. Check browser console for errors
2. Verify API responses in Network tab
3. Check server logs for detailed errors
4. Verify database connection and user records
5. Test with known valid email addresses 