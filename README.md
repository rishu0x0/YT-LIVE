# YT Live Monitor
Next.js app to monitor a YouTube live stream, persist start-time in MongoDB,
send threaded emails, show a dashboard, and save clip timestamps from chat.
## Setup
1. Clone repo
2. Install: `npm install`
3. Create env vars (see list below)
4. Run locally: `npm run dev`
## Env vars
production:
Set the following in `.env.local` for local dev or in the Vercel dashboard for
- MONGODB_URI
- MONGODB_DB (optional)
- MONGODB_COLLECTION (optional)
- MONGODB_EVENTS_COLL (optional)
- YT_API_KEY
- YT_VIDEO_ID
- AUTH_TOKEN
- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- FROM_EMAIL
- TO_EMAILS
- APP_BASE_URL
## Deploy
Push to GitHub and connect to Vercel. Add env vars in the Vercel dashboard.
Optionally set up a cron to hit `/api/youtube-check` every minute.

## Clip Feature

The clip feature allows viewers to mark interesting moments during a live stream by typing "!clip" in the YouTube live chat. These timestamps are saved and can be viewed on the dashboard even after the stream ends.

### How it works

1. When a viewer types "!clip" in the live chat, the system detects it and saves the timestamp
2. The dashboard displays all saved clips for each video
3. Users can play the video starting from any saved clip timestamp
4. Each clip includes a direct YouTube link with the timestamp parameter

### Testing the Clip Feature

You can test the clip feature without an actual live stream using the provided test script:

```
node test-clip-feature.js
```

This script simulates "!clip" commands in the chat and verifies that they are properly saved and can be retrieved.
