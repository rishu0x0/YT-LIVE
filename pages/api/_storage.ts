// pages/api/_storage.ts
import { getCollection, getEventsCollection } from "./_mongo";
import { Document, WithId, ObjectId, Filter } from "mongodb";

type Condition<T> = T | Filter<Document>;

export type StreamStateDoc = {
  _id: string; // videoId
  videoId: string;
  channelId?: string;
  channelTitle?: string;
  startTime: string | null;
  threadMessageId?: string;
  threadSubject?: string;
  updatedAt: string;
};

export async function getState(videoId: string): Promise<StreamStateDoc | null> {
  const col = await getCollection();
  const doc = await col.findOne({ _id: videoId as unknown as Condition<ObjectId> });
  return doc ? doc as unknown as StreamStateDoc : null;
}

export async function setStartTime(videoId: string, dt: Date | null) {
  const col = await getCollection();
  if (dt === null) {
    await col.deleteOne({ _id: videoId as unknown as Condition<ObjectId> });
    return;
  }
  const payload: StreamStateDoc = {
    _id: videoId,
    videoId,
    startTime: dt.toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await col.updateOne({ _id: videoId as unknown as Condition<ObjectId> }, { $set: payload }, { upsert: true });
}

export async function setThreadInfo(videoId: string, messageId: string, subject?: string) {
  const col = await getCollection();
  await col.updateOne(
    { _id: videoId as unknown as Condition<ObjectId> },
    { $set: { threadMessageId: messageId, threadSubject: subject || `Live — ${videoId}`,
      updatedAt: new Date().toISOString() } },
    { upsert: true }
  );
}

export async function addVideo({ videoId, channelId, channelTitle, timestamp }: { videoId: string; channelId: string; channelTitle: string; timestamp: string }) {
  const col = await getCollection();
  const payload: StreamStateDoc = {
    _id: videoId,
    videoId,
    channelId,
    channelTitle,
    startTime: null,
    updatedAt: timestamp,
  };
  await col.updateOne({ _id: videoId as unknown as Condition<ObjectId> }, { $set: payload }, { upsert: true });
}

// Events (audit)
export type EventDoc = {
  _id?: any;
  videoId: string;
  type: "started" | "reset" | "email" | "auto-start" | "youtube-check" | "clip";
  messageId?: string;
  subject?: string;
  timestamp: string;
  meta?: any;
};

export async function addEvent(evt: EventDoc) {
  const col = await getEventsCollection();
  await col.insertOne(evt);
}

export async function getEvents(videoId: string, limit = 50) {
  const col = await getEventsCollection();
  const docs = await col.find({ videoId }).sort({ timestamp: -1 }).limit(limit).toArray();
  return docs as unknown as EventDoc[];
}

export async function addClip(videoId: string, timestamp: Date, username?: string, messageId?: string) {
  const col = await getEventsCollection();
  
  // Check if this clip already exists (by messageId if provided)
  if (messageId) {
    const existing = await col.findOne({ videoId, type: "clip", messageId });
    if (existing) {
      return null; // Skip duplicates
    }
  }
  
  const secondsFromStart = await getSecondsFromStart(videoId, timestamp);
  const youtubeUrl = secondsFromStart !== null 
    ? `https://www.youtube.com/watch?v=${videoId}&t=${Math.floor(secondsFromStart)}` 
    : `https://www.youtube.com/watch?v=${videoId}`;
    
  const clipEvent: EventDoc = {
    videoId,
    type: "clip",
    messageId,
    timestamp: timestamp.toISOString(),
    meta: { 
      username,
      secondsFromStart,
      youtubeUrl
    }
  };
  
  await col.insertOne(clipEvent);
  return clipEvent;
}

export async function clearClips(videoId: string) {
  const col = await getEventsCollection();
  const result = await col.deleteMany({ videoId, type: "clip" });
  return result.deletedCount || 0;
}

export async function getClips(videoId: string) {
  const col = await getEventsCollection();
  const docs = await col.find({ videoId, type: "clip" }).sort({ timestamp: 1 }).toArray();
  
  // Format clips for the frontend
  return docs.map(doc => ({
    id: doc._id ? doc._id.toString() : new ObjectId().toString(),
    videoId: doc.videoId,
    timestamp: doc.timestamp,
    username: doc.meta?.username || 'Anonymous',
    secondsFromStart: doc.meta?.secondsFromStart,
    youtubeUrl: doc.meta?.youtubeUrl || `https://youtube.com/watch?v=${videoId}`
  }));
}

async function getSecondsFromStart(videoId: string, clipTime: Date): Promise<number | null> {
  const state = await getState(videoId);
  if (!state?.startTime) return null;
  
  const startTime = new Date(state.startTime);
  return Math.floor((clipTime.getTime() - startTime.getTime()) / 1000);
}
