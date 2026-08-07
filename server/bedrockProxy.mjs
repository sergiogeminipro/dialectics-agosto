import 'dotenv/config';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dependencyRoots = [
  process.env.BEDROCK_PROXY_NODE_MODULES,
  path.join(os.tmpdir(), 'dialectics-bedrock-deps', 'node_modules'),
  path.join(__dirname, 'node_modules'),
].filter(Boolean);

const loadDependency = (name) => {
  const errors = [];

  for (const root of dependencyRoots) {
    try {
      return require(path.join(root, name));
    } catch (error) {
      errors.push(`${root}: ${error.message}`);
    }
  }

  try {
    return require(name);
  } catch (error) {
    errors.push(`default resolver: ${error.message}`);
  }

  throw new Error(`Could not load dependency "${name}". Run npm install --prefix server or set BEDROCK_PROXY_NODE_MODULES. ${errors.join(' | ')}`);
};

const cors = loadDependency('cors');
const express = loadDependency('express');

// ─── Configuración ───────────────────────────────────────
const port = Number(process.env.AI_PROXY_PORT || process.env.VITE_AI_PROXY_PORT || 8787);
const region = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'us-east-1';
const textModelId = process.env.BEDROCK_TEXT_MODEL_ID || 'us.anthropic.claude-haiku-4-5-20251001-v1:0';
const canvasModelId = process.env.BEDROCK_IMAGE_MODEL_ID || 'amazon.nova-canvas-v1:0';
const bearerToken = process.env.AWS_BEARER_TOKEN_BEDROCK || '';
const hasIAMCredentials = !!(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);

// ─── Decidir modo de autenticación ───────────────────────
// Modo 1: Bearer Token (API Key de Bedrock) — usa fetch con header Authorization
// Modo 2: IAM Credentials (Access Key + Secret) — usa AWS SDK
let bedrock = null;
let InvokeModelCommand = null;

if (hasIAMCredentials) {
  console.log('🔑 Usando autenticación IAM (Access Key + Secret)');
  const bedrockSDK = loadDependency('@aws-sdk/client-bedrock-runtime');
  bedrock = new bedrockSDK.BedrockRuntimeClient({ region });
  InvokeModelCommand = bedrockSDK.InvokeModelCommand;
} else if (bearerToken) {
  console.log('🔑 Usando autenticación Bearer Token (Bedrock API Key)');
} else {
  console.error('⚠️  No se encontraron credenciales AWS. Configura AWS_BEARER_TOKEN_BEDROCK o AWS_ACCESS_KEY_ID + AWS_SECRET_ACCESS_KEY en .env');
}

// ─── Helpers ─────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const textFromClaudeResponse = (parsed) => {
  return (parsed.content || [])
    .filter((part) => part.type === 'text')
    .map((part) => part.text)
    .join('\n')
    .trim();
};

const buildClaudePrompt = (prompt, wantsJson) => {
  if (!wantsJson) return prompt;
  return `${prompt}\n\nDevuelve solo JSON valido. No uses markdown, comentarios, ni texto antes o despues del JSON.`;
};

