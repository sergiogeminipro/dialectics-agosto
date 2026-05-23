# Skill: Dialectics V1.2

Esta skill contiene las instrucciones para mantener y restaurar la versión V1.2 del proyecto Dialectics Idiomas.

## Características de la V1.2:
1. **Audio por Frases**: El listening genera archivos de audio separados por frase usando `Promise.all` para mayor velocidad.
2. **Reproductor Avanzado**: Incluye botones de Anterior/Siguiente, Repetir y Control de Velocidad (Normal/Lento).
3. **Interactividad**: Hacer clic en el texto del transcript reproduce el audio de esa frase específica.
4. **Tutor Legendario**: Persona de mentor carismático que usa la "Fórmula Dialectics" (`[Sujeto] + [Verbo] + [Complemento]`).
5. **TTS Bilingüe**: Configuración de voz para que suene natural tanto en inglés como en español.

## Archivos Clave:
- `g:\IDEAS DE PROYECTOS\DIALECTICS IDIOMAS ABRIL\services\geminiService.ts`
- `g:\IDEAS DE PROYECTOS\DIALECTICS IDIOMAS ABRIL\components\AITutor.tsx`

## Cómo Restaurar:
Si el usuario dice "Vuelve a la V1.2", busca los respaldos o asegúrate de que el código actual coincida con la lógica de audio por frases y el componente `PhraseAudioPlayer`.
