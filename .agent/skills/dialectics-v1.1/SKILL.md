# Skill: Dialectics V1.1 Checkpoint
Name: Dialectics V1.1
Description: Instrucciones y estado del proyecto en la versión V1.1 (Audio por frases + Tutor mejorado).

## Resumen
Esta versión marca un hito importante con la implementación del sistema de "Audio por frases" en la sección de Listening y la estabilización del Tutor IA.

## Componentes Clave
1.  **Audio por Frases**:
    -   `geminiService.ts`: `generateMultiSpeakerAudio` para diálogos.
    -   `AITutor.tsx`: `PhraseAudioPlayer` y lógica de reproducción por línea.
2.  **Tutor IA**:
    -   Prompt pedagógico basado en la "Fórmula Dialectics".
    -   TTS integrado en cada mensaje del tutor.

## Cómo volver a esta versión
Si se producen errores en versiones posteriores, revisar el archivo `VERSION_V1.1.md` y restaurar los servicios y componentes principales.
