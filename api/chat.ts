export const config = {
  runtime: 'edge',
};

const SUPPORTED_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3-flash-preview',
  'gemini-flash-latest',
];

const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
const LIMIT = 60; // 60 requests per minute
const WINDOW = 60 * 1000; // 1 minute

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateLimitMap.size > 1000) {
    // Clean up expired entries
    for (const [key, val] of rateLimitMap.entries()) {
      if (now - val.lastReset > WINDOW) {
        rateLimitMap.delete(key);
      }
    }
  }

  const record = rateLimitMap.get(ip);
  if (!record) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return false;
  }

  if (now - record.lastReset > WINDOW) {
    rateLimitMap.set(ip, { count: 1, lastReset: now });
    return false;
  }

  record.count += 1;
  return record.count > LIMIT;
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 1. Hotlinking & CSRF Protection
  const origin = req.headers.get('origin');
  const host = req.headers.get('host') || '';
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host && !host.includes('localhost') && !host.includes('127.0.0.1')) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid Origin Header' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  // 2. Rate Limiting
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for') || '127.0.0.1';
  if (isRateLimited(ip)) {
    return new Response(JSON.stringify({ error: 'Too Many Requests. Please try again later.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 3. Secret Protection (Gemini API Key Verification)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: 'Gemini API Key is not configured on the server.' }),
      { status: 501, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    // 4. Request Body Parsing & Validation
    let body: { model?: string; messages?: { role: string; content: string | any[] }[]; stream?: boolean };
    try {
      body = (await req.json()) as { model?: string; messages?: { role: string; content: string | any[] }[]; stream?: boolean };
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { model, messages, stream } = body;

    // Validate & Normalize Model (gracefully fall back old models to gemini-2.5-flash)
    let activeModel = model && typeof model === 'string' ? model : 'gemini-2.5-flash';
    if (!SUPPORTED_MODELS.includes(activeModel)) {
      activeModel = 'gemini-2.5-flash';
    }

    // Validate Messages
    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Messages parameter is required and must be an array.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (messages.length === 0) {
      return new Response(JSON.stringify({ error: 'Messages array cannot be empty.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    if (messages.length > 100) {
      return new Response(JSON.stringify({ error: 'Conversation history is too long (max 100 messages).' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Sanitize and validate individual messages
    const sanitizedMessages = [];
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      if (!msg || typeof msg !== 'object') {
        return new Response(JSON.stringify({ error: `Message at index ${i} is not a valid object.` }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (!['user', 'assistant', 'system'].includes(msg.role)) {
        return new Response(JSON.stringify({ error: `Invalid role "${msg.role}" at index ${i}. Allowed: user, assistant, system` }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      let sanitizedContent: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;

      if (typeof msg.content === 'string') {
        sanitizedContent = msg.content.slice(0, 50000);
      } else if (Array.isArray(msg.content)) {
        // Multimodal content array (text and image_url)
        const parts = [];
        for (const part of msg.content) {
          if (!part || typeof part !== 'object') continue;
          if (part.type === 'text' && typeof part.text === 'string') {
            parts.push({
              type: 'text',
              text: part.text.slice(0, 50000),
            });
          } else if (part.type === 'image_url' && part.image_url && typeof part.image_url.url === 'string') {
            const url = part.image_url.url;
            if (url.startsWith('data:image/') || url.startsWith('https://') || url.startsWith('http://')) {
              parts.push({
                type: 'image_url',
                image_url: { url },
              });
            }
          }
        }
        if (parts.length === 0) {
          return new Response(JSON.stringify({ error: `Message at index ${i} has empty content parts.` }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        sanitizedContent = parts;
      } else {
        return new Response(JSON.stringify({ error: `Message content at index ${i} must be a string or array of parts.` }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      sanitizedMessages.push({
        role: msg.role,
        content: sanitizedContent,
      });
    }

    // Validate Stream
    const isStreaming = stream === true;

    // 5. Timeout Protection (30s)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort();
    }, 30000);

    // 6. Contact Gemini OpenAI-compatible API
    let apiResponse: Response;
    try {
      apiResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: activeModel,
          messages: sanitizedMessages,
          stream: isStreaming,
        }),
        signal: controller.signal,
      });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'name' in err && err.name === 'AbortError') {
        return new Response(JSON.stringify({ error: 'Request timed out after 30 seconds.' }), {
          status: 504,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }

    // 7. Handle API Errors
    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      let errorMessage = `Gemini API Error: ${apiResponse.statusText}`;
      try {
        const errorJson = JSON.parse(errorText);
        if (errorJson.error?.message) {
          errorMessage = errorJson.error.message;
        }
      } catch {
        if (errorText) {
          errorMessage = errorText;
        }
      }
      return new Response(JSON.stringify({ error: errorMessage }), {
        status: apiResponse.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 8. Forward Response Headers
    const responseHeaders = new Headers();
    const contentType = apiResponse.headers.get('Content-Type');
    if (contentType) responseHeaders.set('Content-Type', contentType);
    const cacheControl = apiResponse.headers.get('Cache-Control');
    if (cacheControl) responseHeaders.set('Cache-Control', cacheControl);

    // 9. Stream/Forward body securely
    return new Response(apiResponse.body, {
      status: apiResponse.status,
      headers: responseHeaders,
    });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
