// pages/api/chat-listener.ts
import type { NextApiRequest, NextApiResponse } from "next";
import axios from "axios";
import { addClip, addEvent, getState, clearClips } from "./_storage";

const YT_KEY = process.env.YT_API_KEY || "";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only allow POST requests
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  
  const { videoId, simulateChat, chatMessages, clearPreviousClips } = req.body;
  if (!videoId) return res.status(400).json({ error: "Missing videoId" });
  
  // Clear previous clips if requested
  if (clearPreviousClips) {
    const deletedCount = await clearClips(videoId);
    console.log(`Cleared ${deletedCount} previous clips for video ${videoId}`);
  }
  
  try {
    let messages = [];
    let clipMessages = [];
    
    // Handle test simulation mode
    if (simulateChat && Array.isArray(chatMessages)) {
      console.log('Running in simulation mode with test messages');
      messages = chatMessages;
    } else {
      // Regular YouTube API flow
      if (!YT_KEY) return res.status(500).json({ error: "Missing YT_API_KEY" });
      
      // First check if the video is live
      const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=${videoId}&key=${YT_KEY}`;
      const videoRes = await axios.get(videoUrl);
      const videoItems = videoRes.data.items || [];
      
      if (!videoItems.length) {
        return res.status(404).json({ error: "Video not found" });
      }
      
      const liveDetails = videoItems[0].liveStreamingDetails || {};
      const actualStartTime = liveDetails.actualStartTime;
      const currentlyLive = !!actualStartTime && !liveDetails.actualEndTime;
      
      if (!currentlyLive) {
        return res.status(400).json({ error: "Video is not currently live" });
      }

      // Get the live chat ID
      const liveChatId = liveDetails.activeLiveChatId;
      if (!liveChatId) {
        return res.status(400).json({ error: "Live chat not available for this video" });
      }

      // Get live chat messages
      const chatUrl = `https://www.googleapis.com/youtube/v3/liveChat/messages?liveChatId=${liveChatId}&part=snippet,authorDetails&key=${YT_KEY}`;
      const chatRes = await axios.get(chatUrl);
      messages = chatRes.data.items || [];
    }

    // Check for !clip commands from moderators only
    if (simulateChat && Array.isArray(chatMessages)) {
      clipMessages = messages.filter(msg => {
        const messageText = msg.displayMessage || "";
        // Check if user is a moderator in simulation mode
        const isModerator = msg.isModerator === true;
        return isModerator && messageText.trim().toLowerCase().startsWith("!clip");
      });
    } else {
      clipMessages = messages.filter(msg => {
        const messageText = msg.snippet.displayMessage || "";
        // Check if user is a moderator in real YouTube API response
        const isModerator = msg.authorDetails && 
                          (msg.authorDetails.isChatOwner || 
                           msg.authorDetails.isChatModerator || 
                           msg.authorDetails.isChatSponsor);
        return isModerator && messageText.trim().toLowerCase().startsWith("!clip");
      });
    }

    // Process clip commands
    const clips = [];
    for (const msg of clipMessages) {
      const isSimulated = simulateChat && Array.isArray(chatMessages);
      const username = isSimulated ? msg.authorName : msg.authorDetails.displayName;
      const timestamp = new Date();
      const messageId = msg.id || '';
      
      const clip = await addClip(videoId, timestamp, username, messageId);
      if (clip) {
        clips.push(clip);
      }

      // Log the clip event
      await addEvent({
        videoId,
        type: "clip",
        messageId,
        timestamp: timestamp.toISOString(),
        meta: { username, message: isSimulated ? msg.displayMessage : msg.snippet.displayMessage }
      });
    }

    return res.json({
      success: true,
      clipsCreated: clips.length,
      clips,
      testMode: simulateChat ? true : false
    });
  } catch (err: any) {
    console.error("Error in chat-listener:", err);
    return res.status(500).json({ error: err.message || String(err) });
  }
}