// ─── Llamada a Bedrock via Bearer Token (fetch) ─────────
const invokeBedrockWithBearer = async (modelId, payload) => {
  const url = `https://bedrock-runtime.${region}.amazonaws.com/model/${encodeURIComponent(modelId)}/invoke`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${bearerToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Bedrock API error ${response.status}: ${errorBody}`);
  }

  return response.json();
};

// ─── Llamada a Bedrock via SDK (IAM) ────────────────────
const invokeBedrockWithSDK = async (modelId, payload) => {
  const response = await bedrock.send(new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(payload),
  }));

  const decoder = new TextDecoder();
  return JSON.parse(decoder.decode(response.body));
};

// ─── Función unificada ──────────────────────────────────
const invokeBedrock = async (modelId, payload) => {
  if (hasIAMCredentials && bedrock) {
    return invokeBedrockWithSDK(modelId, payload);
  } else if (bearerToken) {
    return invokeBedrockWithBearer(modelId, payload);
  } else {
    throw new Error('No AWS credentials configured');
  }
};

// ─── Routes ─────────────────────────────────────────────
app.get('/api/ai/health', (_req, res) => {
  res.json({
    ok: true,
    provider: 'aws-bedrock',
    authMode: hasIAMCredentials ? 'iam' : (bearerToken ? 'bearer-token' : 'none'),
    region,
    textModelId,
  });
});

app.post('/api/ai/text', async (req, res) => {
  try {
    const { prompt, json = false, maxTokens = 2048, temperature = 0.5 } = req.body || {};

    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Missing prompt.' });
      return;
    }

    const payload = {
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: Number(maxTokens),
      temperature: Number(temperature),
      messages: [
        {
          role: 'user',
          content: [{ type: 'text', text: buildClaudePrompt(prompt, Boolean(json)) }],
        },
      ],
    };

    const parsed = await invokeBedrock(textModelId, payload);
    res.json({ text: textFromClaudeResponse(parsed) });
  } catch (error) {
    console.error('Bedrock text error:', error.message);
    res.status(500).json({ error: error.message || 'Bedrock text request failed.' });
  }
});

app.post('/api/ai/tts', async (req, res) => {
  try {
    const { text, voiceId } = req.body || {};

    if (!text || typeof text !== 'string') {
      res.status(400).json({ error: 'Missing text.' });
      return;
    }

    // Polly requiere credenciales IAM — las API Keys de Bedrock no funcionan con Polly.
    // Si no hay credenciales IAM, respondemos con un error claro.
    if (!hasIAMCredentials) {
      console.warn('Polly TTS skipped — no IAM credentials. TTS will be handled by Gemini on the frontend.');
      res.status(501).json({ error: 'Polly requires IAM credentials. TTS not available via Bedrock API Key.' });
      return;
    }

    const { PollyClient, SynthesizeSpeechCommand } = loadDependency('@aws-sdk/client-polly');
    const polly = new PollyClient({ region });

    const response = await polly.send(new SynthesizeSpeechCommand({
      Text: text.slice(0, 2900),
      OutputFormat: 'pcm',
      SampleRate: process.env.POLLY_SAMPLE_RATE || '24000',
      VoiceId: voiceId || process.env.POLLY_VOICE_ID || 'Joanna',
      Engine: process.env.POLLY_ENGINE || 'neural',
    }));

    // Convertir stream a buffer
    const chunks = [];
    if (response.AudioStream) {
      if (typeof response.AudioStream.transformToByteArray === 'function') {
        const bytes = await response.AudioStream.transformToByteArray();
        chunks.push(Buffer.from(bytes));
      } else {
        for await (const chunk of response.AudioStream) {
          chunks.push(Buffer.from(chunk));
        }
      }
    }
    const audio = Buffer.concat(chunks);
    res.json({ audioBase64: audio.toString('base64') });
  } catch (error) {
    console.error('Polly TTS error:', error.message);
    res.status(500).json({ error: error.message || 'Polly TTS request failed.' });
  }
});

app.post('/api/ai/image-options', async (req, res) => {
  if (process.env.BEDROCK_ENABLE_IMAGE_GENERATION !== 'true') {
    res.json({ images: [] });
    return;
  }

  try {
    const { word, prompt } = req.body || {};
    const imagePrompt = String(prompt || `minimalistic educational icon for ${word || 'word'}`).slice(0, 1024);
    const payload = {
      taskType: 'TEXT_IMAGE',
      textToImageParams: {
        text: imagePrompt,
      },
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
    console.error('Bedrock image error:', error.message);
    res.status(500).json({ error: error.message || 'Bedrock image request failed.' });
  }
});

app.listen(port, () => {
  console.log(`\n🚀 Bedrock proxy listening on http://localhost:${port}`);
  console.log(`📋 Text model: ${textModelId}`);
  console.log(`🔑 Auth mode: ${hasIAMCredentials ? 'IAM (Access Key)' : bearerToken ? 'Bearer Token (API Key)' : '❌ NONE'}`);
  console.log(`🌎 Region: ${region}\n`);
});
