
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export interface WordEntry {
  word: string;
  translation: string;
  definition?: string;
  example?: string;
  language: string;
}

export interface StoryRequest {
  words: string[];
  language: string;
  level: string;
  theme?: string;
}

export const geminiService = {
  async analyzeStory(text: string, language: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `Analyze this ${language} story and extract:
1. All important vocabulary words
2. Their translations to Arabic
3. Grammar points used
4. Difficulty level (A1-C2)

Story:
${text}

Return as JSON with this structure:
{
  "words": [{"word": "...", "translation": "...", "definition": "..."}],
  "grammar": ["..."],
  "level": "...",
  "summary": "..."
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const textResponse = response.text();
    
    // Extract JSON from markdown code blocks if present
    const jsonMatch = textResponse.match(/```json\n([\s\S]*?)\n```/) || textResponse.match(/({[\s\S]*})/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    return JSON.parse(textResponse);
  },

  async generateStory(request: StoryRequest) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `Create a short ${request.language} story for ${request.level} level learners that includes these words:
${request.words.join(", ")}

${request.theme ? `Theme: ${request.theme}` : ''}

Requirements:
1. Use all the provided words naturally
2. Keep it appropriate for ${request.level} level
3. Make it engaging and educational
4. Include Arabic translations for each sentence
5. Highlight the target words in the story

Format:
Story Title
[English sentence]
الترجمة: [Arabic translation]

[Next English sentence]
الترجمة: [Arabic translation]

Key Vocabulary:
- word1 - الترجمة
- word2 - الترجمة`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  },

  async createMemorizationExercises(words: WordEntry[]) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const wordList = words.map(w => `${w.word} - ${w.translation}`).join('\n');
    
    const prompt = `Create memorization exercises for these words:
${wordList}

Generate 5 different exercise types:
1. Multiple choice (match word to translation)
2. Fill in the blank
3. Word associations
4. Sentence completion
5. Translation practice

Return as JSON array with this structure:
[{
  "type": "multiple_choice",
  "question": "...",
  "options": ["...", "...", "...", "..."],
  "correctAnswer": "...",
  "explanation": "..."
}]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const textResponse = response.text();
    
    const jsonMatch = textResponse.match(/```json\n([\s\S]*?)\n```/) || textResponse.match(/(\[[\s\S]*\])/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    return JSON.parse(textResponse);
  },

  async improveStory(story: string, suggestions: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `Improve this language learning story based on these suggestions:
${suggestions}

Current Story:
${story}

Provide the improved version with:
1. Better vocabulary usage
2. Clearer translations
3. More engaging narrative
4. Educational value enhanced`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  },

  async generateWordExplanation(word: string, language: string) {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `Explain the ${language} word "${word}" in detail:
1. Definition in English
2. Arabic translation (الترجمة)
3. Part of speech
4. Example sentences with translations
5. Common phrases using this word
6. Memory tips for learning

Format the response clearly and educationally.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  }
};
