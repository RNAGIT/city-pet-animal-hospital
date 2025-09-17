# Fixing NextAuth Authentication Issues in Vercel

## Problem
Your application shows authentication issues in production (Vercel) where admin users are properly authenticated but still can't access admin routes. The logs show:
- Session exists with `role: 'superAdmin'` ✅
- But middleware shows `Admin route authorization: false` ❌

## Root Causes Identified

1. **Missing NEXTAUTH_URL in production**
2. **Potential token/session synchronization issues**  
3. **Duplicate authorization logic in middleware**

## Required Fixes in Vercel Dashboard

### 1. Set Environment Variables in Vercel
Go to your Vercel project settings → Environment Variables and add/update:

```
NEXTAUTH_URL=https://citypet.vercel.app
NEXTAUTH_SECRET=nn1PLiwIFDDghYbtesWUalJSIPfMSn9pDuk2ni1mAEA=
NEXTAUTH_JWT_SECRET=nn1PLiwIFDDghYbtesWUalJSIPfMSn9pDuk2ni1mAEA=
MONGODB_URI=mongodb+srv://citypet:citypet3469@cluster0.nopaest.mongodb.net/petcare?retryWrites=true&w=majority&appName=Cluster0
CLOUDINARY_CLOUD_NAME=drikiz7rv
CLOUDINARY_API_KEY=119376133798486
CLOUDINARY_API_SECRET=y4lkr9PqROq_OhoOrNavoPk5mF8
```

**CRITICAL:** Make sure `NEXTAUTH_URL` is set to `https://citypet.vercel.app` (your actual Vercel domain).

### 2. Redeploy After Setting Environment Variables
After adding the environment variables:
1. Go to Deployments tab in Vercel
2. Click "Redeploy" on your latest deployment
3. Or push a new commit to trigger a fresh deployment

## Code Changes Applied

### 1. Fixed Middleware (middleware.js)
- Removed duplicate authorization logic
- Enhanced debugging to identify token structure issues
- Simplified the authorization flow

### 2. Enhanced JWT Callback (NextAuth config)
- Added token persistence logic
- Added fallback to refresh role from database if lost
- Enhanced debugging to track token state

### 3. Enhanced Session Callback
- Added more comprehensive logging
- Better error handling for missing tokens

## Testing the Fix

### 1. Check Debug Auth Page
Visit `https://citypet.vercel.app/debug-auth` to see:
- Current session state
- Token structure
- User role information

### 2. Monitor Logs
In Vercel dashboard → Functions → View logs, look for:
```
JWT - Final token before return: { role: 'superAdmin', email: '...', ... }
Admin route authorization check: { hasValidToken: true, hasAdminRole: true, isAuthorized: true }
```

### 3. Test Admin Access
Try accessing `https://citypet.vercel.app/admin/dashboard` after login.

## Expected Log Flow (Fixed)
```
1. JWT Callback: Setting token data from user: { role: 'superAdmin', ... }
2. Session Callback: Updated session user: { role: 'superAdmin', ... }
3. Authorization callback: { hasValidToken: true, hasAdminRole: true, isAuthorized: true }
4. Admin access granted
```

## If Issues Persist

1. **Clear browser cookies** for citypet.vercel.app
2. **Sign out and sign back in** to refresh tokens
3. **Check Vercel function logs** for any database connection issues
4. **Verify MongoDB connection** from Vercel environment

## Common NextAuth Production Issues

1. **NEXTAUTH_URL mismatch** - Most common cause
2. **Missing NEXTAUTH_SECRET** - Causes token validation failures
3. **Cookie secure settings** - Handled automatically by our config
4. **Database connection issues** - Check MongoDB Atlas IP whitelist

The fixes applied should resolve the authorization loop you're experiencing in production.
