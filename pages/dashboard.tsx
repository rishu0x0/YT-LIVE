// pages/dashboard.tsx
import React, { useEffect, useState } from "react";
import Head from 'next/head';
type Event = {
  _id?: any;
  videoId: string;
  type: string;
  messageId?: string;
  subject?: string;
  timestamp: string;
  meta?: any;
};

type Clip = {
  id: string;
  videoId: string;
  timestamp: string;
  username: string;
  secondsFromStart: number | null;
  youtubeUrl: string;
};
export default function Dashboard() {
  const [state, setState] = useState<any>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [timeObj, setTimeObj] = useState<{ running: boolean; startTime?: string; elapsed?: string } | null>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [viewVideo, setViewVideo] = useState<{ videoId: string; startTime?: string; clipTime?: number } | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [loadingClips, setLoadingClips] = useState(false);

  async function fetchState(videoId?: string) {
    const r = await fetch(`/api/state${videoId ? `?videoId=${videoId}` : ""}`);
    const j = await r.json();
    setState(j.state);
    setEvents(j.events || []);
  }
  
  async function fetchClips(videoId?: string) {
    if (!videoId) return;
    setLoadingClips(true);
    try {
      const r = await fetch(`/api/clips?videoId=${videoId}`);
      const data = await r.json();
      if (r.ok) {
        setClips(data.clips || []);
      } else {
        console.error("Error fetching clips:", data.error);
        setClips([]);
      }
    } catch (err) {
      console.error("Error fetching clips:", err);
      setClips([]);
    } finally {
      setLoadingClips(false);
    }
  }
  async function fetchTime(videoId?: string) {
    const r = await fetch(`/api/time${videoId ? `?videoId=${videoId}` : ""}`);
    const j = await r.json();
    setTimeObj(j);
  }
  async function fetchVideos() {
    const r = await fetch("/api/state?all=videos");
    const j = await r.json();
    setVideos(j.videos || []);
  }
  useEffect(() => {
    fetchVideos();
  }, []);
  useEffect(() => {
    if (videos.length > 0 && !selectedVideoId) {
      setSelectedVideoId(videos[0].videoId);
    }
  }, [videos]);
  useEffect(() => {
    if (selectedVideoId) {
      fetchState(selectedVideoId);
      fetchTime(selectedVideoId);
      fetchClips(selectedVideoId);
      const i1 = setInterval(() => fetchTime(selectedVideoId), 5000);
      const i2 = setInterval(() => fetchState(selectedVideoId), 15000);
      const i3 = setInterval(() => fetchClips(selectedVideoId), 30000); // Refresh clips every 30 seconds
      return () => { clearInterval(i1); clearInterval(i2); clearInterval(i3); };
    }
  }, [selectedVideoId]);
  return (
    <div className="container">
      <Head>
        <title>Live Monitor Dashboard</title>
        <meta name="description" content="YouTube Live Stream Monitor Dashboard" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <header>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '1.5rem', color: '#1f2937' }}>
          Live Monitor Dashboard
        </h1>
      </header>
      
      <section className="card">
        <h2 className="section-title">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
            <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
          </svg>
          Stored Videos
        </h2>
        <table>
          <thead>
            <tr>
              <th>Video ID</th>
              <th>Channel Name</th>
              <th>Channel ID</th>
              <th>Timestamp</th>
              <th>View</th>
              <th>Select</th>
            </tr>
          </thead>
          <tbody>
            {videos.length === 0 ? (
              <tr><td colSpan={6}>No videos yet</td></tr>
            ) : videos.map((v, i) => (
              <tr key={i} style={{ background: selectedVideoId === v.videoId ? '#f0f8ff' : undefined }}>
                <td>{v.videoId}</td>
                <td>{v.channelTitle}</td>
                <td>{v.channelId}</td>
                <td>{new Date(v.updatedAt).toLocaleString()}</td>
                <td>
                  <button className="btn-primary" onClick={() => setViewVideo({ videoId: v.videoId, startTime: v.startTime })}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', verticalAlign: 'text-bottom' }}>
                      <circle cx="12" cy="12" r="10"></circle>
                      <polygon points="10 8 16 12 10 16 10 8"></polygon>
                    </svg>
                    View
                  </button>
                </td>
                <td>
                  <button onClick={() => setSelectedVideoId(v.videoId)} disabled={selectedVideoId === v.videoId}>
                    {selectedVideoId === v.videoId ? 'Selected' : 'Select'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {viewVideo && (
          <div className="modal-overlay" onClick={() => setViewVideo(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <button className="close-button" onClick={() => setViewVideo(null)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <h3 style={{ marginBottom: '16px', fontSize: '1.25rem', fontWeight: 600 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'text-bottom' }}>
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
                </svg>
                {viewVideo.videoId}
              </h3>
              <div style={{ margin: "16px 0" }}>
                <iframe
                  width="560"
                  height="315"
                  src={`https://www.youtube.com/embed/${viewVideo.videoId}${viewVideo.clipTime ? `?start=${viewVideo.clipTime}` : viewVideo.startTime ? `?start=${Math.floor((new Date(viewVideo.startTime).getTime() - new Date('1970-01-01T00:00:00Z').getTime())/1000)}` : ''}`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
              {viewVideo.startTime && (
                <div style={{ marginTop: '12px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', verticalAlign: 'text-bottom' }}>
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  Started: {new Date(viewVideo.startTime).toLocaleString()}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
      <div className="grid">
        <section className="card">
          <h2 className="section-title">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            Stream State
          </h2>
          {state ? (
            <div style={{ fontSize: '14px' }}>
              <div style={{ display: 'flex', marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, width: '150px' }}>Video ID:</div>
                <div>{state.videoId}</div>
              </div>
              <div style={{ display: 'flex', marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, width: '150px' }}>Start Time:</div>
                <div>{state.startTime ? new Date(state.startTime).toLocaleString() : "not set"}</div>
              </div>
              <div style={{ display: 'flex', marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, width: '150px' }}>Thread Message-ID:</div>
                <div>{state.threadMessageId ?? "none"}</div>
              </div>
              <div style={{ display: 'flex', marginBottom: '8px' }}>
                <div style={{ fontWeight: 600, width: '150px' }}>Updated At:</div>
                <div>{new Date(state.updatedAt).toLocaleString()}</div>
              </div>
            </div>
          ) : <p>Loading state...</p>}
      </section>
        <section className="card">
          <h2 className="section-title">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <path d="M10 12l-2 2 2 2"></path>
              <path d="M14 12l2 2-2 2"></path>
            </svg>
            Clips
          </h2>
          {selectedVideoId ? (
            <div>
              {loadingClips ? (
                <div style={{ padding: '20px 0', textAlign: 'center' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}>
                    <line x1="12" y1="2" x2="12" y2="6"></line>
                    <line x1="12" y1="18" x2="12" y2="22"></line>
                    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
                    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
                    <line x1="2" y1="12" x2="6" y2="12"></line>
                    <line x1="18" y1="12" x2="22" y2="12"></line>
                    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
                    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
                  </svg>
                  <p style={{ marginTop: '8px' }}>Loading clips...</p>
                </div>
              ) : clips.length === 0 ? (
                <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <p style={{ marginTop: '8px' }}>No clips found for this video.</p>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Username</th>
                      <th>Time from Start</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clips.map((clip, i) => (
                      <tr key={i}>
                        <td>{new Date(clip.timestamp).toLocaleString()}</td>
                        <td>
                          <span className="badge badge-primary">{clip.username || "Anonymous"}</span>
                        </td>
                        <td>
                          {clip.secondsFromStart !== null 
                            ? <span className="badge badge-success">{Math.floor(clip.secondsFromStart / 60)}:{(clip.secondsFromStart % 60).toString().padStart(2, '0')}</span> 
                            : <span className="badge badge-warning">Unknown</span>}
                        </td>
                        <td>
                          <button 
                            className="btn-primary"
                            onClick={() => setViewVideo({ 
                              videoId: clip.videoId, 
                              clipTime: clip.secondsFromStart || undefined 
                            })}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', verticalAlign: 'text-bottom' }}>
                              <circle cx="12" cy="12" r="10"></circle>
                              <polygon points="10 8 16 12 10 16 10 8"></polygon>
                            </svg>
                            Play
                          </button>
                          {clip.youtubeUrl && (
                            <a 
                              href={clip.youtubeUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              style={{ marginLeft: 8 }}
                              className="btn-secondary"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', verticalAlign: 'text-bottom' }}>
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                                <polyline points="15 3 21 3 21 9"></polyline>
                                <line x1="10" y1="14" x2="21" y2="3"></line>
                              </svg>
                              YouTube
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <p>Select a video to view clips</p>
            </div>
          )}
      </section>
      
        <section className="card">
          <h2 className="section-title">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            Live Elapsed
          </h2>
          {timeObj ? (
            timeObj.running ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-success" style={{ fontSize: '16px', padding: '8px 16px' }}>{timeObj.elapsed}</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>since {new Date(timeObj.startTime!).toLocaleString()}</span>
              </div>
            ) : (
              <span className="badge badge-warning">Not running</span>
            )
          ) : <p>Loading...</p>}
      </section>
      </div>
      
      <section className="card">
        <h2 className="section-title">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          Events (most recent)
        </h2>
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Type</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr><td colSpan={3}>No events yet</td></tr>
            ) : events.map((e, i) => (
              <tr key={i}>
                <td>{new Date(e.timestamp).toLocaleString()}</td>
                <td>
                  <span className={`badge ${e.type === 'clip' ? 'badge-primary' : e.type === 'error' ? 'badge-danger' : 'badge-warning'}`}>
                    {e.type}
                  </span>
                </td>
                <td>
                  {e.subject && <div style={{ fontWeight: 600, marginBottom: '4px' }}>{e.subject}</div>}
                  {e.messageId && <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Message ID: {e.messageId}</div>}
                  {e.meta && (
                    <div style={{ 
                      fontSize: '12px', 
                      backgroundColor: '#f9fafb', 
                      padding: '4px 8px', 
                      borderRadius: '4px',
                      marginTop: '4px',
                      fontFamily: 'monospace',
                      overflowX: 'auto'
                    }}>
                      {JSON.stringify(e.meta, null, 2)}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
