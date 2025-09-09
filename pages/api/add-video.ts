import type { NextApiRequest, NextApiResponse } from "next";
import { addVideo } from "./_storage";
import axios from "axios";

const YT_KEY = process.env.YT_API_KEY || "";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { videoId } = req.body;
  if (!videoId) return res.status(400).json({ error: "Missing videoId" });
  if (!YT_KEY) return res.status(500).json({ error: "Missing YT_API_KEY" });
  try {
    // Fetch video/channel info from YouTube
    const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YT_KEY}`;
    const r = await axios.get(url);
    const items = r.data.items || [];
    if (!items.length) return res.status(404).json({ error: "Video not found" });
    const snippet = items[0].snippet || {};
    const channelId = snippet.channelId || "";
    const channelTitle = snippet.channelTitle || "";
    const timestamp = new Date().toISOString();
    await addVideo({ videoId, channelId, channelTitle, timestamp });
    return res.json({ videoId, channelId, channelTitle, timestamp });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || String(err) });
  }
}
