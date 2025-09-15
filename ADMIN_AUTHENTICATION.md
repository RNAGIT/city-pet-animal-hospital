# Admin Authentication System

This document describes the authentication and authorization system for the PetCare Hub admin panel.

## Overview

The admin panel is protected by a comprehensive authentication system that ensures only super admin users can access administrative functions.

## Features

### 1. Role-Based Access Control
- **superAdmin**: Full access to all admin functions, can manage other super admins and admins
- **admin**: Limited admin access, can manage regular users but cannot modify other admins or super admins
- **user**: Regular user access only

### 2. Protected Routes
All admin routes (`/admin/*`) are protected and require:
- Valid authentication session
- Admin or super admin role

### 3. Automatic Redirects
- Unauthenticated users → `/login`
- Non-admin users trying to access admin routes → `/` (home)
- **Admins and super admins logging in → `/admin/dashboard`**
- Regular users logging in → `/` (home)

### 4. Role-Based Permissions
- **Super Admins can:**
  - Access all admin functions
  - Create, edit, and delete any user account
  - Promote users to admin or super admin
  - Manage other super admins and admins
  
- **Regular Admins can:**
  - Access most admin functions
  - Create, edit, and delete regular user accounts
  - Promote regular users to admin (but not super admin)
  - **Cannot** modify other admin or super admin accounts
  - **Cannot** create super admin accounts

## Components

### 1. Middleware (`middleware.js`)
- Protects all admin routes
- Checks authentication and role
- Handles redirects

### 2. AdminProtected Component (`components/AdminProtected.js`)
- Higher-order component for admin pages
- Provides loading states
- Handles client-side protection

### 3. Session Management
- Uses NextAuth.js for session management
- JWT-based authentication
- 30-day session duration

## Usage

### Creating a Super Admin
Run the script to create a super admin user:

```bash
node scripts/create-super-admin.js
```

Default credentials:
- Email: `admin@petcare.com`
- Password: `admin123`

### Protecting Admin Pages
Wrap admin page components with the AdminProtected component:

```jsx
import AdminProtected from "@/components/AdminProtected";

export default function AdminPage() {
  return (
    <SessionProvider>
      <AdminProtected>
        <AdminPageContent />
      </AdminProtected>
    </SessionProvider>
  );
}
```

### API Protection
Admin API routes can check authentication using:

```javascript
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]/route";

const session = await getServerSession(authOptions);
if (!session || (session.user.role !== "superAdmin" && session.user.role !== "admin")) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
}

// For operations requiring super admin privileges only:
if (session.user.role !== "superAdmin") {
  return NextResponse.json({ error: "Super admin access required" }, { status: 403 });
}
```

## Security Features

1. **Server-side Protection**: Middleware validates all admin routes
2. **Client-side Protection**: AdminProtected component provides additional security
3. **Session Validation**: All requests validate session and role
4. **Automatic Logout**: Sessions expire after 30 days
5. **Secure Redirects**: Proper redirect handling prevents unauthorized access

## Admin Routes

The following routes are protected and require super admin access:
- `/admin/dashboard` - Main admin dashboard
- `/admin/users` - User management
- `/admin/pets` - Pet management
- `/admin/appointments` - Appointment management
- `/admin/records` - Records management

## Testing

1. Create a super admin user using the script
2. Login with super admin credentials
3. Verify access to admin dashboard
4. Test logout functionality
5. Verify non-admin users cannot access admin routes

## Troubleshooting

### Common Issues

1. **"Not authenticated" error**
   - Check if user is logged in
   - Verify session is valid

2. **"Not authorized" error**
   - Check if user has superAdmin role
   - Verify role in database

3. **Redirect loops**
   - Check middleware configuration
   - Verify redirect URLs

### Debug Steps

1. Check browser console for errors
2. Verify session data in browser dev tools
3. Check server logs for authentication errors
4. Verify database user role 