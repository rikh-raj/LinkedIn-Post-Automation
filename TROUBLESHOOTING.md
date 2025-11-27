# Troubleshooting LinkedIn OAuth

## Common OAuth Errors

### "Bummer, something went wrong" Error

This error typically occurs when:

1. **Redirect URI Mismatch**
   - The redirect URI in your LinkedIn app settings must match EXACTLY
   - Check that it includes the protocol (`http://` or `https://`)
   - Ensure there are no trailing slashes
   - Example: `http://localhost:3000/api/linkedin/callback` (not `localhost:3000/api/linkedin/callback`)

2. **Missing Environment Variables**
   - Verify `.env` has:
     - `LINKEDIN_CLIENT_ID`
     - `LINKEDIN_CLIENT_SECRET`
     - `LINKEDIN_REDIRECT_URI` (should match LinkedIn app settings exactly)
     - `NEXT_PUBLIC_APP_URL` (optional, defaults to request URL)

3. **App Not Approved**
   - Ensure your LinkedIn app has access to "Marketing Developer Platform"
   - Check app status in LinkedIn Developers portal

4. **Incorrect Scopes**
   - Required scopes: `w_member_social`, `r_liteprofile`, `r_emailaddress`
   - Verify these are requested in your app

## Fix Steps

### 1. Verify Redirect URI in LinkedIn

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Select your app
3. Go to **Auth** tab
4. Check **Redirect URLs** section
5. Ensure it matches exactly: `http://localhost:3000/api/linkedin/callback`

### 2. Check Environment Variables

```bash
# Verify your .env file has:
LINKEDIN_CLIENT_ID="your_client_id_here"
LINKEDIN_CLIENT_SECRET="your_client_secret_here"
LINKEDIN_REDIRECT_URI="http://localhost:3000/api/linkedin/callback"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Restart the Server

After updating `.env`, restart your Next.js server:

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run start:all
```

### 4. Clear Browser Cache

Sometimes cached redirects can cause issues:
- Clear browser cache
- Try in incognito/private mode
- Or use a different browser

### 5. Check Server Logs

Look for error messages in your terminal where the server is running. Common errors:

- `LINKEDIN_CLIENT_ID not configured` - Missing client ID
- `config_missing` - Missing client secret
- `invalid_grant` - Redirect URI mismatch
- `unauthorized_client` - App not approved for scopes

## Testing the OAuth Flow

1. Visit: `http://localhost:3000/api/linkedin/auth`
2. You should be redirected to LinkedIn
3. After authorization, you should be redirected back to your dashboard
4. Check the dashboard for connection status

## Still Having Issues?

1. **Double-check redirect URI** - This is the #1 cause of OAuth errors
2. **Verify app permissions** - Ensure Marketing Developer Platform is approved
3. **Check network** - Ensure you can reach LinkedIn's servers
4. **Review LinkedIn app settings** - All settings must match your `.env` file

