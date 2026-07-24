import { NextRequest, NextResponse } from 'next/server';
import { processChatMessage, parseOrderFromChat } from '@/lib/services/aiChatService';

export async function POST(request: NextRequest) {
  try {
    const { message, action } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Get or create session
    let sessionId = request.cookies.get('chat_session')?.value;
    if (!sessionId) {
      sessionId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Process message
    const response = await processChatMessage(message, sessionId, {});

    // If action is to add to cart
    if (action === 'addToCart') {
      const intent = await parseOrderFromChat(message, sessionId);
      
      if (intent.items.length > 0) {
        const responseObj = NextResponse.json({
          response,
          intent,
          cartUpdated: false,
          message: 'Review the suggested items in the menu before adding them to your secure cart.'
        });
        responseObj.cookies.set('chat_session', sessionId, { maxAge: 3600 });
        return responseObj;
      }
    }

    // Regular chat response
    const responseObj = NextResponse.json({ response });
    responseObj.cookies.set('chat_session', sessionId, { maxAge: 3600 });
    
    return responseObj;
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
