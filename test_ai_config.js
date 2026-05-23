import dotenv from 'dotenv';
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const apiKey = process.env.VITE_GEMINI_API_KEY || process.env.VITE_API_KEY;

console.log("Checking Gemini API Configuration...");

if (!apiKey) {
    console.error("❌ ERROR: VITE_GEMINI_API_KEY not found in .env file.");
    process.exit(1);
}

if (apiKey.startsWith("AIzaSyArHu")) {
    console.warn("⚠️ WARNING: You are still using the LEAKED API key (AIzaSyArHu...).");
    console.warn("This key is blocked by Google. Please update your .env with a new key from AI Studio.");
} else {
    console.log("✅ API Key found (starts with: " + apiKey.substring(0, 7) + "...)");
}

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

async function testConnection() {
    try {
        console.log("Testing connection to Gemini API...");
        
        // List models via REST API since SDK doesn't support it directly
        const fetch = (await import('node-fetch')).default || (await import('node-fetch'));
        const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
        const listResponse = await fetch(listUrl);
        const listData = await listResponse.json();

        if (listData.error) {
            console.error("❌ API ERROR listing models: " + listData.error.message);
            if (listData.error.message.includes("API_KEY_INVALID")) {
                console.error("The API key provided is invalid.");
            }
            return;
        }

        console.log("Available models:");
        listData.models.forEach(m => console.log(`- ${m.name.replace('models/', '')}`));

        // Try to find a working model
        const preferredModels = ["gemini-flash-latest", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-flash-latest"];
        let workingModel = "gemini-flash-latest";
        
        for (const m of preferredModels) {
            if (listData.models.some(am => am.name.includes(m))) {
                workingModel = m;
                break;
            }
        }
        
        console.log(`Using model: ${workingModel}`);
        const testModel = genAI.getGenerativeModel({ model: workingModel });

        const result = await testModel.generateContent("Say hello");
        const response = await result.response;
        console.log("✅ SUCCESS: Gemini responded: " + response.text());
    } catch (error) {
        console.error("❌ API ERROR:");
        console.error(error.message);
    }
}

testConnection();
