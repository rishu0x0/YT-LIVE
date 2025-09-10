# YT Live Monitor Project Report

## Overview
YT Live Monitor is a Next.js application designed to monitor YouTube live streams, persist start times in MongoDB, send threaded emails, display a dashboard, and save clip timestamps from chat. It provides real-time monitoring and interaction features for live events.

## Features
- **Live Stream Monitoring:** Tracks YouTube live streams and stores start times in MongoDB.
- **Clip Feature:** Allows viewers to mark interesting moments by typing `!clip` in chat. These timestamps are saved and displayed on the dashboard, with direct YouTube links for playback.
- **Dashboard:** Visualizes stored videos, clips, live elapsed time, and recent events. Users can select videos, view clips, and play them from saved timestamps.
- **Email Notifications:** Sends threaded emails for stream updates using SMTP credentials.
- **API Endpoints:** Provides RESTful APIs for state management, clip handling, email sending, and YouTube polling.

## Setup Instructions
1. Clone the repository.
2. Install dependencies: `npm install`
3. Configure environment variables in `.env.local`:
   - MONGODB_URI
   - YT_API_KEY
   - YT_VIDEO_ID
   - SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
   - FROM_EMAIL, TO_EMAILS
   - APP_BASE_URL
4. Run locally: `npm run dev`

## Architecture
- **Frontend:** Built with React and Next.js, featuring a dashboard (`pages/dashboard.tsx`) for video and clip management.
- **Backend:** API routes in `pages/api/` handle chat listening, clip saving, email sending, and YouTube polling.
- **Database:** Uses MongoDB for storing stream states, events, and clip timestamps.
- **Styling:** Modern UI with custom CSS and Tailwind integration.

## Key Files
- `README.md`: Project overview and setup.
- `package.json`: Dependencies and scripts.
- `pages/dashboard.tsx`: Main dashboard UI and logic.
- `pages/api/chat-listener.ts`: Detects `!clip` commands and saves timestamps.
- `test-clip-feature.js`: Simulates chat messages for testing the clip feature.
- `.gitignore`: Excludes build artifacts and sensitive files from git.

## Clip Feature Workflow
1. Viewer types `!clip` in live chat.
2. System detects and saves the timestamp.
3. Dashboard displays all saved clips for each video.
4. Users can play the video from any saved clip timestamp.

## Testing
- Use `node test-clip-feature.js` to simulate `!clip` commands and verify clip saving/retrieval.

## Deployment
- Push to GitHub and connect to Vercel for deployment.
- Add environment variables in the Vercel dashboard.
- Optionally set up a cron job to hit `/api/youtube-check` every minute.

---

This report summarizes the YT Live Monitor project, its features, setup, and architecture. For further details, refer to the source files and documentation.