# Database Migration Guide

## 🚀 **Step-by-Step Migration Process**

### **Step 1: Create Environment File**

Create a `.env.local` file in your project root with these contents:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://vpiruxwdklzzdrpdjvwj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwaXJ1eHdka2x6emRycGRqdndqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU5NTQ4MjcsImV4cCI6MjA3MTUzMDgyN30.rrP_FNmcUj54bj-03-gqT2BvDR18BgH9oz0P7iXM30Q

# Site URL (for email redirects)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### **Step 2: Set Up New Database Schema**

1. **Go to your new Supabase project dashboard**

   - Visit: https://supabase.com/dashboard/project/vpiruxwdklzzdrpdjvwj
   - Navigate to **SQL Editor**

2. **Run the complete setup script**

   - Copy the contents of `scripts/setup-new-database.sql`
   - Paste it into the SQL Editor
   - Click **Run** to execute the script

3. **Verify the setup**
   - Copy the contents of `scripts/verify-database-setup.sql`
   - Paste it into the SQL Editor
   - Click **Run** to verify everything is set up correctly

### **Step 3: Configure Email Settings**

1. **Go to Authentication > Email Templates**

   - In your Supabase dashboard, navigate to **Authentication**
   - Click on **Email Templates**

2. **Configure email templates**

   - **Confirm signup**: Customize the confirmation email template
   - **Invite user**: Set up invitation emails if needed
   - **Magic Link**: Configure magic link emails if using

3. **Test email configuration**
   - Go to `http://localhost:3000/test-email`
   - Enter your email address
   - Click "Test Email Configuration"
   - Check if you receive the test email

### **Step 4: Configure Authentication Settings**

1. **Go to Authentication > Settings**

   - In your Supabase dashboard, navigate to **Authentication > Settings**

2. **Update Site URL**

   - Set **Site URL** to: `http://localhost:3000`
   - Set **Redirect URLs** to: `http://localhost:3000/auth/callback`

3. **Enable Email Confirmations**
   - Make sure **Enable email confirmations** is checked
   - Set **Secure email change** if needed

### **Step 5: Test the Application**

1. **Restart your development server**

   ```bash
   npm run dev
   # or
   pnpm dev
   ```

2. **Test the auth flow**

   - Go to `http://localhost:3000`
   - Try signing up with a new email
   - Check if confirmation email is received
   - Confirm email and test sign-in

3. **Test email confirmation**
   - Use the debug tool at `http://localhost:3000/test-email`
   - Verify emails are being sent correctly

## 🔧 **Troubleshooting**

### **Email Not Working**

1. **Check Supabase Email Settings**

   - Go to Authentication > Email Templates
   - Verify templates are configured
   - Check if SMTP settings are correct

2. **Check Environment Variables**

   - Verify `.env.local` file exists
   - Check that variables are loaded correctly
   - Restart your development server

3. **Test Email Configuration**
   - Use the debug tool at `/test-email`
   - Check browser console for errors
   - Verify Supabase project settings

### **Database Connection Issues**

1. **Check Environment Variables**

   - Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
   - Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct

2. **Check Database Schema**
   - Run the verification script
   - Ensure all tables and triggers exist
   - Check RLS policies are set up

### **Auth Flow Issues**

1. **Check Callback URL**

   - Verify `/auth/callback` route is working
   - Check browser console for errors
   - Ensure redirect URLs are configured correctly

2. **Check Database Triggers**
   - Verify `handle_new_user` function exists
   - Check if profiles are being created
   - Look for trigger errors in logs

## 📋 **Verification Checklist**

- [ ] `.env.local` file created with correct credentials
- [ ] Database schema setup completed
- [ ] Email templates configured
- [ ] Authentication settings updated
- [ ] Email confirmation working
- [ ] User signup flow working
- [ ] User signin flow working
- [ ] Profile creation working
- [ ] Database triggers working

## 🎯 **Expected Results**

After completing the migration:

1. **Email confirmation should work** - Users receive confirmation emails
2. **Auth flow should work** - Signup → Email confirmation → Signin
3. **Profiles should be created** - Automatically when users confirm email
4. **No redirect issues** - Users see confirmation banner instead of redirects
5. **Database should be empty** - Fresh start with new email limits

## 🆘 **Getting Help**

If you encounter issues:

1. **Check the debug tools**:

   - `/test-email` - Test email configuration
   - Browser console - Check for errors
   - Network tab - Check API calls

2. **Verify database setup**:

   - Run `scripts/verify-database-setup.sql`
   - Check all tables and triggers exist

3. **Check Supabase logs**:

   - Go to your Supabase dashboard
   - Check Logs section for errors

4. **Common issues**:
   - Email not sending: Check email templates and SMTP settings
   - Auth not working: Check environment variables and callback URLs
   - Database errors: Run verification script and check schema
