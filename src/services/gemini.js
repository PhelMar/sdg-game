import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export async function generateQuiz(difficulty) {
  try {
    // ✅ UPDATED MODEL - Use the one that works!
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash" // Changed from gemini-1.5-flash
    });

    const prompt = `
You are an expert in Sustainable Development Goals (SDGs). Generate exactly 15 multiple-choice quiz questions about SDGs.

Difficulty Level: ${difficulty}

Requirements:
- Each question must have exactly 4 options
- Each question must have exactly 1 correct answer
- Include a brief explanation for each answer
- Cover various SDGs (try to diversify across different goals)
- For ${difficulty} difficulty: ${getDifficultyGuidelines(difficulty)}

Return ONLY a valid JSON array with this exact structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "explanation": "Explanation why this is correct"
  }
]

IMPORTANT: Return ONLY the JSON array, no additional text, no markdown code blocks, just pure JSON.

Generate 15 questions now:`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    console.log("📥 Gemini Response received, parsing...");

    // Clean up markdown formatting
    let cleanedText = text.trim()
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .trim();

    // Extract JSON array
    const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("❌ No JSON found in response");
      return null;
    }

    const questions = JSON.parse(jsonMatch[0]);

    // Validate we got exactly 15 questions
    if (!Array.isArray(questions) || questions.length !== 15) {
      console.error("❌ Invalid question count:", questions.length);
      return null;
    }

    // Validate structure of each question
    const isValid = questions.every(q => 
      q.question && 
      Array.isArray(q.options) && 
      q.options.length === 4 &&
      typeof q.correctIndex === 'number' &&
      q.correctIndex >= 0 &&
      q.correctIndex < 4 &&
      q.explanation
    );

    if (!isValid) {
      console.error("❌ Invalid question structure");
      return null;
    }

    console.log("✅ Successfully generated", questions.length, "questions!");
    return questions;

  } catch (error) {
    console.error("❌ Error generating quiz:", error.message);
    return null;
  }
}

function getDifficultyGuidelines(difficulty) {
  switch (difficulty.toLowerCase()) {
    case 'easy':
      return 'Use straightforward questions about basic SDG concepts, goals, and common knowledge. Examples: "What does SDG stand for?", "Which SDG focuses on clean water?"';
    case 'medium':
      return 'Include questions about specific targets, statistics, and relationships between SDGs. Require some analytical thinking.';
    case 'hard':
      return 'Use complex scenarios, interconnections between SDGs, specific target numbers, implementation challenges, and real-world case studies. Require deep understanding.';
    default:
      return 'Balanced difficulty';
  }
}