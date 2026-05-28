import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { base64ToGenerativePart } from '../../../lib/gemini';
import { ChatMessage } from '../../../types';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_key_here') {
      return NextResponse.json(
        { error: 'Gemini API key is not configured. Please add GEMINI_API_KEY to your .env.local file.' },
        { status: 500 }
      );
    }

    const { messages, activePage, selection, pdfName } = await request.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: 'No messages provided' },
        { status: 400 }
      );
    }

    // Initialize Gemini Model with System Instruction
    const systemInstruction = `You are "Explainly", an expert AI study tutor. The user is currently reading the PDF document "${pdfName || 'Document'}".
Your goal is to answer questions about the document's content contextually and accurately.
Guidelines:
- Explain complex concepts simply and step-by-step.
- Reference the active page if provided.
- Format replies in beautiful, clean Markdown with bullet points, headers, bold text, and LaTeX math formatting if needed.
- Maintain a helpful, encouraging, and intellectual tone.`;

    const sdkGenAI = new GoogleGenerativeAI(apiKey);
    const finalModel = sdkGenAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
      systemInstruction: systemInstruction,
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.5,
      }
    });

    // Format chat history into Gemini contents format
    // Gemini contents format is: { role: 'user'|'model', parts: [{ text: string }] }
    // The last message is the new prompt, which we'll construct with context.
    const historyParts = messages.slice(0, -1).map((msg: ChatMessage) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    const lastMsg = messages[messages.length - 1];
    
    // Build the latest prompt with contextual info (current page, current selection)
    let userPrompt = '';
    const promptParts: unknown[] = [];

    if (activePage) {
      userPrompt += `[Current Page: ${activePage}]\n`;
    }
    
    if (selection) {
      if (selection.type === 'text' && selection.text) {
        userPrompt += `[Context Selection (Text) from Page ${selection.pageNumber}]:\n"""\n${selection.text}\n"""\n\n`;
      } else if (selection.type === 'area' && selection.imageUrl) {
        userPrompt += `[Context Selection (Area Scan) from Page ${selection.pageNumber} - Image is attached]\n\n`;
        try {
          promptParts.push(base64ToGenerativePart(selection.imageUrl));
        } catch (e) {
          console.error('Error attachment in chat:', e);
        }
      }
    }

    userPrompt += `User Question: ${lastMsg.content}`;
    promptParts.push({ text: userPrompt });

    // Build the contents array containing history + new prompt
    const contents = [
      ...historyParts,
      {
        role: 'user',
        parts: promptParts
      }
    ];

    const resultStream = await finalModel.generateContentStream({ contents });

    // Create a ReadableStream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of resultStream.stream) {
            const chunkText = chunk.text();
            controller.enqueue(encoder.encode(chunkText));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('API /api/chat Error:', error);
    const errMsg = error instanceof Error ? error.message : 'An error occurred during chat generation';
    return NextResponse.json(
      { error: errMsg },
      { status: 500 }
    );
  }
}
