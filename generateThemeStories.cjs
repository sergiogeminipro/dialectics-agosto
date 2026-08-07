const fs = require('fs');
const xlsx = require('xlsx');

const API_KEY = 'AIzaSyDIFfdZDYreZInP83iKlgRW6DCU9xTfyz8'; // From .env
const EXCEL_FILE = 'Vocabulario por tematica.xlsx';
const OUTPUT_EXCEL = 'historias_tematicas_generadas.xlsx';
const PROGRESS_FILE = 'data/stories_progress.json';

const MODEL_NAME = 'gemini-flash-lite-latest';

async function generateStoriesForCategory(categoryName, words) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;
    
    const prompt = `Eres un creador de contenido experto para estudiantes de inglés. Tu tarea es escribir 10 historias cortas y muy entretenidas sobre el tema: "${categoryName}".

REGLAS ESTRICTAS:
1. Debes generar EXACTAMENTE 10 historias.
2. Cada historia DEBE tener al menos 3 párrafos de longitud. ¡No hagas historias de un solo párrafo! Deben ser historias bien estructuradas, no frases sueltas.
3. Debes incluir y usar naturalmente la mayor cantidad posible de estas palabras en inglés dentro de los textos:
[${words.join(', ')}]
4. Proporciona la pronunciación figurada simplificada (para un hispanohablante) de todo el texto de la historia, no solo de las palabras.
5. Proporciona la traducción completa y fiel al español de toda la historia.
6. MUY IMPORTANTE: NO uses asteriscos (**), ni negritas, ni comillas, ni mayúsculas para resaltar las palabras del vocabulario que incluiste. Incorpóralas de forma completamente invisible y natural en el texto plano.

Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta:
{
  "stories": [
    {
      "Title": "Título de la historia en inglés",
      "Text": "Párrafo 1 en inglés.\\n\\nPárrafo 2 en inglés.\\n\\nPárrafo 3 en inglés.",
      "Pronunciation": "Pronunciación figurada completa de toda la historia.",
      "Translation": "Traducción completa al español de toda la historia."
    }
  ]
}`;

    for (let attempt = 1; attempt <= 15; attempt++) {
        try {
            console.log(`[${categoryName}] Llamando a Gemini API (Intento ${attempt})...`);
            
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 180000); // 180 seconds timeout
            
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        responseMimeType: "application/json"
                    }
                }),
                signal: controller.signal
            });
            
            if (!response.ok) {
                const errText = await response.text();
                clearTimeout(timeoutId);
                console.error(`[${categoryName}] API Error: ${response.status} ${response.statusText}`);
                console.error(errText);
                if (response.status === 429 || response.status === 503) {
                    const waitTime = response.status === 429 ? 60000 : 30000;
                    console.log(`Error ${response.status}: Esperando ${waitTime/1000} segundos...`);
                    await new Promise(r => setTimeout(r, waitTime));
                    continue;
                }
                throw new Error("HTTP error");
            }

            const data = await response.json();
            clearTimeout(timeoutId);
            const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
            
            if (!textContent) throw new Error("Respuesta vacía de Gemini");
            
            // Extract JSON from markdown code block if present
            let cleanedText = textContent;
            if (cleanedText.includes('```json')) {
                cleanedText = cleanedText.split('```json')[1].split('```')[0].trim();
            } else if (cleanedText.includes('```')) {
                cleanedText = cleanedText.split('```')[1].split('```')[0].trim();
            }
            
            const jsonResult = JSON.parse(cleanedText);
            return jsonResult.stories || [];
        } catch (e) {
            console.error(`[${categoryName}] Error parseando o llamando a Gemini:`, e.message);
            if (attempt === 10) return null; // Increased max attempts to 10
            await new Promise(r => setTimeout(r, 10000)); // Wait before retry
        }
    }
}

async function main() {
    console.log("Cargando archivo Excel de vocabulario...");
    if (!fs.existsSync(EXCEL_FILE)) {
        console.error("No se encontró el archivo:", EXCEL_FILE);
        process.exit(1);
    }

    const wb = xlsx.readFile(EXCEL_FILE);
    const sheets = wb.SheetNames;
    
    console.log(`Se encontraron ${sheets.length} categorías.`);

    // Load progress
    let progress = {};
    if (fs.existsSync(PROGRESS_FILE)) {
        progress = JSON.parse(fs.readFileSync(PROGRESS_FILE, 'utf-8'));
        console.log(`Progreso anterior cargado: ${Object.keys(progress).length} categorías ya procesadas.`);
    }

    for (const sheetName of sheets) {
        if (progress[sheetName] && progress[sheetName].length >= 8) {
            console.log(`Saltando "${sheetName}" (ya generado)`);
            continue;
        }

        const sheet = wb.Sheets[sheetName];
        const rows = xlsx.utils.sheet_to_json(sheet);
        
        // Extract English words
        const englishWords = rows
            .map(r => r.English || r.Inglés || r.Ingles)
            .filter(w => !!w);

        if (englishWords.length === 0) {
            console.log(`La hoja "${sheetName}" no tiene palabras reconocidas. Saltando.`);
            continue;
        }

        console.log(`\n=== Procesando Categoría: ${sheetName} (${englishWords.length} palabras) ===`);
        
        const stories = await generateStoriesForCategory(sheetName, englishWords);
        if (stories && stories.length > 0) {
            console.log(`✅ ¡Éxito! Se generaron ${stories.length} historias para "${sheetName}".`);
            progress[sheetName] = stories;
            fs.writeFileSync(PROGRESS_FILE, JSON.stringify(progress, null, 2));
            
            // Pausa para evitar rate limits
            console.log("Esperando 5 segundos antes de la siguiente petición...");
            await new Promise(r => setTimeout(r, 5000));
        } else {
            console.error(`❌ Fallo crítico al generar historias para "${sheetName}". Deteniendo el script para evitar consumo en vano.`);
            break;
        }
    }

    if (Object.keys(progress).length === 0) {
        console.log("No hay historias generadas para exportar.");
        return;
    }

    // Export to Excel
    console.log("\nEmpaquetando resultados en Excel...");
    const newWb = xlsx.utils.book_new();
    
    for (const [category, stories] of Object.entries(progress)) {
        const safeSheetName = `Historias (${category})`.substring(0, 31); // Excel limits sheet names to 31 chars
        
        const wsData = stories.map(s => ({
            Title: s.Title,
            Text: s.Text,
            Pronunciation: s.Pronunciation,
            Translation: s.Translation
        }));
        
        const ws = xlsx.utils.json_to_sheet(wsData);
        
        // Ajustar el ancho de las columnas
        ws['!cols'] = [
            { wch: 30 }, // Title
            { wch: 100 }, // Text
            { wch: 100 }, // Pronunciation
            { wch: 100 }, // Translation
        ];
        
        xlsx.utils.book_append_sheet(newWb, ws, safeSheetName);
    }

    xlsx.writeFile(newWb, OUTPUT_EXCEL);
    console.log(`\n🎉 PROCESO COMPLETADO! El archivo fue guardado como: ${OUTPUT_EXCEL}`);
}

main().catch(console.error);
