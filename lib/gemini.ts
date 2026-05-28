import { GoogleGenerativeAI, Part } from '@google/generative-ai';
import { ExplanationMode } from '../types';

// Initialize the Gemini API client
const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

// Helper to convert base64 image to Gemini API format
export function base64ToGenerativePart(base64DataUrl: string) {
  const matches = base64DataUrl.match(/^data:(.*);base64,(.*)$/);
  if (!matches || matches.length < 3) {
    throw new Error('Invalid base64 image URL');
  }
  return {
    inlineData: {
      data: matches[2],
      mimeType: matches[1],
    },
  };
}

// System prompt for general tutor persona
const TUTOR_SYSTEM_PROMPT = `You are "Explainly", a premium, friendly, and expert AI tutor designed to help students and professionals learn.
Your goal is to turn difficult document content (including formulas, charts, text, and diagrams) into clear, simple, human explanations instantly.
Maintain an encouraging and educational tone. Format your explanations beautifully in Markdown (use headers, bold text, bullet points, tables, and latex math equations where appropriate).`;

// Prompts for different explanation modes
const MODE_PROMPTS: Record<ExplanationMode, string> = {
  simple: `Explain this selection as simply and clearly as possible.
Instructions:
- Use beginner-friendly language.
- Avoid unnecessary jargon.
- Explain step-by-step.
- Provide a brief, relatable real-world analogy.
- Keep it highly engaging.`,

  detailed: `Provide a detailed and comprehensive explanation of this selection.
Instructions:
- Break down complex technical terms.
- Explain any theoretical background or context.
- Analyze formulas, calculations, or mechanics if present.
- Provide practical examples.
- Structure with clear sub-headings.`,

  summary: `Summarize this selection concisely.
Instructions:
- List the absolute key concepts and takeaways in clean bullet points.
- Maintain professional clarity.
- Keep it easy to skim.`,

  eli10: `Explain this like I'm 10 years old (ELI10).
Instructions:
- Use extremely simple words.
- Tell a short, fun story or comparison.
- Do not use complex equations or academic terms.`,

  key_points: `Extract the core key points and define important terms from this selection.
Instructions:
- Present the main definitions or concepts in a glossary-like format.
- Focus on high-yield, exam-relevant details.`,

  analogy: `Explain the core concept in this selection using a powerful and memorable analogy.
Instructions:
- Start directly with the analogy.
- Walk through how the components of the analogy map to the real concept.
- Conclude with a 1-sentence takeaway.`,

  flashcards: `Analyze this content and generate a list of 5 to 8 interactive flashcards for studying.
You must return your response as a RAW JSON array of objects. Do not include markdown code block syntax (like \`\`\`json). Just return the plain JSON text.
Each flashcard object MUST have exactly these keys:
- "front": A clear, concise question or term.
- "back": A simple, direct answer or definition.

JSON Format:
[
  { "front": "Question 1", "back": "Answer 1" },
  { "front": "Question 2", "back": "Answer 2" }
]`,

  quiz: `Analyze this content and generate 4 to 5 multiple choice questions to test the user's understanding.
You must return your response as a RAW JSON array of objects. Do not include markdown code block syntax (like \`\`\`json). Just return the plain JSON text.
Each quiz question object MUST have exactly these keys:
- "question": The question text.
- "options": An array of exactly 4 strings (choices).
- "correctAnswerIndex": A number from 0 to 3 representing the index of the correct option.
- "explanation": A brief, helpful explanation of why the correct option is right.

JSON Format:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswerIndex": 1,
    "explanation": "Explanation of the correct answer."
  }
]`,

  ocr: `Extract all text from this scanned image/selection.
Instructions:
- Perform transcription as accurately as possible.
- Preserve paragraphs and line breaks.
- If there are mathematical formulas, write them out in clean notation.
- If there are labels on a diagram, list them out.`,
};

export function getModel(modelName = 'gemini-2.5-flash') {
  return genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      maxOutputTokens: 2048,
      temperature: 0.4,
    },
  });
}

export function buildExplanationContents(
  mode: ExplanationMode,
  text?: string,
  imageUrl?: string
) {
  const contents: (string | Part)[] = [];
  
  // Base instructions + mode prompt
  let prompt = `${TUTOR_SYSTEM_PROMPT}\n\n`;
  prompt += `Mode Selected: ${mode.toUpperCase()}\n`;
  prompt += `${MODE_PROMPTS[mode]}\n\n`;

  contents.push(prompt);

  if (imageUrl) {
    try {
      contents.push(base64ToGenerativePart(imageUrl));
    } catch (e) {
      console.error('Error parsing image selection: ', e);
    }
  }

  if (text) {
    contents.push(`Selected Text Content:\n"""\n${text}\n"""`);
  }

  return contents;
}
