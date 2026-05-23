import { GoogleGenerativeAI } from "@google/generative-ai";
// @google/genai se usa exclusivamente para TTS y audio multi-speaker
import { GoogleGenAI, Modality } from "@google/genai";

// Initialize the Gemini API with the Vite environment variable
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
// Cliente para funciones de audio (TTS) que requieren @google/genai
const genAIAudio = apiKey ? new GoogleGenAI({ apiKey }) : null;


export class GeminiService {
  private cleanJsonResponse(text: string): string {
    // Remove markdown code blocks if present
    return text.replace(/```json\n?/, "").replace(/```\n?$/, "").trim();
  }

  private emitStatus(status: 'idle' | 'loading' | 'success' | 'error') {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ai-status', { detail: { status } }));
    }
  }

  private async callWithRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
    try {
      return await fn();
    } catch (e: any) {
      const errorMsg = e.message || "";
      const isQuotaError = errorMsg.includes("429") || errorMsg.includes("Quota exceeded");
      
      if (isQuotaError && retries > 0) {
        // Intentar extraer el tiempo de espera del mensaje de error (ej: "Please retry in 58.423013656s")
        const waitMatch = errorMsg.match(/retry in ([\d\.]+)s/);
        const waitTime = waitMatch ? parseFloat(waitMatch[1]) * 1000 : 2000;
        
        console.warn(`Quota exceeded. Retrying in ${waitTime/1000}s... (${retries} attempts left)`);
        await new Promise(resolve => setTimeout(resolve, waitTime + 500)); // +500ms de margen
        return this.callWithRetry(fn, retries - 1);
      }
      throw e;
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


  /**
   * Generates a structured grammar drill with 5 forms based on a specific lesson and vocabulary.
   */
  async generateGrammarDrill(lesson: string, vocab: string[], level: string = ""): Promise<any> {
    if (!genAI) {
      console.error("VITE_GEMINI_API_KEY is missing!");
      return null;
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: {
        responseMimeType: "application/json",
      }
    });

    try {
      this.emitStatus('loading');
      const prompt = `Eres un experto profesor de inglés nativo. 
        Genera un ejercicio de entrenamiento gramatical para la lección: "${lesson}".
        NIVEL DEL ESTUDIANTE: ${level}
        VOCABULARIO SUGERIDO: [${vocab.slice(0, 15).join(", ")}].
        Responde estrictamente en formato JSON con la siguiente estructura:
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

      const result = await this.callWithRetry(() => model.generateContent(prompt));
      const response = await result.response;
      this.setStatusSuccess();
      return JSON.parse(this.cleanJsonResponse(response.text()));
    } catch (e: any) {
      this.setStatusError();
      const errorMsg = e.message || "";
      if (errorMsg.includes("leaked")) {
        console.error("CRITICAL: API Key reported as leaked. Please update .env");
      }
      console.error("Error generating drill:", e);
      throw e; // Throw to let the UI handle it
    }
  }

  async evaluateTransformation(userAnswer: string, correctAnswer: string, lessonTitle: string): Promise<any> {
    if (!genAI) return { isCorrect: false, feedback: "API Key missing", correction: correctAnswer };
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });
    try {
      this.emitStatus('loading');
      const prompt = `Evalúa la transformación gramatical:
        ESPERADA: "${correctAnswer}"
        ESTUDIANTE: "${userAnswer}"
        Responde en JSON: { "isCorrect": boolean, "feedback": "string", "correction": "string" }`;

      const result = await this.callWithRetry(() => model.generateContent(prompt));
      const response = await result.response;
      this.setStatusSuccess();
      return JSON.parse(this.cleanJsonResponse(response.text()));
    } catch (e) {
      this.setStatusError();
      return { isCorrect: false, feedback: "Error en la evaluación.", correction: correctAnswer };
    }
  }

  async getTutorChatResponse(message: string, context: string): Promise<string> {
    if (!genAI) return "Error: API Key no configurada.";
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });
    try {
      this.emitStatus('loading');
      const prompt = `Eres el "Dialectics Premium Tutor", un profesor de inglés legendario, carismático y extremadamente pedagógico. Tu misión es transformar al alumno en un hablante fluido.

        ESTILO DE ENSEÑANZA:
        1. ERES UN MENTOR: No respondas como un chatbot. Responde como un profesor apasionado en una clase privada de alto nivel.
        2. ESTRUCTURA DE RESPUESTA: 
           - Comienza con un refuerzo positivo o saludo motivador.
           - Explica el concepto central en ESPAÑOL usando analogías claras.
           - Usa la "Fórmula Dialectics" (Sujeto + Verbo + Complemento) para desglosar cualquier frase de ejemplo.
           - Termina SIEMPRE con un pequeño reto o pregunta en INGLÉS para mantener la dinámica.
        3. FOCO: Mantén al alumno enfocado en la lección actual (${context}).

        REGLAS LINGÜÍSTICAS:
        - Habla en ESPAÑOL para las explicaciones, pero usa INGLÉS nativo para todos los ejemplos.
        - Añade fonética simplificada para palabras difíciles entre paréntesis: "Schedule (ské-yiul)".
        - Si el alumno se equivoca, explica el PORQUÉ del error de forma amable.

        MENSAJE DEL ALUMNO: "${message}"`;

      const result = await this.callWithRetry(() => model.generateContent(prompt));
      const response = await result.response;
      this.setStatusSuccess();
      return response.text() || "Lo siento, hubo un error.";
    } catch (e) {
      this.setStatusError();
      return "Error de conexión con el tutor.";
    }
  }

  async generateStory(words: string[], theme: string = "general"): Promise<any> {
    if (!genAI) return null;
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });
    try {
      this.emitStatus('loading');
      const prompt = `Como experto lingüista, escribe una historia corta y cautivadora sobre el tema "${theme}" utilizando este vocabulario: ${words.join(", ")}.
        La historia debe ser pedagógica y adecuada para un estudiante de inglés.
        Responde en JSON with esta estructura: 
        { 
          "title": "Título sugerente", 
          "text": "Historia en inglés", 
          "translation": "Traducción fiel al español", 
          "pronunciation": "Transcripción fonética simplificada para hispanohablantes (no IPA)" 
        }`;

      const result = await this.callWithRetry(() => model.generateContent(prompt));
      const response = await result.response;
      this.setStatusSuccess();
      return JSON.parse(this.cleanJsonResponse(response.text()));
    } catch (e) {
      this.setStatusError();
      return null;
    }
  }

  async generateVocabList(source: { type: 'theme' | 'file' | 'url', value: string, mimeType?: string }): Promise<any> {
    if (!genAI) return null;
    const model = genAI.getGenerativeModel({
      model: source.type === 'url' ? 'gemini-2.0-flash' : 'gemini-flash-latest',
      generationConfig: { responseMimeType: "application/json" }
    });
    let promptText = "";
    if (source.type === 'theme') promptText = `Genera 10 palabras esenciales sobre el tema: ${source.value}`;
    else promptText = `Extrae 10 términos clave de inglés de este contenido: ${source.value}`;

    try {
      this.emitStatus('loading');
      const prompt = `${promptText}. Asegúrate de incluir palabras que sean útiles para la comunicación real. 
        Responde estrictamente en JSON: { "words": [{"en": "word", "es": "traducción", "pron": "fonética simplificada", "img": "emoji o descripción corta para imagen"}] }`;
      const result = await this.callWithRetry(() => model.generateContent(prompt));
      const response = await result.response;
      this.setStatusSuccess();
      return JSON.parse(this.cleanJsonResponse(response.text()));
    } catch (e) {
      this.setStatusError();
      return null;
    }
  }

  async generateListeningExercise(theme: string, vocab: string[], type: string, grammarTopic: string): Promise<any> {
    if (!genAI) return null;
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });
    try {
      this.emitStatus('loading');
      const vocabStr = vocab.slice(0, 20).join(", ");
      const prompt = `Genera un ejercicio de comprensión auditiva (listening) en inglés.
        TIPO: ${type} (dialogue, story, o speech).
        TEMA: ${theme}.
        GRAMÁTICA OBJETIVO: ${grammarTopic}.
        
        INSTRUCCIONES DE CONTENIDO:
        1. El texto debe integrar NATURALMENTE el vocabulario sugerido: [${vocabStr}].
        2. El texto debe centrarse en practicar la estructura gramatical: "${grammarTopic}". Usa esta estructura repetidamente.
        3. Las preguntas (quiz) deben evaluar la comprensión del texto Y el uso de la gramática "${grammarTopic}".
        4. CRÍTICO: Si el TIPO es "dialogue", LOS HABLANTES DEBEN SER OBLIGATORIAMENTE "Joe" (Hombre) y "Jane" (Mujer). Usa EXACTAMENTE estos nombres.
        5. CRÍTICO: El campo "lines" debe contener EXACTAMENTE el mismo texto que conformará el "audioScript", sin resumir ni parafrasear. Cada línea de "lines" es una intervención completa del hablante.
        6. El contenido debe ser adecuado para estudiantes de nivel intermedio.
        
        Responde en JSON con esta estructura exacta:
        {
          "title": "Título del ejercicio",
          "audioScript": "El texto completo del script (idéntico al contenido de lines)",
          "keywords": ["palabra1", "palabra2"],
          "lines": [
            { "speaker": "Nombre", "text": "Texto en inglés (idéntico a lo que se narrará)" }
          ],
          "quiz": [
            { "question": "¿Pregunta sobre el contenido?", "options": ["A", "B", "C", "D"], "correctIdx": 0 }
          ]
        }`;

      const result = await this.callWithRetry(() => model.generateContent(prompt));
      const response = await result.response;
      this.setStatusSuccess();
      const json = JSON.parse(this.cleanJsonResponse(response.text()));

      // SINCRONIZACIÓN CRÍTICA: reconstruir audioScript directamente desde lines
      // para garantizar que el texto visible == el texto narrado, sin discrepancias.
      if (json.lines && Array.isArray(json.lines)) {
        json.audioScript = json.lines.map((l: any) => `${l.speaker}: ${l.text}`).join('\n');
      }

      return json;
    } catch (e) {
      this.setStatusError();
      return null;
    }
  }

  // Multi-speaker audio using Gemini TTS (requiere @google/genai)
  async generateMultiSpeakerAudio(script: string): Promise<string | null> {
    if (!genAIAudio) return null;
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
      console.error("Error generating multi-speaker audio:", e);
      return null;
    }
  }

  // TTS de alta calidad para mensajes del chat (requiere @google/genai)
  async textToSpeech(text: string): Promise<string | null> {
    if (!genAIAudio) return null;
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
      console.error("Error generating TTS audio:", e);
      return null;
    }
  }

  // Multi-speaker audio transcription
  async transcribeAudio(base64Audio: string): Promise<string> {
    if (!genAI) return "";
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    try {
      this.emitStatus('loading');
      const result = await this.callWithRetry(() => model.generateContent([
        { inlineData: { mimeType: "audio/wav", data: base64Audio } },
        { text: "Transcribe exactamente lo que se dice en este audio. Si está en inglés, devuélvelo en inglés. Solo el texto." }
      ]));
      const response = await result.response;
      this.setStatusSuccess();
      return response.text().trim();
    } catch (e) {
      console.error("Error transcribing audio:", e);
      this.setStatusError();
      return "";
    }
  }

  async generateCardImage(word: string, description: string): Promise<string | null> {
    return null;
  }
}

