const express = require("express");
const { MongoClient } = require("mongodb");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017";
const DB_NAME = process.env.DB_NAME || "compose_demo";

let db;
let notesCollection;

async function connectToMongo() {
  const client = new MongoClient(MONGO_URL);
  await client.connect();

  db = client.db(DB_NAME);
  notesCollection = db.collection("notes");

  // Helpful in dev: confirm the connection is live
  await db.command({ ping: 1 });

  console.log(`Connected to MongoDB at ${MONGO_URL} (db: ${DB_NAME})`);
}

// Health check route (useful for quick testing)
app.get("/health", async (req, res) => {
  try {
    if (!db) return res.status(503).json({ status: "starting" });
    await db.command({ ping: 1 });
    return res.json({ status: "ok" });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
});

// Create a note
app.post("/notes", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "text is required and must be a string" });
    }

    const doc = {
      text: text.trim(),
      createdAt: new Date(),
    };

    const result = await notesCollection.insertOne(doc);

    return res.status(201).json({
      message: "Note created",
      id: result.insertedId,
      note: doc,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Read all notes
app.get("/notes", async (req, res) => {
  try {
    const notes = await notesCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return res.json({ count: notes.length, notes });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Start server only after Mongo connects
connectToMongo()
  .then(() => {
    app.listen(PORT, () => console.log(`API running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });