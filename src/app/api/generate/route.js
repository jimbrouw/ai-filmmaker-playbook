import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(request) {
  try {
    const { system, user, maxTokens, apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json({ error: "API key is required" }, { status: 401 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      systemInstruction: system,
      generationConfig: {
        maxOutputTokens: maxTokens || 1200,
      }
    });

    const result = await model.generateContent(user);
    const text = result.response.text();

    return NextResponse.json({ text });
  } catch (error) {
    console.error("API route error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
