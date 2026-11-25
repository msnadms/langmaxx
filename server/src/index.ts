import express from "express";
import Anthropic from "@anthropic-ai/sdk";

const app = express();
app.use(express.json());

const client = new Anthropic();

const SYSTEM_PROMPT = "You are a friendly conversation partner.";

// POST /api/chat  { messages: MessageParam[] }  -> streams plain text
app.post("/api/chat", async (req, res) => {
  const messages: Anthropic.MessageParam[] = req.body.messages ?? [];

  res.setHeader("Content-Type", "text/plain; charset=utf-8");

  try {
    const stream = client.messages.stream({
      model: "claude-haiku-5-5",
      max_tokens: 64000,
      output_config: { effort: "low" },
      system: SYSTEM_PROMPT,
      messages,
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        res.write(event.delta.text);
      }
    }
    res.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500);
    res.end("\n[error talking to the model]");
  }
});

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, () => console.log(`server listening on http://localhost:${PORT}`));
