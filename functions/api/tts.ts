// Cloudflare Pages Function: Lightweight cached Japanese TTS proxy (/api/tts?q=...)
// Solves Chrome Windows/Android single-voice limitation & CORS with edge caching.

interface PagesFunctionContext {
  request: Request;
}

export async function onRequestGet(context: PagesFunctionContext): Promise<Response> {
  const url = new URL(context.request.url);
  const q = (url.searchParams.get('q') ?? '').trim().slice(0, 120);
  if (!q) {
    return new Response('Missing q parameter', { status: 400 });
  }

  const upstream = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=ja&client=tw-ob&q=${encodeURIComponent(q)}`;
  try {
    const res = await fetch(upstream, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NihongoDesu/1.0)',
        Referer: 'https://translate.google.com/',
      },
    });
    if (!res.ok) {
      return new Response('Upstream TTS unavailable', { status: 502 });
    }
    const audioBuf = await res.arrayBuffer();
    return new Response(audioBuf, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=604800, immutable',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return new Response('TTS fetch failed', { status: 502 });
  }
}
