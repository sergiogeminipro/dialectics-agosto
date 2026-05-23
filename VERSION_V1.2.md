# Dialectics Idiomas - Versión V1.2

## Fecha: 2026-04-25
## Estado Actual:
- **Tutor IA**: Funcionando con chat y explicaciones pedagógicas.
- **Drill Lab**: Generación de ejercicios gramaticales con 5 formas (afirmativa, negativa, interrogativa, respuesta corta, respuesta larga).
- **Listening (Audio por frases)**: 
  - Generación paralela de audios para cada frase.
  - Reproductor con navegación (Atrás/Siguiente), Repetición y Control de Velocidad (1x/0.75x).
  - Transcript interactivo: clic en frase para reproducir, resaltado visual de la frase actual.
- **Infraestructura**: Integración con Google Gemini (Generative AI Studio) para Texto y TTS (gemini-2.5-flash-preview-tts).

## Instrucciones para volver a esta versión:
Si el usuario solicita volver a la V1.2, se deben restaurar los archivos `services/geminiService.ts` y `components/AITutor.tsx` a su estado actual.

## Mejoras Realizadas:
- Implementación de `PhraseAudioPlayer` en `AITutor.tsx`.
- Optimización de `handleGenListening` para generación paralela.
- Mejora en `GeminiService.ts` para manejar scripts multi-speaker y TTS de alta calidad.
- Corrección de bugs de UI y duplicación de código.
