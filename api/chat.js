/* global process */
const DAILY_LIMIT = 100;
// shortcut: counts live in memory per serverless instance, so the limit is approximate and resets on cold starts; upgrade to Vercel KV/Upstash for a hard limit.
const usage = new Map();

function overLimit(ip) {
  const day = new Date().toISOString().slice(0, 10);
  const entry = usage.get(ip);
  if (!entry || entry.day !== day) {
    usage.set(ip, { day, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > DAILY_LIMIT;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.API_TOKEN;

  if (!token) {
    return res.status(503).json({ error: "Server not configured" });
  }

  const { question, session_id } = req.body || {};

  if (
    typeof question !== "string" ||
    !question.trim() ||
    question.length > 800 ||
    typeof session_id !== "string" ||
    session_id.length > 100
  ) {
    return res.status(400).json({ error: "Invalid request" });
  }

  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  if (overLimit(ip)) {
    return res.status(429).json({ error: "Daily limit reached" });
  }

  try {
    const response = await fetch(
      "https://therapisto-ai.vercel.app/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question, session_id }),
      }
    );

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch {
    return res.status(502).json({
      error: "AI service unavailable",
    });
  }
}