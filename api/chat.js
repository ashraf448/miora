/* global process */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const demoPassword = process.env.DEMO_PASSWORD;
  const token = process.env.API_TOKEN;

  if (!token || !demoPassword) {
    return res.status(503).json({ error: "Server not configured" });
  }

  if (req.headers["x-demo-password"] !== demoPassword) {
    return res.status(401).json({ error: "Unauthorized" });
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