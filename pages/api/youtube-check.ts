// pages/api/youtube-check.ts
import type { NextApiRequest, NextApiResponse } from "next";
import axios from "axios";
import { getState, setStartTime, addEvent } from "./_storage";
const YT_KEY = process.env.YT_API_KEY || "";
const VIDEO_ID = process.env.YT_VIDEO_ID || "";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const videoId = req.method === "POST" ? req.body.videoId : (process.env.YT_VIDEO_ID || "");
  if (!YT_KEY || !videoId) return res.status(500).json({ error: "Missing YT_API_KEY or videoId" });
  try {
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,liveStreamingDetails&id=${videoId}&key=${YT_KEY}`;
    const r = await axios.get(url);
    const items = r.data.items || [];
    if (!items.length) {
      if (req.method === "POST") return res.status(404).json({ error: "Video not found" });
      await addEvent({ videoId, type: "youtube-check", timestamp: new Date().toISOString(), meta: { found: false } });
      return res.status(404).json({ error: "Video not found" });
    }
    const snippet = items[0].snippet || {};
    const liveDetails = items[0].liveStreamingDetails || {};
    const channelId = snippet.channelId || "";
    const channelTitle = snippet.channelTitle || "";
    const actualStartTime: string | undefined = liveDetails.actualStartTime;
    const currentlyLive = !!actualStartTime;
    if (req.method === "POST") {
      // For add-video endpoint, just return info
      return res.json({ videoId, channelId, channelTitle });
    }
    const stored = await getState(videoId);
    if (currentlyLive && !stored?.startTime) {
      const ts = actualStartTime ? new Date(actualStartTime) : new Date();
      await setStartTime(videoId, ts);
      await addEvent({ videoId, type: "auto-start", timestamp: new Date().toISOString(), meta: { actualStartTime } });
      return res.json({ message: "startTime set (auto)", startTime: ts.toISOString() });
    }
    await addEvent({ videoId, type: "youtube-check", timestamp: new Date().toISOString(), meta: { currentlyLive, actualStartTime, storedStart: stored?.startTime ?? null } });
    return res.json({ currentlyLive, actualStartTime: actualStartTime || null, storedStartTime: stored?.startTime || null });
  } catch (err: any) {
    if (req.method === "POST") return res.status(500).json({ error: err.message || String(err) });
    await addEvent({ videoId, type: "youtube-check", timestamp: new Date().toISOString(), meta: { error: err.message } });
    return res.status(500).json({ error: err.message || String(err) });
  }
}
