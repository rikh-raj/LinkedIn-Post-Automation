# How to Get Your Numeric Member ID

The LinkedIn UGC Posts API requires a **numeric member ID** in format `urn:li:member:123456789`, but your Person URN has an alphanumeric ID. Here's how to get the numeric ID:

## Method 1: Using LinkedIn Profile Page Source

1. Go to your LinkedIn profile: `https://www.linkedin.com/in/YOUR_PROFILE`
2. Right-click → **View Page Source** (or press `Ctrl+U` / `Cmd+U`)
3. Press `Ctrl+F` / `Cmd+F` to search
4. Search for: `"memberId":` or `"member":`
5. Look for a numeric ID (just numbers, like `123456789`)
6. Use it in format: `urn:li:member:123456789`

## Method 2: Using LinkedIn API Directly

If you have an access token, try these endpoints:

### Option A: Try /v2/me endpoint
```bash
curl -X GET "https://api.linkedin.com/v2/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Look for a numeric `id` field in the response.

### Option B: Try userInfo endpoint (if available)
```bash
curl -X GET "https://api.linkedin.com/v2/userInfo" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

Look for the `sub` field (this is the numeric member ID).

## Method 3: Using LinkedIn Developer Tools

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps)
2. Select your app
3. Go to **Tools** or **API Testing** section
4. Use the API explorer to call `/v2/me` or `/v2/userInfo`
5. Look for numeric ID in the response

## Method 4: Check Error Messages

Sometimes LinkedIn error messages contain the correct format. Try making a test post and check the error message - it might show the expected format.

## Method 5: Contact LinkedIn Support

If none of the above work, you can:
1. Contact LinkedIn Developer Support
2. Ask in LinkedIn Developer Forums
3. Check LinkedIn's API documentation for your specific use case

## Once You Have the Numeric ID

Update your `.env` file:

```env
LINKEDIN_PERSON_URN="urn:li:member:YOUR_NUMERIC_ID"
```

**Important:** The ID must be **numeric only** (just digits, no letters).

## Example

If you find `"memberId": 123456789` in your profile source, use:
```env
LINKEDIN_PERSON_URN="urn:li:member:123456789"
```

## Verify It Works

After updating, restart your server and check the logs. You should see:
```
✓ Using numeric member ID format: urn:li:member:123456789
```

Instead of:
```
✗ Using fallback format (may fail if ID is not numeric)
```

