/**
 * POST /api/ai/chat
 * Body: { messages: ChatMessage[], context?: CompanyContext }
 * Returns: streaming text response
 * Auth: Free (5 msgs) | Premium (unlimited)
 * Model: gemini-2.5-flash-lite (ultra-low latency for real-time chat)
 */
import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { genai, CHAT_MODEL } from '@/lib/gemini';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface CompanyContext {
  cin?: string;
  legalName?: string;
  classification?: string;
  paidUpCapital?: string;
  incorporationDate?: string;
  revenue?: string;
  profit?: string;
  city?: string;
  state?: string;
  description?: string;
}

const SYSTEM_PROMPT = `You are UA Platform's AI financial assistant, specializing in Indian unlisted private companies.

Your role:
- Answer questions about company profiles, financials, directors, and Indian corporate law
- Explain financial ratios, capital structures, and investment concepts clearly
- Help users understand MCA filings, compliance status, and regulatory matters
- Provide context on sectors — automotive, entertainment, infrastructure, etc.

Rules:
- Always use ₹ for Indian Rupees, say "crore" or "lakh" (not Cr/L)
- Be concise: 2-4 sentences for simple questions, structured for complex ones
- This is educational, not investment advice — mention this when giving opinions
- If asked about a specific company in context, use the data provided
- Today's date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`;

function buildContextBlock(context?: CompanyContext): string {
  if (!context?.legalName) return '';
  return `
Currently viewing company:
- Name: ${context.legalName} (CIN: ${context.cin ?? 'N/A'})
- Sector: ${context.classification ?? 'Private Company'}
- Paid-up Capital: ${context.paidUpCapital ?? 'N/A'}
- Incorporated: ${context.incorporationDate ?? 'N/A'}
- Location: ${[context.city, context.state].filter(Boolean).join(', ') || 'India'}
- Revenue: ${context.revenue ?? 'Not disclosed'}
- Profit: ${context.profit ?? 'Not disclosed'}
${context.description ? `- About: ${context.description.slice(0, 300)}` : ''}
`;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const { messages, context } = (await req.json()) as {
      messages: ChatMessage[];
      context?: CompanyContext;
    };

    if (!messages?.length) {
      return NextResponse.json({ error: 'Messages required.' }, { status: 400 });
    }

    // Free users: cap at 5 messages per session (enforced client-side too)
    // Premium: unlimited
    const isFreeUser = !session?.user || session.user.tier === 'free' || session.user.tier === 'guest';
    if (isFreeUser && messages.filter((m) => m.role === 'user').length > 5) {
      return NextResponse.json(
        { error: 'Free users are limited to 5 messages per session. Upgrade to Premium for unlimited chat.' },
        { status: 403 }
      );
    }

    const systemWithContext = SYSTEM_PROMPT + buildContextBlock(context);

    // Build Gemini conversation history
    const history = messages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

    const lastMessage = messages[messages.length - 1];

    const response = await genai.models.generateContent({
      model: CHAT_MODEL,
      contents: [
        { role: 'user', parts: [{ text: systemWithContext }] },
        { role: 'model', parts: [{ text: 'Understood. I am UA Platform\'s AI assistant. How can I help you?' }] },
        ...history,
        { role: 'user', parts: [{ text: lastMessage.content }] },
      ],
      config: {
        temperature: 0.7,
        maxOutputTokens: 600,
      },
    });

    const text = response.text ?? 'I apologize, I could not generate a response. Please try again.';

    return NextResponse.json({
      content: text,
      model: CHAT_MODEL,
      isPremiumUser: !isFreeUser,
    });
  } catch (err: unknown) {
    console.error('Chat error:', err);
    const errMsg = err instanceof Error ? err.message : String(err);
    if (errMsg.includes('429') || errMsg.includes('quota')) {
      return NextResponse.json(
        { error: 'AI rate limit reached. Please wait a moment and try again.' },
        { status: 429 }
      );
    }
    if (errMsg.includes('404')) {
      return NextResponse.json(
        { error: 'AI model unavailable. The team is working on a fix.' },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: 'AI assistant is temporarily unavailable. Please try again.' },
      { status: 500 }
    );
  }
}
