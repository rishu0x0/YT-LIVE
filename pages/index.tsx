// pages/index.tsx
import Link from "next/link";
import { useState } from "react";
export default function Home() {
  const [videoId, setVideoId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/add-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add video");
      setSuccess("Video added successfully!");
      setVideoId("");
    } catch (err: any) {
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: 'Inter, Arial, sans-serif' }}>
      <h1>YT Live Monitor</h1>
      <p>This app monitors a YouTube live stream, stores start time in MongoDB, and can send threaded emails.</p>
      <form onSubmit={handleSubmit} style={{ marginBottom: 24 }}>
        <label>
          Enter YouTube Video ID:{" "}
          <input
            type="text"
            value={videoId}
            onChange={e => setVideoId(e.target.value)}
            required
            style={{ marginRight: 8 }}
          />
        </label>
        <button type="submit" disabled={loading || !videoId}>
          {loading ? "Adding..." : "Add Video"}
        </button>
      </form>
      {error && <div style={{ color: "red" }}>{error}</div>}
      {success && <div style={{ color: "green" }}>{success}</div>}
      <p><Link href="/dashboard">Open Dashboard</Link></p>
      <p>APIs:</p>
      <ul>
        <li><code>/api/youtube-check</code> - Poll YouTube and auto set start time</li>
        <li><code>/api/starttime</code> - POST (auth) - reset start time & send initial email</li>
        <li><code>/api/time</code> - GET - current elapsed</li>
        <li><code>/api/email-now</code> - POST (auth) - send update email into thread</li>
        <li><code>/api/state</code> - GET - state + events for dashboard</li>
      </ul>
    </div>
  );
}
