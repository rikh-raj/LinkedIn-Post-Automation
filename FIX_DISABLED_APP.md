# Fix "Application is Disabled" Error

If you're seeing the error `DISABLED_APPLICATION` or "Application is disabled", your LinkedIn app has been disabled or suspended.

## Quick Fix Steps

### Step 1: Check Your App Status

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps)
2. Select your app
3. Check the app status:
   - **Active** ✅ - App is working
   - **Disabled** ❌ - App needs to be re-enabled
   - **Pending Review** ⏳ - App is waiting for approval

### Step 2: Re-enable Your App

If your app is disabled:

1. **Check for Notifications:**
   - Look for any messages or notifications from LinkedIn
   - Check your email for LinkedIn Developer notifications
   - Common reasons for disabling:
     - Missing required information
     - Terms of service violation
     - Incomplete app verification
     - Security concerns

2. **Re-enable the App:**
   - Go to your app settings
   - Look for "Enable" or "Activate" button
   - Follow any prompts to complete verification

3. **Complete Required Steps:**
   - Fill in all required app information
   - Add a privacy policy URL (if required)
   - Complete app verification process
   - Accept LinkedIn's terms of service

### Step 3: Request Marketing Developer Platform Access

Your app needs access to the Marketing Developer Platform to post:

1. Go to your app's **Products** tab
2. Find **"Marketing Developer Platform"**
3. Click **"Request Access"**
4. Fill out the form (usually instant approval for basic access)
5. Wait for approval (usually instant or within 24 hours)

### Step 4: Verify App Settings

1. **Auth Tab:**
   - Ensure redirect URLs are set correctly
   - Check that OAuth scopes are configured

2. **Products Tab:**
   - Marketing Developer Platform should be approved
   - Status should show as "Active"

3. **Settings Tab:**
   - App should be in "Live" status
   - All required fields should be filled

## Alternative: Create a New App

If you can't re-enable your current app:

### Step 1: Create New App

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps)
2. Click **"Create app"**
3. Fill in required information:
   - App name
   - Company page (link to your LinkedIn company page)
   - Privacy policy URL (you can use a placeholder for testing)
   - App logo
4. Accept terms and create

### Step 2: Request Marketing Developer Platform

1. Go to **Products** tab
2. Request access to **Marketing Developer Platform**
3. Wait for approval

### Step 3: Configure OAuth

1. Go to **Auth** tab
2. Add redirect URL: `http://localhost:3000/api/linkedin/callback` (or your production URL)
3. Note your **Client ID** and **Client Secret**

### Step 4: Update Your .env

```env
LINKEDIN_CLIENT_ID="new_client_id"
LINKEDIN_CLIENT_SECRET="new_client_secret"
LINKEDIN_REDIRECT_URI="http://localhost:3000/api/linkedin/callback"
```

### Step 5: Restart Server

```bash
npm run start:all
```

## Common Reasons Apps Get Disabled

1. **Incomplete Information:**
   - Missing privacy policy URL
   - Incomplete app description
   - Missing app logo

2. **Terms Violations:**
   - Using app for unauthorized purposes
   - Violating LinkedIn's API terms
   - Spam or abusive behavior

3. **Security Issues:**
   - Exposed credentials
   - Suspicious activity
   - Unauthorized access

4. **Missing Permissions:**
   - App not verified
   - Missing required product access
   - Incomplete OAuth setup

## Using Manual Tokens (Workaround)

If you can't fix the app immediately, you can use manual tokens:

1. **Get a token from another source:**
   - Use LinkedIn's token generator (if available)
   - Generate token via OAuth flow manually
   - Use a different app that's active

2. **Add to .env:**
   ```env
   LINKEDIN_ACCESS_TOKEN="your_token_here"
   LINKEDIN_PERSON_URN="urn:li:person:YOUR_ID"
   ```

3. **Restart server:**
   ```bash
   npm run start:all
   ```

## Verify Fix

After fixing, test your connection:

```bash
curl http://localhost:3001/api/linkedin/status
```

Or visit: `http://localhost:3001/api/linkedin/status`

You should see:
```json
{
  "connected": true,
  "personUrn": "urn:li:person:YOUR_ID"
}
```

## Still Having Issues?

1. **Check LinkedIn Developer Support:**
   - Visit LinkedIn Developer Forums
   - Contact LinkedIn Developer Support
   - Check LinkedIn's status page

2. **Review LinkedIn API Documentation:**
   - [LinkedIn API Docs](https://learn.microsoft.com/en-us/linkedin/)
   - [Marketing Developer Platform](https://learn.microsoft.com/en-us/linkedin/marketing/)

3. **Common Solutions:**
   - Wait 24 hours and try again (sometimes temporary)
   - Create a new app with complete information
   - Use manual tokens as a temporary workaround

