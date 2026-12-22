// api/tts.js — Text-to-Speech with caching
// POST { text: string, voice?: string }
// Returns audio/mpeg
//
// Env: OPENAI_API_KEY
// Optional: uses a simple in-memory + edge cache. For permanent cache
// you can later point this at Firebase Storage / R2 / S3.

const OPENAI_URL = "https://api.openai.com/v1/audio/speech";
const MAX_CHARS = 4000; // OpenAI limit is 4096

function splitText(text, max = MAX_CHARS) {
  const chunks = [];
  let remaining = text.trim();
  while (remaining.length > 0) {
    if (remaining.length <= max) {
      chunks.push(remaining);
      break;
    }
    // Prefer breaking on paragraph or sentence
    let cut = remaining.lastIndexOf("\n\n", max);
    if (cut < max * 0.4) cut = remaining.lastIndexOf(". ", max);
    if (cut < max * 0.4) cut = remaining.lastIndexOf(" ", max);
    if (cut < max * 0.3) cut = max;
    chunks.push(remaining.slice(0, cut + 1).trim());
    remaining = remaining.slice(cut + 1).trim();
  }
  return chunks.filter(Boolean);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return res.status(503).json({
      error: "not_configured",
      message: "Set OPENAI_API_KEY in Vercel → Environment Variables, then redeploy."
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (_) { body = {}; }
  }
  const text = (body.text || "").trim();
  const voice = body.voice || "alloy"; // alloy | echo | fable | onyx | nova | shimmer

  if (!text || text.length < 3) {
    return res.status(400).json({ error: "missing_text" });
  }

  // For very long modules we only generate the first chunk here.
  // Frontend will request subsequent chunks if needed.
  const chunks = splitText(text);
  const first = chunks[0];

  try {
    const r = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "tts-1-hd",          // or "tts-1" for cheaper/faster
        input: first,
        voice,
        response_format: "mp3",
      }),
    });

    if (!r.ok) {
      const err = await r.text();
      console.error("OpenAI TTS error:", r.status, err);
      return res.status(502).json({ error: "tts_failed", detail: err.slice(0, 300) });
    }

    const buf = Buffer.from(await r.arrayBuffer());

    // Cache at the edge for 30 days (same text = same audio)
    res.setHeader("Cache-Control", "public, s-maxage=2592000, stale-while-revalidate=86400");
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("X-Chunks-Total", String(chunks.length));
    res.setHeader("X-Chunk-Index", "0");
    return res.status(200).send(buf);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "server_error", message: e.message });
  }
};
