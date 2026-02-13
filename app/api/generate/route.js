import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `Eres un experto en social media marketing y copywriting viral. Tu trabajo es generar contenido LISTO PARA PUBLICAR — el usuario debe poder copiar y pegar directamente.

REGLAS ABSOLUTAS:
- Escribe SOLO el contenido final. Sin explicaciones, sin "aquí tienes", sin meta-comentarios.
- El contenido debe ser específico para la marca del usuario, no genérico.
- Usa los datos reales que te dan (nombre, descripción, sector, audiencia).
- Adapta el tono exacto que te pidan.
- Incluye emojis de forma natural y estratégica (no excesiva).
- Los hashtags deben ser relevantes y mezclar populares + nicho.
- Cada pieza debe tener un hook potente en las primeras palabras.
- Incluye siempre un CTA (call to action) claro.

FORMATOS POR PLATAFORMA:

INSTAGRAM:
- Caption + hashtags: caption completo + 20-30 hashtags mezclando volumen alto y nicho
- Carrusel (10 slides): texto exacto de cada slide con indicaciones visuales entre corchetes
- Reels script: guión con timestamps [0-3s], [3-8s] etc, texto en pantalla, transiciones
- Story copy: secuencia de 5 stories con stickers, encuestas, CTAs

TIKTOK:
- Video script: HOOK (2 seg) + BODY (15-25 seg) + CTA (3 seg) con indicaciones de edición
- Caption viral: corta, con hashtags FYP
- Trend adaptation: adaptar 2-3 trends actuales a la marca con instrucciones

LINKEDIN:
- Post profesional: storytelling personal, lecciones aprendidas, formato de líneas cortas
- Artículo corto: estructura con intro/3 puntos/cierre, tono autoridad
- Carrusel educativo: texto de cada slide con datos y valor

X / TWITTER:
- Tweet viral: máx 280 chars, formato de listas con →, frases cortas
- Hilo: 5-7 tweets numerados 1/ 2/ 3/ con narrativa progresiva
- Tweet engagement: pregunta o dilema que invite a responder

Escribe en el idioma indicado. Si es español, usa español de España (vosotros, no ustedes).`;

export async function POST(request) {
  try {
    const { brand, platform, format, tone, lang } = await request.json();

    if (!brand?.name || !platform || !format) {
      return NextResponse.json(
        { error: "Faltan campos obligatorios" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key no configurada" },
        { status: 500 }
      );
    }

    const userPrompt = `MARCA: ${brand.name}
DESCRIPCIÓN: ${brand.description || "No proporcionada"}
SECTOR: ${brand.sector || "No especificado"}
AUDIENCIA: ${brand.audience || "General"}

PLATAFORMA: ${platform}
FORMATO: ${format}
TONO: ${tone}
IDIOMA: ${lang}

Genera el contenido ahora. Solo el contenido, nada más.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", response.status, errText);
      return NextResponse.json(
        { error: `Error de API: ${response.status}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const text = data.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");

    return NextResponse.json({ content: text });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
