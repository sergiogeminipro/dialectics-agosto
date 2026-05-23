
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";

export class GeminiService {
  /**
   * Generates a structured grammar drill with 5 forms based on a specific lesson and vocabulary.
   */
  async generateGrammarDrill(lesson: string, vocab: string[], level: string = ""): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Define the structure for a grammar example with broken down parts
    const structuredSentenceSchema = {
      type: Type.OBJECT,
      properties: {
        text: { type: Type.STRING },
        translation: { type: Type.STRING, description: "Traducción exacta de la oración al español." },
        parts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING, description: "Grammar label (e.g., Subject, Verb, Aux)" },
              text: { type: Type.STRING, description: "The segment of the sentence" }
            },
            required: ["label", "text"]
          }
        }
      },
      required: ["text", "parts", "translation"]
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un experto profesor de inglés nativo y diseñador de currículo. 
      Genera un ejercicio de entrenamiento gramatical para la lección: "${lesson}".
      NIVEL DEL ESTUDIANTE: ${level}
      VOCABULARIO SUGERIDO: [${vocab.slice(0, 15).join(", ")}].
      
      INSTRUCCIONES CRÍTICAS DE CALIDAD:
      1. La "Oración Base" (baseSentence) debe ser CORTA, NATURAL y REALISTA. 
      2. Solo usa 1 o 2 palabras del vocabulario sugerido de forma orgánica.
      3. La oración debe ser perfecta para practicar la transformación gramatical (afirmativa, negativa, pregunta, etc) acorde al nivel ${level}.
      4. La "Fórmula" debe describir los componentes lógicos para que el alumno entienda la estructura (ej: [Subject] + [Verb to be] + [Complement]).
      5. IMPORTANTE: En "masterExample", desglosa cada oración en sus partes gramaticales (parts) con etiquetas claras (Subject, Verb, Object, Adverb, etc.) Y proporciona su traducción.

      Debes proporcionar:
      1. La "Fórmula" dividida en sus componentes.
      2. Un ejemplo maestro completo con desglose estructural y traducción.
      3. Al menos 2 "Drills" (oraciones base) para practicar con sus transformaciones exactas.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formulaParts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Componentes de la fórmula gramatical (ej: ['Subject', 'Auxiliary', 'Verb', '...'])"
            },
            masterExample: {
              type: Type.OBJECT,
              properties: {
                affirmative: structuredSentenceSchema,
                negative: structuredSentenceSchema,
                interrogative: structuredSentenceSchema,
                shortAnswer: structuredSentenceSchema,
                longAnswer: structuredSentenceSchema
              },
              required: ["affirmative", "negative", "interrogative", "shortAnswer", "longAnswer"]
            },
            drills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  baseSentence: { type: Type.STRING },
                  affirmative: { type: Type.STRING },
                  negative: { type: Type.STRING },
                  interrogative: { type: Type.STRING },
                  shortAnswer: { type: Type.STRING },
                  longAnswer: { type: Type.STRING }
                },
                required: ["baseSentence", "affirmative", "negative", "interrogative", "shortAnswer", "longAnswer"]
              }
            }
          },
          required: ["formulaParts", "masterExample", "drills"]
        }
      }
    });

    try {
      const cleanText = (response.text || "{}").replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanText);
    } catch (e) {
      console.error("Error parsing drill:", e);
      return null;
    }
  }

  /**
   * Evalúa una transformación gramatical comparándola con la respuesta esperada.
   */
  async evaluateTransformation(userAnswer: string, correctAnswer: string, lessonTitle: string): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un profesor de inglés experto. Evalúa la transformación gramatical del estudiante para la lección "${lessonTitle}".
      ORACIÓN CORRECTA ESPERADA: "${correctAnswer}"
      RESPUESTA DEL ESTUDIANTE: "${userAnswer}"
      
      Reglas:
      1. Si la respuesta es idéntica o el cambio es insignificante (mayúsculas, puntuación), es correcta.
      2. Proporciona siempre la corrección exacta en inglés.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN },
            feedback: { type: Type.STRING },
            correction: { type: Type.STRING }
          },
          required: ["isCorrect", "feedback", "correction"]
        }
      }
    });
    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      return { isCorrect: false, feedback: "No pude evaluar la respuesta.", correction: correctAnswer };
    }
  }

  /**
   * Obtiene una respuesta de chat enriquecida sobre una lección o error.
   */
  async getTutorChatResponse(message: string, context: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Eres un Tutor de Inglés Experto. 
      REGLA DE FONÉTICA CRÍTICA: NO uses símbolos fonéticos internacionales (IPA) como /θɔːt/. 
      Usa ÚNICAMENTE "Fonética para Hispanohablantes" (ej: en lugar de /ˌʌndərˈstænd/, escribe "ander-stánd").
      CONTEXTO ACTUAL: ${context}.
      USUARIO PREGUNTA: "${message}".`,
    });
    return response.text || "Lo siento, no pude procesar tu consulta.";
  }

  /**
   * Genera audio a partir de texto usando Gemini TTS.
   */
  async textToSpeech(text: string): Promise<string | null> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Speak with natural teacher fluency: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (e) {
      return null;
    }
  }

  async generateStory(words: string[], theme: string = "general"): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Convertir array de palabras a string para el prompt
    const vocabList = words.length > 0 ? words.join(", ") : "general vocabulary";

    const prompt = `Actúa como un profesor de inglés creativo.
    Escribe una historia corta (Nivel A2/B1) sobre el tema: "${theme}".
    
    INSTRUCCIÓN OBLIGATORIA:
    Debes integrar de forma natural las siguientes palabras en la historia: ${vocabList}.
    
    La respuesta debe ser un objeto JSON válido con:
    - title: Título en inglés.
    - text: El cuerpo de la historia en inglés (aprox 80-120 palabras).
    - translation: Traducción completa al español.
    - pronunciation: Texto con fonética aproximada para hispanohablantes (ej: "jelóu" para "hello").`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: { 
              title: { type: Type.STRING }, 
              text: { type: Type.STRING }, 
              translation: { type: Type.STRING }, 
              pronunciation: { type: Type.STRING } 
            },
            required: ["title", "text", "translation", "pronunciation"]
          }
        }
      });
      
      const rawText = response.text || "{}";
      const cleanText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanText);
    } catch (e) {
      console.error("Gemini Generate Story Error:", e);
      return null;
    }
  }

  async generateVocabList(source: { type: 'theme' | 'file' | 'url', value: string, mimeType?: string }): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    let contents: any;
    const config: any = {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          words: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                es: { type: Type.STRING },
                pron: { type: Type.STRING, description: "Fonética escrita para que un hispanohablante la lea y suene como inglés nativo (ej: 'house' -> 'jáus'). NO USES símbolos fonéticos internacionales (IPA)." },
                img: { type: Type.STRING, description: "Un solo emoji descriptivo que represente la palabra." }
              },
              required: ["en", "es", "pron", "img"]
            }
          }
        }
      }
    };
    if (source.type === 'theme') contents = `Genera 10 palabras sobre: "${source.value}".`;
    else if (source.type === 'file') contents = { parts: [{ inlineData: { data: source.value, mimeType: source.mimeType || 'application/pdf' } }, { text: `Extrae 10 palabras importantes de este documento.` }] };
    else { contents = `Analiza el contenido del enlace: ${source.value}. Genera 10 palabras relevantes.`; config.tools = [{ googleSearch: {} }]; }
    
    const response = await ai.models.generateContent({ 
      model: source.type === 'url' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview', 
      contents: contents, 
      config: config 
    });
    try { 
      const cleanText = (response.text || "{}").replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanText); 
    } catch (e) { return null; }
  }

  async generateCardImage(word: string, description: string): Promise<string | null> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: `A clear, high-quality, professional 3D educational icon for "${word}". ${description}. Clean white background, vibrant colors, realistic lighting. NO TEXT. High resolution.` }] }
    });
    
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
    }
    return null;
  }

  async generateImageOptions(word: string, customPrompt: string): Promise<string[]> {
    const promises = Array(2).fill(null).map(() => this.generateCardImage(word, customPrompt));
    const results = await Promise.all(promises);
    return results.filter((r): r is string => r !== null);
  }

  async generateListeningExercise(theme: string, vocab: string[], type: string, grammarTopic: string): Promise<any> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const vocabStr = vocab.slice(0, 20).join(", ");

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Genera un ejercicio de comprensión auditiva (listening) en inglés.
      TIPO: ${type} (dialogue, story, or speech).
      TEMA: ${theme}.
      GRAMÁTICA OBJETIVO: ${grammarTopic}.
      
      INSTRUCCIONES DE CONTENIDO:
      1. El texto debe integrar NATURALMENTE el vocabulario sugerido: [${vocabStr}].
      2. IMPORTANTE: El texto debe centrarse en practicar la estructura gramatical: "${grammarTopic}". Usa esta estructura repetidamente.
      3. Las preguntas (quiz) deben evaluar la comprensión de la historia Y el uso de la gramática "${grammarTopic}".
      4. Identifica las palabras clave gramaticales usadas.
      5. Si el TIPO es "dialogue", LOS HABLANTES DEBEN SER OBLIGATORIAMENTE "Joe" (Hombre) y "Jane" (Mujer). Usa estos nombres exactos.
      6. "audioScript" debe ser el guion completo.
      
      El contenido debe ser adecuado para estudiantes de nivel intermedio.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            audioScript: { type: Type.STRING },
            keywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Palabras clave gramaticales encontradas en el texto (ej: is, are, was, going to)" },
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  speaker: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ["speaker", "text"]
              }
            },
            quiz: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  correctIdx: { type: Type.NUMBER }
                },
                required: ["question", "options", "correctIdx"]
              }
            }
          },
          required: ["title", "audioScript", "lines", "quiz", "keywords"]
        }
      }
    });
    try { 
      const cleanText = (response.text || "{}").replace(/```json/g, '').replace(/```/g, '').trim();
      const json = JSON.parse(cleanText); 
      
      if (json.lines && Array.isArray(json.lines)) {
        json.audioScript = json.lines.map((l: any) => `${l.speaker}: ${l.text}`).join('\n');
      }

      return json;
    } catch (e) { return null; }
  }

  async generateMultiSpeakerAudio(script: string): Promise<string | null> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const isDialogue = script.includes('Joe:') && script.includes('Jane:');
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: isDialogue ? `TTS the following conversation between Joe and Jane: ${script}` : script }] }],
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
      });
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (e) { return null; }
  }
}
