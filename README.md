# LinkedIn Post Automation Bot

An automated LinkedIn posting system that fetches the latest tech news (AI, Automation, CEO updates), reformats them using AI, and allows admin approval before scheduling posts.

## Features

- 🤖 **AI-Powered Content Reformating**: Uses Hugging Face's free API to reformat news for LinkedIn
- 📰 **Automatic News Fetching**: Fetches latest tech news from NewsAPI (free tier)
- ✅ **Admin Approval System**: Posts must be approved one day before posting
- 📅 **Scheduled Posting**: Automatically posts approved content at scheduled times
- 🎨 **Modern Frontend**: Beautiful Next.js dashboard for managing posts
- 🔒 **Password Protection**: Simple admin authentication

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **AI Service**: Hugging Face Inference API (free tier)
- **News API**: NewsAPI.org (free tier)
- **Scheduler**: node-cron

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy `env.template` to `.env` and fill in your credentials:

```bash
cp env.template .env
```

Required environment variables:

- `DATABASE_URL`: SQLite database path (default: `file:./dev.db`)
- `NEWS_API_KEY`: Get free API key from [NewsAPI.org](https://newsapi.org/)
- `HUGGINGFACE_API_KEY`: Get free API key from [Hugging Face](https://huggingface.co/settings/tokens)
- `LINKEDIN_CLIENT_ID`: LinkedIn OAuth Client ID (from LinkedIn Developers)
- `LINKEDIN_CLIENT_SECRET`: LinkedIn OAuth Client Secret
- `LINKEDIN_REDIRECT_URI`: OAuth redirect URL (default: `http://localhost:3000/api/linkedin/callback`)
- `LINKEDIN_ACCESS_TOKEN`: LinkedIn API access token (optional if using OAuth)
- `LINKEDIN_PERSON_URN`: Your LinkedIn person URN (optional if using OAuth)
- `ADMIN_PASSWORD`: Password for admin login (default: `admin123`)
- `NEXT_PUBLIC_APP_URL`: Your app URL (default: `http://localhost:3000`)

### 3. Set Up Database

```bash
npx prisma generate
npx prisma db push
npm run init-db
```

### 4. Set Up LinkedIn API

#### Option A: OAuth Flow (Recommended)

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Create a new app
3. Request access to "Marketing Developer Platform" products
4. In your app settings, add the redirect URL:
   - **Development**: `http://localhost:3000/api/linkedin/callback`
   - **Production**: `https://yourdomain.com/api/linkedin/callback`
5. Copy your Client ID and Client Secret to `.env`
6. Set `LINKEDIN_REDIRECT_URI` to match the redirect URL above
7. Connect LinkedIn account via the dashboard (or visit `/api/linkedin/auth`)

#### Option B: Manual Token (Alternative)

1. Generate an access token with `w_member_social` scope
2. Get your Person URN from the API
3. Add `LINKEDIN_ACCESS_TOKEN` and `LINKEDIN_PERSON_URN` to `.env`

### 5. Run the Application

#### Development Mode (Single Command)

```bash
npm run start:all
```

This will start both the Next.js server and the scheduler in one command.

**Alternative (Separate Terminals):**
```bash
# Terminal 1: Run Next.js dev server
npm run dev

# Terminal 2: Run scheduler (for automatic posting)
npm run scheduler
```

The app will be available at `http://localhost:3000`

#### Production Mode

```bash
npm run build
npm start
```

## Usage

1. **Login**: Use the admin password set in `.env`
2. **Fetch News**: Click "Fetch Latest Tech News" to get new articles
3. **Review Posts**: Review the AI-formatted posts in the dashboard
4. **Approve Posts**: Approve posts you want to publish (they'll be scheduled for tomorrow)
5. **Automatic Posting**: The scheduler will automatically post approved content at the scheduled time

## How It Works

1. **News Fetching**: The system fetches news from NewsAPI for AI, Automation, and CEO-related topics
2. **AI Reformating**: Each article is reformatted using Hugging Face's AI model to create LinkedIn-friendly posts
3. **Admin Approval**: Posts are stored with "pending" status and require admin approval
4. **Scheduling**: Approved posts are scheduled for the next day at 9:00 AM (configurable)
5. **Automatic Posting**: The scheduler runs every hour and posts any approved content that's due

## Free Services Used

- **Hugging Face**: Free inference API for AI content generation
- **NewsAPI**: Free tier (500 requests/day) for news fetching
- **SQLite**: Free, file-based database

## API Endpoints

- `POST /api/news/fetch` - Fetch latest tech news
- `GET /api/posts` - Get all posts
- `POST /api/posts/[id]/approve` - Approve a post
- `POST /api/posts/[id]/reject` - Reject a post
- `POST /api/posts/post` - Manually trigger posting (for testing)
- `POST /api/auth` - Authenticate admin user
- `GET /api/linkedin/auth` - Initiate LinkedIn OAuth flow
- `GET /api/linkedin/callback` - LinkedIn OAuth callback (redirect URL)

## Testing

### Test LinkedIn Connection
```bash
npm run test-linkedin
```

This will post a test message to LinkedIn to verify your API credentials are working.

## Project Structure

```
├── src/
│   ├── app/              # Next.js app directory
│   │   ├── api/          # API routes
│   │   ├── page.tsx      # Main dashboard
│   │   └── layout.tsx    # Root layout
│   ├── components/       # React components
│   ├── lib/              # Utility functions
│   │   ├── db.ts         # Prisma client
│   │   ├── newsService.ts
│   │   ├── aiService.ts
│   │   └── linkedinService.ts
│   └── server/           # Server-side code
│       └── scheduler.ts  # Cron scheduler
├── prisma/
│   └── schema.prisma     # Database schema
└── package.json
```

## Troubleshooting

### LinkedIn API Issues
- Ensure your access token has the correct scopes
- Check that your Person URN is correct
- Verify your app has the necessary permissions

### AI Service Issues
- Hugging Face API may have rate limits on free tier
- The system falls back to simple formatting if AI fails

### News API Issues
- Free tier has 500 requests/day limit
- System uses mock data if API key is not set

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!

