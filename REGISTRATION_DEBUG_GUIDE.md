# Registration Form Debug Guide

## Issue: No Events Sent to Backend When Clicking Register

I've added comprehensive debugging to track exactly what's happening when you click the register button. Here's how to identify the issue:

## Step 1: Enable Browser Developer Tools

1. Open your browser (Chrome, Firefox, Safari, etc.)
2. Press **F12** or **Right-click → Inspect**
3. Go to the **Console** tab
4. Clear any existing logs

## Step 2: Test the Registration Form

1. Fill out the registration form with test data:
   - **Username**: `testuser123`
   - **Email**: `test@example.com`
   - **Password**: `TestPassword123` (must include uppercase, lowercase, and numbers)
   - **Confirm Password**: `TestPassword123`
   - **First Name**: `Test`
   - **Last Name**: `User`
   - **Account Type**: `Player`

2. Click the **"Create Account"** button

3. Watch the console for debug messages

## Step 3: Analyze the Debug Output

The console will show these debug messages in order:

### ✅ Expected Flow (Working Correctly)
```
🚀 Form submitted! {formData...}
📋 Form valid: true
📋 Validation errors: {}
✅ Form validation passed, calling register...
🔐 AuthContext register called with: {userData...}
📡 authService.register called with: {userData...}
📡 Making API call to /users/register/
📡 API Response: {response...}
📡 Register result: {success: true...}
✅ Registration successful!
```

### ❌ Common Issues and Solutions

#### Issue 1: Form Not Being Submitted
**Console Output**: Nothing appears when clicking the button
**Possible Causes**:
- JavaScript error preventing form submission
- Button disabled due to validation failure
- Form element not properly connected

**Solution**: Check for JavaScript errors in the console and verify form validation

#### Issue 2: Validation Failing
**Console Output**:
```
🚀 Form submitted! {formData...}
📋 Form valid: false
📋 Validation errors: {password: "Password must be at least 8 characters long..."}
❌ Form validation failed
```
**Possible Causes**:
- Password doesn't meet requirements (needs uppercase, lowercase, numbers)
- Required fields are empty
- Email format invalid

**Solution**: Use a password like `TestPassword123` and ensure all required fields are filled

#### Issue 3: API Call Not Being Made
**Console Output**:
```
🚀 Form submitted! {formData...}
📋 Form valid: true
✅ Form validation passed, calling register...
[No further messages]
```
**Possible Causes**:
- JavaScript error in AuthContext or authService
- Network connectivity issues
- Backend server not running

**Solution**: Check for JavaScript errors and verify backend is running

#### Issue 4: Backend Not Responding
**Console Output**:
```
🚀 Form submitted! {formData...}
📋 Form valid: true
✅ Form validation passed, calling register...
🔐 AuthContext register called with: {userData...}
📡 authService.register called with: {userData...}
📡 Making API call to /users/register/
[No response - timeout or error]
```
**Possible Causes**:
- Backend server not running
- CORS issues
- Network connectivity problems

**Solution**: Verify backend is running on `http://localhost:8000`

## Step 4: Common Password Requirements

The form now requires passwords to have:
- ✅ At least 8 characters long
- ✅ At least one uppercase letter (A-Z)
- ✅ At least one lowercase letter (a-z)
- ✅ At least one number (0-9)

**Valid Examples**:
- `TestPassword123`
- `MyPassword1`
- `SecurePass99`

**Invalid Examples**:
- `password123` (no uppercase)
- `PASSWORD123` (no lowercase)
- `TestPass` (no numbers)
- `Pass1` (too short)

## Step 5: Network Troubleshooting

If the API call is made but fails:

1. **Check Backend Status**: Verify Django server is running on port 8000
2. **Check CORS**: Ensure frontend can communicate with backend
3. **Check Rate Limiting**: If you see "Rate limit exceeded" messages, wait before trying again
4. **Check Database**: Ensure user doesn't already exist

## Quick Test Commands

You can also test the backend directly:

```bash
# Test if backend is running
curl http://localhost:8000/api/users/register/

# Test registration with curl
curl -X POST http://localhost:8000/api/users/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com", 
    "password": "TestPassword123",
    "password_confirm": "TestPassword123",
    "first_name": "Test",
    "last_name": "User",
    "user_type": "player"
  }'
```

## Debug Information to Report

If you find an issue, please report:

1. **Console Output**: Copy the exact console messages
2. **Browser**: Which browser you're using
3. **Form Data**: What values you entered
4. **Error Messages**: Any red error messages in the console or UI

This debugging information will help identify exactly where the registration flow is breaking and provide the fastest path to a solution.