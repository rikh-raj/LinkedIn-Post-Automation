# LinkedIn OAuth Setup Guide

## OAuth Redirect URL

The backend URL for LinkedIn OAuth redirection is:

### Development
```
http://localhost:3000/api/linkedin/callback
```

### Production
```
https://yourdomain.com/api/linkedin/callback
```

## Setup Steps

### 1. Configure LinkedIn App

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Select your app (or create a new one)
3. Go to **Auth** tab
4. Under **Redirect URLs**, add:
   - For development: `http://localhost:3000/api/linkedin/callback`
   - For production: `https://yourdomain.com/api/linkedin/callback`
5. Click **Update**

### 2. Get OAuth Credentials

1. In your LinkedIn app, go to **Auth** tab
2. Copy your **Client ID** and **Client Secret**
3. Add them to your `.env` file:
   ```env
   LINKEDIN_CLIENT_ID="your_client_id"
   LINKEDIN_CLIENT_SECRET="your_client_secret"
   LINKEDIN_REDIRECT_URI="http://localhost:3000/api/linkedin/callback"
   ```

### 3. Request Permissions

1. Go to **Products** tab in LinkedIn Developers
2. Request access to **Marketing Developer Platform**
3. Wait for approval (usually instant for basic permissions)

### 4. Connect LinkedIn Account

**Option A: Via Dashboard**
- Login to the admin dashboard
- Click "Connect LinkedIn" button (if implemented in UI)

**Option B: Direct URL**
- Visit: `http://localhost:3000/api/linkedin/auth`
- You'll be redirected to LinkedIn for authorization
- After approval, you'll be redirected back and credentials will be saved

### 5. Verify Connection

After connecting, the system will:
- Store your access token in the database
- Store your Person URN automatically
- Use these credentials for all future posts

## How It Works

1. **Initiation**: User visits `/api/linkedin/auth`
2. **Authorization**: LinkedIn redirects to authorization page
3. **Callback**: After approval, LinkedIn redirects to `/api/linkedin/callback` with an authorization code
4. **Token Exchange**: Backend exchanges code for access token
5. **Storage**: Tokens are stored securely in the database
6. **Usage**: System uses stored tokens for posting

## Troubleshooting

### "Redirect URI mismatch" error
- Ensure the redirect URL in LinkedIn app matches exactly what's in `.env`
- Check for trailing slashes or http vs https

### "Invalid client" error
- Verify `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` are correct
- Check that the app is approved for Marketing Developer Platform

### Token expiration
- LinkedIn tokens typically expire after 60 days
- The system will detect expired tokens and prompt for reconnection
- Re-run the OAuth flow to get a new token

## Security Notes

- Access tokens are stored in the database (consider encryption in production)
- The redirect URL must match exactly what's configured in LinkedIn
- Never commit `.env` file with credentials to version control

