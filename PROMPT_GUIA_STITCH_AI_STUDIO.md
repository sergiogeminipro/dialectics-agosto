# PROMPT MAESTRO DE RECONSTRUCCIÓN TOTAL - DIALECTICS IDIOMAS

> **Instrucción para la IA:** Los archivos que te adjunto son el **esqueleto funcional** de Dialectics Idiomas. Tu objetivo es actuar como un Arquitecto Senior y Desarrollador Full-Stack para **reconstruir, rediseñar y expandir** esta aplicación hasta su versión completa y premium, utilizando este esqueleto como base lógica innegociable.

---

## 1. MISIÓN: DE ESQUELETO A PRODUCTO PREMIUM
Los archivos proporcionados contienen la lógica crítica de sincronización, IA y base de datos. Debes generar todo el código necesario (Componentes, CSS, Hooks, Utilities) para que la aplicación sea una plataforma de aprendizaje de idiomas de clase mundial, similar en fluidez a Duolingo pero con el diseño minimalista de Apple.

---

## 2. ARQUITECTURA TÉCNICA PROFUNDA

### A. Gestión de Estado Global (The Skeleton)
- **`App.tsx`**: Controla el `GlobalViewState`. Los estados deben incluir: `landing`, `auth`, `hub`, `module-selection`, `tutor-mode`, `pricing`, `profile`.
- **Contextos**: Debes mantener y expandir `AuthContext` (Firebase) y `AppContext` (Datos del usuario y progreso).

### B. Sistema de Repetición Espaciada (SRS)
- La lógica reside en el objeto `SRSItem` dentro de cada módulo.
- **Algoritmo:** Debes implementar una versión del SM-2 para calcular el `nextReview` basado en la calidad de la respuesta (1-5).
- **Replicación:** Si un archivo de módulo falta, debes ser capaz de generar la estructura de datos necesaria para que el sistema de repaso funcione.

### C. El Motor de IA (Gemini 1.5)
- **Prompt Engineering Interno:** El tutor no solo "chatea". Debe seguir instrucciones invisibles:
  - *Personaje:* Tutor empático, experto en pedagogía.
  - *Corrección:* No interrumpas el flujo, pero subraya errores gramaticales al final de cada turno.
  - *Evaluación:* Al terminar una sesión, genera un JSON con el XP ganado y las palabras nuevas detectadas.

---

## 3. ESPECIFICACIONES DE DISEÑO (APPLE-LIKE / AIRBNB)
No aceptes diseños genéricos. La reconstrucción debe incluir:
- **Glassmorphism:** Uso de `backdrop-filter: blur()` en modales y navegación.
- **Tipografía Dinámica:** Uso de escalas tipográficas modernas (Plus Jakarta Sans).
- **Feedback Háptico Visual:** Animaciones de entrada/salida (Framer Motion) para cada cambio de vista.
- **Dark Mode Nativo:** Implementación completa en Tailwind 4 usando variables CSS para consistencia.

---

## 4. FUNCIONALIDADES A REPLICAR Y EXPANDIR

### 1. El Hub de Usuario (Dashboard)
- **Heatmap de 28 días:** Visualización clara de la consistencia.
- **Progreso por Módulos:** Tarjetas interactivas que muestran % de completado y nivel de dominio.

### 2. Modos de Tutoría IA
- **Drill Mode:** Generación dinámica de ejercicios de "traducción inversa" y "completar huecos".
- **Live Mode:** Simulación de situaciones reales (ej: "Pedir un café en Londres").
- **Listening Mode:** Uso de la API de texto a voz para entrenar el oído.

### 3. Monetización y Stripe
- **Paywall Inteligente:** Bloqueo de funciones "Premium" (IA ilimitada, módulos C1-C2).
- **Trial de 7 días:** Lógica de suscripción automática que debe estar reflejada en el Perfil.

---

## 5. INSTRUCCIONES DE EJECUCIÓN PARA TI (LA IA)
1. **Analiza el Esqueleto:** Lee primero `services/firestoreService.ts` y `components/AITutor.tsx`. Esa es la "verdad" de cómo fluyen los datos.
2. **Genera Componentes Faltantes:** Si el esqueleto menciona un componente (ej: `WordCard`), créalo con diseño premium si no está presente.
3. **Manten la Integridad:** No borres funciones de guardado en Firestore. El usuario no debe perder su progreso al cambiar de diseño.
4. **Optimiza:** Usa React Suspense y Lazy loading para que la app vuele.

---

## 6. ESTRUCTURA DE DATOS A REPLICAR (FIRESTORE)
Asegúrate de que cualquier componente nuevo que crees use estas rutas:
- `users/{uid}/data/stats`: { xp, streak, level, lastActive }
- `users/{uid}/data/profile`: { name, targetLanguage, nativeLanguage, photoURL }
- `users/{uid}/modules/{mId}`: { progress, words: SRSItem[], completedSessions }
