// test-clip-feature.js
import fetch from 'node-fetch';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

/**
 * This script simulates a !clip command in a YouTube live chat
 * It can be used to test the clip feature without an actual live stream
 */

async function testClipFeature() {
  try {
    // Use the video ID from .env.local
    const videoId = process.env.YT_VIDEO_ID;
    
    if (!videoId) {
      console.error('Error: YT_VIDEO_ID not found in .env.local file');
      return;
    }
    
    console.log(`Testing clip feature for video ID: ${videoId}`);
    
    // First, simulate a chat message with !clip
    const chatResponse = await fetch('http://localhost:3000/api/chat-listener', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        videoId,
        // This is for testing only - in production this would come from the YouTube API
        simulateChat: true,
        // Clear previous test data
        clearPreviousClips: true,
        chatMessages: [
          {
            id: 'test-message-id-1',
            authorName: 'ModeratorUser1',
            displayMessage: '!clip Great moment!',
            publishedAt: new Date().toISOString(),
            isModerator: true // This user is a moderator
          },
          {
            id: 'test-message-id-2',
            authorName: 'RegularUser2',
            displayMessage: 'This is a regular message',
            publishedAt: new Date().toISOString(),
            isModerator: false // Not a moderator
          },
          {
            id: 'test-message-id-3',
            authorName: 'RegularUser3',
            displayMessage: '!clip Another great moment',
            publishedAt: new Date(Date.now() + 5000).toISOString(), // 5 seconds later
            isModerator: false // Not a moderator - this clip should be ignored
          },
          {
            id: 'test-message-id-4',
            authorName: 'ModeratorUser4',
            displayMessage: '!clip Moderator clip',
            publishedAt: new Date(Date.now() + 10000).toISOString(), // 10 seconds later
            isModerator: true // This user is a moderator
          }
        ]
      })
    });
    
    const chatData = await chatResponse.json();
    console.log('Chat listener response:', chatData);
    
    // Then, retrieve the clips for this video
    const clipsResponse = await fetch(`http://localhost:3000/api/clips?videoId=${videoId}`);
    const clipsData = await clipsResponse.json();
    
    console.log('\nRetrieved clips:');
    console.log(JSON.stringify(clipsData, null, 2));
    
    console.log('\nTest completed. Check the dashboard to see if clips are displayed correctly.');
  } catch (error) {
    console.error('Error testing clip feature:', error);
  }
}

testClipFeature();

// To run this test:
// 1. Make sure your Next.js app is running (npm run dev)
// 2. Run: node test-clip-feature.js
// 3. Check the console output and the dashboard UI