import { GoogleGenerativeAI } from "@google/generative-ai";

const keys = [
    "AIzaSyDGgWMw6GcU0wZrCjZUL_G7B_TTyBW8zV0",
    "AIzaSyDBxqu8-eFxrAP9O4l1KEcyPxcLsuhUW78",
    "AIzaSyDm9PeAHgOJiysiYuF-Dq3rEpaqzq5R0Eg"
];

async function testKey(apiKey) {
    console.log(`Testing Key: ${apiKey.substring(0, 10)}...`);
    const genAI = new GoogleGenerativeAI(apiKey);
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent("Hello!");
        const response = await result.response;
        console.log(`SUCCESS for ${apiKey.substring(0, 10)}:`, response.text().substring(0, 50));
        return true;
    } catch (e) {
        console.error(`ERROR for ${apiKey.substring(0, 10)}:`, e.message || e);
        return false;
    }
}

async function run() {
    for (const key of keys) {
        await testKey(key);
    }
}

run();
