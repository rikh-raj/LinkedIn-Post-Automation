# Manual LinkedIn Token Setup (Bypass OAuth)

If you can't use OAuth, you can set up LinkedIn posting using manual tokens.

## Method 1: Using LinkedIn Developer Tools (Easiest)

### Step 1: Get Your Access Token

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps)
2. Select your app (or create a new one)
3. Go to the **Auth** tab
4. Scroll down to **"Generate a token"** or **"Test token"**
5. Select the scope: `w_member_social` (required for posting)
6. Click **Generate token**
7. **Copy the token immediately** (you won't be able to see it again!)

### Step 2: Get Your Person URN

**Option A: From Your Profile Page**
1. Go to your LinkedIn profile: `https://www.linkedin.com/in/YOUR_PROFILE`
2. Right-click → **View Page Source** (or press `Ctrl+U` / `Cmd+U`)
3. Press `Ctrl+F` / `Cmd+F` to search
4. Search for: `urn:li:person:`
5. Copy the full URN (e.g., `urn:li:person:abc123xyz456`)

**Option B: Using the API (if you have a token)**
1. Use this curl command (replace YOUR_TOKEN with your access token):
```bash
curl -X GET "https://api.linkedin.com/v2/me" \
  -H "Authorization: Bearer YOUR_TOKEN"
```
2. Look for the `id` field in the response
3. Format it as: `urn:li:person:YOUR_ID`

**Option C: Use the Auto-Detect Endpoint**
1. Start your server: `npm run start:all`
2. Visit: `http://localhost:3001/api/linkedin/get-person-urn`
3. It will try to auto-detect your Person URN

### Step 3: Update Your .env File

Open your `.env` file and add:

```env
# LinkedIn Manual Token (Option B - Bypass OAuth)
LINKEDIN_ACCESS_TOKEN="your_access_token_here"
LINKEDIN_PERSON_URN="urn:li:person:YOUR_ACTUAL_ID"

# Leave OAuth fields empty if using manual tokens
LINKEDIN_CLIENT_ID=""
LINKEDIN_CLIENT_SECRET=""
```

### Step 4: Restart Your Server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run start:all
```

## Method 2: Using Postman or cURL

### Get Access Token via OAuth (One-time)

1. **Get Authorization Code:**
   - Visit this URL in your browser (replace YOUR_CLIENT_ID):
   ```
   https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=http://localhost:3000/api/linkedin/callback&scope=w_member_social
   ```
   - Authorize the app
   - Copy the `code` parameter from the redirect URL

2. **Exchange Code for Token:**
   ```bash
   curl -X POST "https://www.linkedin.com/oauth/v2/accessToken" \
     -H "Content-Type: application/x-www-form-urlencoded" \
     -d "grant_type=authorization_code" \
     -d "code=YOUR_CODE_FROM_STEP_1" \
     -d "redirect_uri=http://localhost:3000/api/linkedin/callback" \
     -d "client_id=YOUR_CLIENT_ID" \
     -d "client_secret=YOUR_CLIENT_SECRET"
   ```
   - Copy the `access_token` from the response

3. **Add to .env:**
   ```env
   LINKEDIN_ACCESS_TOKEN="access_token_from_above"
   LINKEDIN_PERSON_URN="urn:li:person:YOUR_ID"
   ```

## Method 3: Using LinkedIn's Token Generator Tool

Some LinkedIn apps have a built-in token generator:

1. Go to your LinkedIn app
2. Look for **"Tools"** or **"Token Generator"** section
3. Select scope: `w_member_social`
4. Generate and copy the token
5. Add to `.env` file

## Verify Your Setup

1. Check connection status:
   ```bash
   curl http://localhost:3001/api/linkedin/status
   ```

2. Or visit in browser:
   ```
   http://localhost:3001/api/linkedin/status
   ```

3. You should see:
   ```json
   {
     "connected": true,
     "source": "environment",
     "personUrn": "urn:li:person:YOUR_ID"
   }
   ```

## Troubleshooting

### Token Expired
- LinkedIn tokens typically expire after 60 days
- You'll need to generate a new token when it expires
- Consider setting up OAuth for automatic token refresh (when available)

### Person URN Not Found
- Make sure you're using the correct format: `urn:li:person:YOUR_ID`
- Try the auto-detect endpoint: `/api/linkedin/get-person-urn`
- Check your profile page source for the URN

### Posting Still Fails
- Verify token has `w_member_social` scope
- Check that Person URN is correct
- Make sure your LinkedIn app has Marketing Developer Platform access

## Notes

- **Token Expiration**: Manual tokens expire. You'll need to regenerate them periodically.
- **Security**: Never commit your `.env` file to git. It contains sensitive tokens.
- **OAuth vs Manual**: OAuth is preferred for production, but manual tokens work fine for development/testing.

