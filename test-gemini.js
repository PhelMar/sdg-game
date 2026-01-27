// test-gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.VITE_GEMINI_API_KEY;

console.log("=== TESTING GEMINI API ===");
console.log("🔑 API Key loaded:", apiKey ? "✅ Yes" : "❌ No");
console.log("🔑 First 20 chars:", apiKey?.substring(0, 20) + "...");
console.log("========================\n");

const genAI = new GoogleGenerativeAI(apiKey);

async function listAvailableModels() {
  try {
    console.log("📋 Fetching available models...\n");
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    console.log("✅ Available models that support generateContent:\n");
    
    const generateModels = data.models?.filter(model => 
      model.supportedGenerationMethods?.includes('generateContent')
    );
    
    if (generateModels && generateModels.length > 0) {
      generateModels.forEach(model => {
        const modelName = model.name.replace('models/', '');
        console.log(`   📌 ${modelName}`);
      });
      
      // Test the first available model
      console.log("\n🧪 Testing first available model...\n");
      await testModel(generateModels[0].name.replace('models/', ''));
    } else {
      console.log("❌ No models found that support generateContent");
    }
    
  } catch (error) {
    console.error("❌ Error fetching models:", error.message);
  }
}

async function testModel(modelName) {
  try {
    console.log(`📡 Testing: ${modelName}...`);
    
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent("Say hello in one sentence");
    const response = await result.response;
    
    console.log(`\n✅ SUCCESS! Model "${modelName}" works!`);
    console.log("📝 Response:", response.text());
    console.log(`\n🎉 Use this model in your services/gemini.js:`);
    console.log(`   model: "${modelName}"\n`);
    
  } catch (error) {
    console.log(`❌ Test failed for ${modelName}`);
    console.log(`   Error: ${error.message}\n`);
  }
}

listAvailableModels();