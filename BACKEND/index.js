import "dotenv/config";
import express from "express";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 5000;
app.use(express.json({ limit: "16kb" }));

const configured = () => Boolean(process.env.GOOGLE_API_KEY && process.env.ATEVE_API_KEY);
app.get("/health", (req, res) => res.json({ message: "healthy" }));
app.get("/api/health", (req, res) => {
  if (!configured()) return res.status(503).json({ message: "Research API setup pending" });
  return res.json({ message: "healthy" });
});

// Bound public demo usage across both chat routes on this instance.
let requests = [];
let active = 0;
app.post(["/chat", "/api/chat"], async (req, res) => {
  const query = req.body?.query;
  if (typeof query !== "string" || !query.trim() || query.length > 4000) {
    return res.status(400).json({ message: "Enter a question of up to 4000 characters." });
  }
  if (!configured()) return res.status(503).json({ message: "Research API setup pending" });

  const now = Date.now();
  requests = requests.filter(time => now - time < 3600000);
  if (active >= 3 || requests.length >= 60 || requests.filter(time => now - time < 60000).length >= 10) {
    return res.status(429).json({ message: "Demo is busy. Please try again later." });
  }
  requests.push(now);
  active++;
  try {
    const { default: graph } = await import("./graph.js");
    const result = await graph.invoke({
      messages: [{ role: "user", content: query.trim() }],
    }, { recursionLimit: 9 });
    return res.json(result.messages.at(-1).content);
  } catch (error) {
    console.error("Research failed", error.name, error.statusCode);
    return res.status(502).json({ message: "Research failed. Please try again later." });
  } finally {
    active--;
  }
});

app.use(express.static(fileURLToPath(new URL("../FRONTEND/dist/", import.meta.url))));
app.listen(port, () => console.log("Server started at", port));
