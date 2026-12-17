import { Db, MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _cadenceMongoClientPromise: Promise<MongoClient> | undefined;
}

const DB_NAME = process.env.MONGODB_DB || "cadence";

async function getMongoDb(): Promise<Db | null> {
  const uri = (process.env.MONGODB_URI || "").trim();
  if (!uri || (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://"))) {
    return null;
  }

  if (!global._cadenceMongoClientPromise) {
    const client = new MongoClient(uri);
    global._cadenceMongoClientPromise = client.connect();
  }
  const connected = await global._cadenceMongoClientPromise;
  return connected.db(DB_NAME);
}

async function verifyOwnerToken(token: string): Promise<string | null> {
  if (!token) return null;
  try {
    const res = await fetch("https://books.gokgok.in/api/auth", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const role = String(data?.user?.role || data?.session?.role || "");
    if (role !== "super_admin") return null;
    return String(data?.user?.email || "owner").toLowerCase();
  } catch {
    return null;
  }
}

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "OPTIONS") return res.status(200).end();

  const auth = String(req.headers.authorization || "");
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  const ownerEmail = await verifyOwnerToken(token);
  if (!ownerEmail) {
    return res.status(401).json({ error: "Owner authentication required" });
  }

  const db = await getMongoDb();
  if (!db) {
    return res.status(503).json({ error: "MONGODB_URI environment variable is not configured" });
  }

  const states = db.collection("cadence_states");

  try {
    if (req.method === "GET") {
      const doc = await states.findOne({ key: ownerEmail }, { projection: { _id: 0 } });
      return res.status(200).json({
        state: doc?.state || null,
        updatedAt: doc?.updatedAt || null,
      });
    }

    if (req.method === "PUT") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      if (!body.state || typeof body.state !== "object") {
        return res.status(400).json({ error: "Missing state payload" });
      }
      const now = new Date().toISOString();
      await states.updateOne(
        { key: ownerEmail },
        { $set: { key: ownerEmail, state: body.state, updatedAt: now } },
        { upsert: true }
      );
      return res.status(200).json({ ok: true, updatedAt: now });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err: any) {
    console.error("Cadence /api/state error:", err);
    return res.status(500).json({ error: err?.message || "Database error" });
  }
}
