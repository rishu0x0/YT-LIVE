// pages/api/clips.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getClips, getState } from "./_storage";
import { ObjectId } from "mongodb";

type ClipType = {
  id: string;
  videoId: string;
  timestamp: string;
  username: string;
  secondsFromStart: number | null;
  youtubeUrl: string;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Allow GET requests only
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  
  const videoId = typeof req.query.videoId === "string" ? req.query.videoId : process.env.YT_VIDEO_ID!;
  if (!videoId) return res.status(400).json({ error: "Missing videoId" });

  try {
    // Get video state to check if it exists and has a start time
    const state = await getState(videoId);
    if (!state) {
      return res.status(404).json({ error: "Video not found" });
    }

    // Get all clips for this video
    const clips = await getClips(videoId);
    
    // The clips are already formatted by getClips() function
    const formattedClips = clips as ClipType[];

    return res.json({
      videoId,
      startTime: state.startTime,
      clips: formattedClips
    });
  } catch (err: any) {
    console.error("Error in clips API:", err);
    return res.status(500).json({ error: err.message || String(err) });
  }
}