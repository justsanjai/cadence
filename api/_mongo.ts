import { Db, MongoClient } from "mongodb";

declare global {
  // eslint-disable-next-line no-var
  var _cadenceMongoClientPromise: Promise<MongoClient> | undefined;
}

const DB_NAME = process.env.MONGODB_DB || "cadence";

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (!global._cadenceMongoClientPromise) {
    const client = new MongoClient(uri);
    global._cadenceMongoClientPromise = client.connect();
  }
  const connected = await global._cadenceMongoClientPromise;
  return connected.db(DB_NAME);
}
