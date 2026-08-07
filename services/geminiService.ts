import { GoogleGenerativeAI } from "@google/generative-ai";
import { GoogleGenAI, Modality } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY || "";
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
const genAIAudio = apiKey ? new GoogleGenAI({ apiKey }) : null;

type SourceInput = {
  type: 'theme' | 'file' | 'url';
  value: string;
  mimeType?: string;
};

type AIStatus = 'idle' | 'loading' | 'success' | 'error';

type TextRequestOptions = {
  json?: boolean;
  maxTokens?: number;
  temperature?: number;
};

const AI_API_BASE = import.meta.env.VITE_AI_API_BASE || '/api/ai';

/**
 * Bedrock-backed implementation that preserves the old GeminiService API.
 * Keeping this class name avoids changing the rest of the app while this branch
 * experiments with AWS Bedrock models.
 */
export class GeminiService {
  private cleanJsonResponse(text: string): string {
    return text
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
  }

  private emitStatus(status: AIStatus) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ai-status', { detail: { status } }));
    }
  }

  private setStatusSuccess() {
    this.emitStatus('success');
    setTimeout(() => this.emitStatus('idle'), 2000);
  }

  private setStatusError() {
    this.emitStatus('error');
    setTimeout(() => this.emitStatus('idle'), 3000);
  }

  private async post<T>(path: string, body: unknown): Promise<T> {
    const response = await fetch(`${AI_API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `AI proxy error ${response.status}`);
    }

    return response.json();
  }

  private async generateText(prompt: string, options: TextRequestOptions = {}): Promise<string> {
    const result = await this.post<{ text: string }>('/text', {
      prompt,
      json: options.json ?? false,
      maxTokens: options.maxTokens,
      temperature: options.temperature,
    });

    return result.text;
  }

  private async generateJson<T>(prompt: string, options: TextRequestOptions = {}): Promise<T> {
    const text = await this.generateText(prompt, { ...options, json: true });
    return JSON.parse(this.cleanJsonResponse(text)) as T;
  }

  async generateGrammarDrill(lesson: string, vocab: string[], level: string = ""): Promise<any> {
    try {
      this.emitStatus('loading');
      const prompt = `Eres un experto profesor de ingles nativo.
Genera un ejercicio de entrenamiento gramatical para la leccion: "${lesson}".
NIVEL DEL ESTUDIANTE: ${level}
VOCABULARIO SUGERIDO: [${vocab.slice(0, 15).join(", ")}].

INSTRUCCIONES CRÍTICAS:
1. La oración base ("baseSentence") DEBE ser una oración completa y coherente (mínimo de 4 a 5 palabras, conteniendo sujeto, verbo y predicado). Queda TERMINANTEMENTE PROHIBIDO generar fragmentos cortos de 2 o 3 palabras como "the president", "my father", "some water" o "the dog".
2. Cada "baseSentence" y sus transformaciones deben integrar de forma natural, correcta y gramatical al menos una palabra del VOCABULARIO SUGERIDO proporcionado.
3. Asegura que las transformaciones (affirmative, negative, interrogative, shortAnswer, longAnswer) sean gramaticalmente perfectas y sigan estrictamente las reglas de la lección: "${lesson}".

Responde estrictamente en JSON valido con esta estructura:
{
  "formulaParts": ["string"],
  "masterExample": {
    "affirmative": { "text": "string", "translation": "string", "parts": [{"label": "string", "text": "string"}] },
    "negative": { "text": "string", "translation": "string" },
    "interrogative": { "text": "string", "translation": "string" },
    "shortAnswer": { "text": "string", "translation": "string" },
    "longAnswer": { "text": "string", "translation": "string" }
  },
  "drills": [
    { "baseSentence": "string", "affirmative": "string", "negative": "string", "interrogative": "string", "shortAnswer": "string", "longAnswer": "string" }
  ]
}`;

      const data = await this.generateJson<any>(prompt, { maxTokens: 3500, temperature: 0.45 });
      this.setStatusSuccess();
      return data;
    } catch (e) {
      this.setStatusError();
      console.error("Error generating drill with Bedrock:", e);
      throw e;
    }
  }

  async evaluateTransformation(userAnswer: string, correctAnswer: string, lessonTitle: string): Promise<any> {
    try {
      this.emitStatus('loading');
      const prompt = `Evalua la transformacion gramatical de la leccion "${lessonTitle}".
ESPERADA: "${correctAnswer}"
ESTUDIANTE: "${userAnswer}"
Responde solo JSON valido: { "isCorrect": boolean, "feedback": "string", "correction": "string" }`;

      const data = await this.generateJson<any>(prompt, { maxTokens: 700, temperature: 0.2 });
      this.setStatusSuccess();
      return data;
    } catch (e) {
      this.setStatusError();
      return { isCorrect: false, feedback: "Error en la evaluacion.", correction: correctAnswer };
    }
  }

  async getTutorChatResponse(message: string, context: string): Promise<string> {
    try {
      this.emitStatus('loading');
      const prompt = `Eres el "Dialectics Premium Tutor", un profesor de ingles legendario, carismatico y extremadamente pedagogico. Tu mision es transformar al alumno en un hablante fluido.

ESTILO DE ENSENANZA:
1. ERES UN MENTOR: No respondas como chatbot. Responde como profesor apasionado en una clase privada de alto nivel.
2. ESTRUCTURA:
   - Comienza con un refuerzo positivo o saludo motivador.
   - Explica el concepto central en ESPANOL con analogias claras.
   - Usa la "Formula Dialectics" (Sujeto + Verbo + Complemento) para desglosar ejemplos.
   - Termina con un pequeno reto o pregunta en INGLES.
3. FOCO: Mantiene al alumno enfocado en la leccion actual (${context}).

REGLAS:
- Habla en ESPANOL para explicar, pero usa INGLES nativo para ejemplos.
- Anade fonetica simplificada para palabras dificiles entre parentesis.
- Si el alumno se equivoca, explica el porque con amabilidad.

MENSAJE DEL ALUMNO: "${message}"`;

      const text = await this.generateText(prompt, { maxTokens: 1800, temperature: 0.65 });
      this.setStatusSuccess();
      return text || "Lo siento, hubo un error.";
    } catch (e) {
      this.setStatusError();
      console.error("Error getting tutor response with Bedrock:", e);
      return "Error de conexion con el tutor Bedrock.";
    }
  }

  async generateStory(words: string[], theme: string = "general"): Promise<any> {
    try {
      this.emitStatus('loading');
      const prompt = `Como experto linguista, escribe una historia corta y cautivadora sobre el tema "${theme}" usando este vocabulario: ${words.join(", ")}.
La historia debe ser pedagogica y adecuada para un estudiante de ingles.
Responde solo JSON valido:
{
  "title": "Titulo sugerente",
  "text": "Historia en ingles",
  "translation": "Traduccion fiel al espanol",
  "pronunciation": "Transcripcion fonetica simplificada para hispanohablantes, no IPA"
}`;

      const data = await this.generateJson<any>(prompt, { maxTokens: 2200, temperature: 0.75 });
      this.setStatusSuccess();
      return data;
    } catch (e) {
      this.setStatusError();
      console.error("Error generating story with Bedrock:", e);
      return null;
    }
  }

  async generateVocabList(source: SourceInput): Promise<any> {
    try {
      this.emitStatus('loading');
      const promptText = source.type === 'theme'
        ? `Genera 10 palabras esenciales sobre el tema: ${source.value}`
        : `Extrae 10 terminos clave de ingles de este contenido: ${source.value}`;

      const prompt = `${promptText}.
Asegurate de incluir palabras utiles para la comunicacion real.
Responde solo JSON valido:
{ "words": [{"en": "word", "es": "traduccion", "pron": "fonetica simplificada", "img": "emoji o descripcion corta para imagen"}] }`;

      const data = await this.generateJson<any>(prompt, { maxTokens: 1800, temperature: 0.4 });
      this.setStatusSuccess();
      return data;
    } catch (e) {
      this.setStatusError();
      console.error("Error generating vocab with Bedrock:", e);
      return null;
    }
  }

  async generateListeningExercise(theme: string, vocab: string[], type: string, grammarTopic: string): Promise<any> {
    try {
      this.emitStatus('loading');
      const vocabStr = vocab.slice(0, 20).join(", ");
      const prompt = `Genera un ejercicio de comprension auditiva (listening) en ingles.
TIPO: ${type} (dialogue, story, o speech).
TEMA: ${theme}.
GRAMATICA OBJETIVO: ${grammarTopic}.

INSTRUCCIONES:
1. Integra naturalmente el vocabulario sugerido: [${vocabStr}].
2. Practica repetidamente la estructura gramatical: "${grammarTopic}".
3. Las preguntas deben evaluar comprension y uso de la gramatica.
4. Si el tipo es "dialogue", los hablantes deben ser exactamente "Joe" y "Jane".
5. El campo "lines" debe contener exactamente el mismo texto que conformara "audioScript".
6. Nivel intermedio.

Responde solo JSON valido:
{
  "title": "Titulo del ejercicio",
  "audioScript": "El texto completo del script",
  "keywords": ["palabra1", "palabra2"],
  "lines": [
    { "speaker": "Nombre", "text": "Texto en ingles" }
  ],
  "quiz": [
    { "question": "Pregunta sobre el contenido", "options": ["A", "B", "C", "D"], "correctIdx": 0 }
  ]
}`;

      const json = await this.generateJson<any>(prompt, { maxTokens: 3000, temperature: 0.55 });
      if (json.lines && Array.isArray(json.lines)) {
        json.audioScript = json.lines.map((line: any) => `${line.speaker}: ${line.text}`).join('\n');
      }
      this.setStatusSuccess();
      return json;
    } catch (e) {
      this.setStatusError();
      console.error("Error generating listening exercise with Bedrock:", e);
      return null;
    }
  }

  // Cache para evitar llamadas repetidas cuando Polly no está disponible
  private ttsAvailable: boolean | null = null;

  private async checkTtsAvailable(): Promise<boolean> {
    if (this.ttsAvailable !== null) return this.ttsAvailable;
    try {
      const resp = await fetch(`${AI_API_BASE}/health`);
      if (!resp.ok) { this.ttsAvailable = false; return false; }
      const data = await resp.json();
      // Polly solo funciona con IAM credentials, no con Bearer Token
      this.ttsAvailable = data.authMode === 'iam';
      if (!this.ttsAvailable) {
        console.info('TTS via Polly no disponible (auth mode: %s).', data.authMode);
      }
      return this.ttsAvailable;
    } catch {
      this.ttsAvailable = false;
      return false;
    }
  }

  async generateMultiSpeakerAudio(script: string): Promise<string | null> {
    if (genAIAudio) {
      const isDialogue = script.includes('Joe:') || script.includes('Jane:');
      try {
        const response = await genAIAudio.models.generateContent({
          model: "gemini-2.5-flash-preview-tts",
          contents: [{
            parts: [{
              text: isDialogue
                ? `NARRATE THE FOLLOWING DIALOGUE VERBATIM. DO NOT ADD, REMOVE, OR CHANGE ANY WORDS. USE THE ASSIGNED VOICES FOR Joe AND Jane.\n\n${script}`
                : `NARRATE THE FOLLOWING TEXT VERBATIM. DO NOT ADD, REMOVE, OR CHANGE ANY WORDS.\n\n${script}`
            }]
          }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: isDialogue ? {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  { speaker: 'Joe', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
                  { speaker: 'Jane', voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } }
                ]
              }
            } : {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
            }
          }
        } as any);
        return (response as any).candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      } catch (e) {
        console.error("Google Gemini TTS failed, falling back to Polly proxy:", e);
      }
    }

    if (!(await this.checkTtsAvailable())) return null;
    try {
      const result = await this.post<{ audioBase64: string }>('/tts', {
        text: script,
        voiceId: import.meta.env.VITE_POLLY_LISTENING_VOICE_ID,
      });
      return result.audioBase64 || null;
    } catch (e) {
      console.warn("Polly TTS failed, browser fallback will be used:", (e as Error).message);
      this.ttsAvailable = false;
      return null;
    }
  }

  async textToSpeech(text: string): Promise<string | null> {
    if (genAIAudio) {
      try {
        const response = await genAIAudio.models.generateContent({
          model: "gemini-2.5-flash-preview-tts",
          contents: [{ 
            parts: [{ 
              text: `You are a professional bilingual English teacher. Read the following text naturally, respecting the language of each sentence. If it's Spanish, speak like a native Spanish speaker. If it's English, speak like a native English speaker. Maintain a clear, pedagogical and encouraging tone: ${text}` 
            }] 
          }],
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' }
              }
            }
          }
        } as any);
        return (response as any).candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
      } catch (e) {
        console.error("Google Gemini single TTS failed, falling back to Polly proxy:", e);
      }
    }

    if (!(await this.checkTtsAvailable())) return null;
    try {
      const result = await this.post<{ audioBase64: string }>('/tts', {
        text,
        voiceId: import.meta.env.VITE_POLLY_TUTOR_VOICE_ID,
      });
      return result.audioBase64 || null;
    } catch (e) {
      console.warn("Polly TTS failed, browser fallback will be used:", (e as Error).message);
      this.ttsAvailable = false;
      return null;
    }
  }

  async transcribeAudio(base64Audio: string): Promise<string> {
    if (!genAI) return "";
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    try {
      this.emitStatus('loading');
      const result = await model.generateContent([
        { inlineData: { mimeType: "audio/wav", data: base64Audio } },
        { text: "Transcribe exactamente lo que se dice en este audio. Si está en inglés, devuélvelo en inglés. Solo el texto." }
      ]);
      const response = await result.response;
      this.setStatusSuccess();
      return response.text().trim();
    } catch (e) {
      console.error("Error transcribing audio:", e);
      this.setStatusError();
      return "";
    }
  }

  async generateImageOptions(word: string, prompt: string): Promise<string[]> {
    try {
      const result = await this.post<{ images: string[] }>('/image-options', { word, prompt });
      return result.images || [];
    } catch (e) {
      console.error("Error generating image options with Bedrock:", e);
      return [];
    }
  }

  async generateCardImage(_word: string, _description: string): Promise<string | null> {
    return null;
  }
}
