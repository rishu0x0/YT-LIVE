// pages/api/state.ts
import type { NextApiRequest, NextApiResponse } from "next";
import { getState, getEvents } from "./_storage";
import { getAllVideos } from "./_mongo";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.query.all === "videos") {
    // Return all videos for dashboard
    const videos = await getAllVideos();
    return res.json({ videos });
  }
  const videoId = typeof req.query.videoId === "string" ? req.query.videoId : process.env.YT_VIDEO_ID!;
  const state = await getState(videoId);
  const events = await getEvents(videoId, 100);
  return res.json({ state, events });
}
