import { NextResponse } from 'next/server';
import { getModel, buildExplanationContents } from '../../../lib/gemini';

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

    const { text, imageUrl, mode } = await request.json();

    if (!text && !imageUrl) {
      return NextResponse.json(
        { error: 'No content selected (please highlight text or drag-select an area)' },
        { status: 400 }
      );
    }

    const model = getModel();
    const contents = buildExplanationContents(mode, text, imageUrl);

    const resultStream = await model.generateContentStream(contents);

    // Create a ReadableStream for server-sent text stream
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
    console.error('API /api/explain Error:', error);
    const errMsg = error instanceof Error ? error.message : 'An error occurred during content generation';
    return NextResponse.json(
      { error: errMsg },
      { status: 500 }
    );
  }
}
