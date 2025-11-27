# Quick Setup Guide

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Get Free API Keys

#### NewsAPI (Free - 500 requests/day)
1. Go to https://newsapi.org/
2. Sign up for free account
3. Copy your API key

#### Hugging Face (Free)
1. Go to https://huggingface.co/
2. Sign up for free account
3. Go to Settings > Access Tokens
4. Create a new token with "Read" permissions
5. Copy the token

#### LinkedIn API (Free but requires app approval)

**Option A: OAuth Flow (Recommended)**
1. Go to https://www.linkedin.com/developers/
2. Create a new app
3. Request access to "Marketing Developer Platform"
4. In Auth tab, add redirect URL: `http://localhost:3000/api/linkedin/callback`
5. Copy Client ID and Client Secret to `.env`
6. Connect via `/api/linkedin/auth` or dashboard

**Option B: Manual Token (Alternative)**
1. Generate an access token with `w_member_social` scope
2. Get your Person URN from the API (format: `urn:li:person:YOUR_ID`)
3. Add to `.env` as `LINKEDIN_ACCESS_TOKEN` and `LINKEDIN_PERSON_URN`

### 3. Configure Environment

Create a `.env` file in the root directory. You can copy from `env.template`:

```bash
cp env.template .env
```

Then fill in your values:

```env
# Database
DATABASE_URL="file:./dev.db"

# LinkedIn OAuth (Recommended - Option A)
LINKEDIN_CLIENT_ID="your_linkedin_client_id"
LINKEDIN_CLIENT_SECRET="your_linkedin_client_secret"
LINKEDIN_REDIRECT_URI="http://localhost:3000/api/linkedin/callback"

# LinkedIn Manual Token (Alternative - Option B)
# Only use if not using OAuth flow above
LINKEDIN_ACCESS_TOKEN="your_linkedin_token_here"
LINKEDIN_PERSON_URN="urn:li:person:YOUR_ID"

# Hugging Face API (Free tier)
HUGGINGFACE_API_KEY="your_hf_token_here"

# News API (Free tier - https://newsapi.org)
NEWS_API_KEY="your_newsapi_key_here"

# Admin
ADMIN_PASSWORD="your_secure_password"

# App Configuration
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Initialize Database

```bash
npx prisma generate
npx prisma db push
npm run init-db
```

### 5. Run the Application

**Single Command (Recommended):**
```bash
npm run start:all
```

This will start both the Next.js server and the scheduler together.

**Alternative (Separate Terminals):**
```bash
# Terminal 1 - Next.js Server:
npm run dev

# Terminal 2 - Scheduler (for automatic posting):
npm run scheduler
```

### 6. Access the Dashboard

Open http://localhost:3000 in your browser

- Default password: `admin123` (or whatever you set in `.env`)

## Testing Without LinkedIn API

You can test the system without LinkedIn credentials:
- News fetching will work (or use mock data)
- AI reformatting will work (or use fallback formatting)
- Posts will be created and can be approved
- LinkedIn posting will fail gracefully with an error message

## Troubleshooting

### "Module not found" errors
Run `npm install` again

### Database errors
Run `npx prisma generate && npx prisma db push`

### LinkedIn API errors
- Check that your access token is valid
- Verify your Person URN is correct
- Ensure your app has the right permissions

### AI service not working
- Check your Hugging Face API key
- The system will fallback to simple formatting if AI fails
- Some models may be slow on free tier (30s timeout)

