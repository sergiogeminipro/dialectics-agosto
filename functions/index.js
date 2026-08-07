const { onRequest } = require("firebase-functions/v2/https");
const express = require("express");
const cors = require("cors");
const { BedrockRuntimeClient, InvokeModelCommand } = require("@aws-sdk/client-bedrock-runtime");

// ─── Configuración ───────────────────────────────────────
// We use process.env for variables, but in Firebase Functions,
// you should set them via `firebase functions:config:set` or use Google Cloud Secret Manager.
// We'll fall back to process.env if available, but ideally use `functions.config()`.
const region = process.env.AWS_REGION || "us-east-1";
const textModelId = process.env.BEDROCK_TEXT_MODEL_ID || "us.anthropic.claude-haiku-4-5-20251001-v1:0";
const canvasModelId = process.env.BEDROCK_IMAGE_MODEL_ID || "amazon.nova-canvas-v1:0";
const bearerToken = process.env.AWS_BEARER_TOKEN_BEDROCK || "";
const hasIAMCredentials = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

let bedrock = null;
if (hasIAMCredentials) {
  bedrock = new BedrockRuntimeClient({ region });
}

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: "10mb" }));

const textFromClaudeResponse = (parsed) => {
  return (parsed.content || [])
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();
};

const buildClaudePrompt = (prompt, wantsJson) => {
  if (!wantsJson) return prompt;
  return `${prompt}\n\nDevuelve solo JSON valido. No uses markdown, comentarios, ni texto antes o despues del JSON.`;
};

const invokeBedrockWithBearer = async (modelId, payload) => {
  const url = `https://bedrock-runtime.${region}.amazonaws.com/model/${encodeURIComponent(modelId)}/invoke`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${bearerToken}`,
      "Content-Type": "application/json",
      "Accept": "application/json",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Bedrock API error ${response.status}: ${errorBody}`);
  }
  return response.json();
};

const invokeBedrockWithSDK = async (modelId, payload) => {
  const response = await bedrock.send(new InvokeModelCommand({
    modelId,
    contentType: "application/json",
    accept: "application/json",
    body: JSON.stringify(payload),
  }));
  const decoder = new TextDecoder();
  return JSON.parse(decoder.decode(response.body));
};

const invokeBedrock = async (modelId, payload) => {
  if (hasIAMCredentials && bedrock) {
    return invokeBedrockWithSDK(modelId, payload);
  } else if (bearerToken) {
    return invokeBedrockWithBearer(modelId, payload);
  } else {
    throw new Error("No AWS credentials configured in the Cloud Function environment.");
  }
};

app.get("/api/ai/health", (req, res) => {
  res.json({
    ok: true,
    provider: "aws-bedrock",
    authMode: hasIAMCredentials ? "iam" : (bearerToken ? "bearer-token" : "none"),
    region,
    textModelId,
  });
});

app.post("/api/ai/text", async (req, res) => {
  try {
    const { prompt, json = false, maxTokens = 2048, temperature = 0.5 } = req.body || {};
    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "Missing prompt." });
      return;
    }
    const payload = {
      anthropic_version: "bedrock-2023-05-31",
      max_tokens: Number(maxTokens),
      temperature: Number(temperature),
      messages: [
        {
          role: "user",
          content: [{ type: "text", text: buildClaudePrompt(prompt, Boolean(json)) }],
        },
      ],
    };
    const parsed = await invokeBedrock(textModelId, payload);
    res.json({ text: textFromClaudeResponse(parsed) });
  } catch (error) {
    console.error("Bedrock text error:", error.message);
    res.status(500).json({ error: error.message || "Bedrock text request failed." });
  }
});

app.post("/api/ai/image-options", async (req, res) => {
  if (process.env.BEDROCK_ENABLE_IMAGE_GENERATION !== "true") {
    res.json({ images: [] });
    return;
  }
  try {
    const { word, prompt } = req.body || {};
    const imagePrompt = String(prompt || `minimalistic educational icon for ${word || 'word'}`).slice(0, 1024);
    const payload = {
      taskType: "TEXT_IMAGE",
      textToImageParams: { text: imagePrompt },
      imageGenerationConfig: {
        numberOfImages: 3,
        height: 512,
        width: 512,
        cfgScale: 6.5,
        seed: Math.floor(Math.random() * 858993459),
      },
    };
    const parsed = await invokeBedrock(canvasModelId, payload);
    const images = (parsed.images || []).map((base64) => `data:image/png;base64,${base64}`);
    res.json({ images });
  } catch (error) {
    console.error("Bedrock image error:", error.message);
    res.status(500).json({ error: error.message || "Bedrock image request failed." });
  }
});

// Since the client asks for TTS but falls back to Google, we can leave the route here
// to prevent 404s, even though it will return an error if Polly SDK isn't available.
app.post("/api/ai/tts", async (req, res) => {
  res.status(501).json({ error: "Polly TTS not supported in this Cloud Function implementation. Frontend will fallback to Google TTS." });
});

// Expose Express API as a single Cloud Function:
// The client calls `/api/ai/text`. We will configure Firebase rewrites to map `/api/ai/**` to `api`.
// The function name is `api`, so the paths will be relative inside Express.
exports.bedrockapi = onRequest(app);
