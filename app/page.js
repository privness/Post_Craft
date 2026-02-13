"use client";
import { useState, useEffect, useCallback } from "react";

const PLATFORMS = [
  { id: "instagram", name: "Instagram", icon: "📸", color: "#E1306C", formats: ["Caption + hashtags", "Carrusel (10 slides)", "Reels script", "Story copy"] },
  { id: "tiktok", name: "TikTok", icon: "🎵", color: "#000000", formats: ["Video script (hook + body + CTA)", "Caption viral", "Trend adaptation"] },
  { id: "linkedin", name: "LinkedIn", icon: "💼", color: "#0077B5", formats: ["Post profesional", "Artículo corto", "Carrusel educativo"] },
  { id: "x", name: "X / Twitter", icon: "𝕏", color: "#1DA1F2", formats: ["Tweet viral", "Hilo (thread) 5-7 tweets", "Tweet de engagement"] },
];

const TONES = ["Profesional", "Casual y cercano", "Inspiracional", "Divertido", "Educativo", "Provocador", "Storytelling"];
const LANGS = ["Español", "English", "Português", "Français", "Deutsch", "Italiano"];

const PLAN_LIMITS = { free: 3, starter: 50, pro: 999 };
const PRICING = [
  { id: "free", name: "Free", price: 0, limit: 3, features: ["3 generaciones/mes", "Todas las plataformas", "1 idioma"] },
  { id: "starter", name: "Starter", price: 9, limit: 50, features: ["50 generaciones/mes", "Todas las plataformas", "Todos los idiomas", "Historial guardado", "Tono personalizado"] },
  { id: "pro", name: "Pro", price: 29, limit: 999, features: ["Generaciones ilimitadas", "Todo en Starter", "Calendario editorial", "Variaciones A/B", "Soporte prioritario"] },
];

// ─── API CALL (goes through /api/generate → server-side Claude call) ───
async function generateContent(brand, platform, format, tone, lang) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brand,
      platform: platform.name,
      format,
      tone,
      lang,
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Error generando contenido");
  if (!data.content) throw new Error("Respuesta vacía");
  return data.content;
}

export default function PostCraft() {
  const [screen, setScreen] = useState("landing");
  const [brand, setBrand] = useState({ name: "", description: "", sector: "", audience: "" });
  const [platform, setPlatform] = useState(null);
  const [format, setFormat] = useState("");
  const [tone, setTone] = useState("Profesional");
  const [lang, setLang] = useState("Español");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [usage, setUsage] = useState(0);
  const [plan, setPlan] = useState("free");
  const [copied, setCopied] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const u = localStorage.getItem("pc_usage");
      if (u) setUsage(parseInt(u) || 0);
      const p = localStorage.getItem("pc_plan");
      if (p) setPlan(p);
      const h = localStorage.getItem("pc_history");
      if (h) setHistory(JSON.parse(h) || []);
    } catch (e) {}
  }, []);

  const save = (key, val) => { try { localStorage.setItem(key, typeof val === "string" ? val : JSON.stringify(val)); } catch(e){} };

  const limit = PLAN_LIMITS[plan] || 3;
  const remaining = Math.max(0, limit - usage);
  const atLimit = usage >= limit;

  const handleGenerate = useCallback(async () => {
    if (atLimit) { setShowPricing(true); return; }
    if (!brand.name || !platform || !format) return;
    setLoading(true);
    setResult("");
    try {
      const content = await generateContent(brand, platform, format, tone, lang);
      setResult(content);
      const newUsage = usage + 1;
      setUsage(newUsage);
      save("pc_usage", String(newUsage));
      const entry = { id: Date.now(), platform: platform.name, format, content, date: new Date().toLocaleDateString("es-ES"), brand: brand.name };
      const newHist = [entry, ...history].slice(0, 20);
      setHistory(newHist);
      save("pc_history", newHist);
    } catch (e) { setResult(`⚠️ ${e.message || "Error generando contenido."}`); }
    setLoading(false);
  }, [brand, platform, format, tone, lang, usage, atLimit, history]);

  const copyToClipboard = () => {
    navigator.clipboard?.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const upgradePlan = (planId) => {
    setPlan(planId);
    save("pc_plan", planId);
    setUsage(0);
    save("pc_usage", "0");
    setShowPricing(false);
  };

  // ─── LANDING PAGE ───
  if (screen === "landing") return (
    <div className="min-h-screen" style={{ fontFamily: "'Outfit', sans-serif", background: "#0a0a0a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes pulse { 0%,100%{opacity:.6} 50%{opacity:1} }
        @keyframes fadeUp { from{transform:translateY(30px);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes gradient { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
      `}</style>

      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black text-black" style={{ background: "linear-gradient(135deg, #f0abfc, #818cf8, #34d399)" }}>P</div>
          <span className="text-white font-bold text-lg tracking-tight">PostCraft</span>
          <span className="text-xs text-zinc-600 font-mono ml-1">AI</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setShowPricing(true)} className="text-sm text-zinc-400 hover:text-white transition-colors">Precios</button>
          <button onClick={() => setScreen("app")} className="px-5 py-2 bg-white text-black rounded-full text-sm font-bold hover:bg-zinc-200 transition-all active:scale-95">Empezar gratis →</button>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto px-6 pt-20 pb-32 text-center relative">
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ background: "linear-gradient(135deg, #f0abfc, #818cf8)" }} />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-zinc-800 mb-8" style={{ animation: "fadeUp .6s ease-out" }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400" style={{ animation: "pulse 2s infinite" }} />
            <span className="text-xs text-zinc-400 font-medium">Genera contenido para 4 plataformas con IA</span>
          </div>

          <h1 className="text-5xl sm:text-7xl font-black text-white leading-none mb-6 tracking-tight" style={{ animation: "fadeUp .6s ease-out .1s both" }}>
            Tu contenido de<br />
            <span style={{ background: "linear-gradient(135deg, #f0abfc, #818cf8, #34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundSize: "200% 200%", animation: "gradient 4s ease infinite" }}>
              redes sociales
            </span>
            <br />en 30 segundos
          </h1>

          <p className="text-lg text-zinc-400 max-w-xl mx-auto mb-10 leading-relaxed" style={{ animation: "fadeUp .6s ease-out .2s both" }}>
            Describe tu marca. Elige plataforma y formato.
            La IA genera contenido listo para publicar en Instagram, TikTok, LinkedIn y X.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4" style={{ animation: "fadeUp .6s ease-out .3s both" }}>
            <button onClick={() => setScreen("app")} className="px-8 py-4 rounded-full font-bold text-base text-black transition-all hover:scale-105 active:scale-95 shadow-xl" style={{ background: "linear-gradient(135deg, #f0abfc, #818cf8, #34d399)" }}>
              Generar contenido gratis →
            </button>
            <span className="text-sm text-zinc-600">3 generaciones gratis · Sin tarjeta</span>
          </div>
        </div>

        <div className="flex justify-center gap-6 mt-16" style={{ animation: "fadeUp .6s ease-out .4s both" }}>
          {PLATFORMS.map((p, i) => (
            <div key={p.id} className="flex flex-col items-center gap-2" style={{ animation: `float 3s ease-in-out ${i * 0.3}s infinite` }}>
              <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl">{p.icon}</div>
              <span className="text-xs text-zinc-600 font-medium">{p.name}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: "⚡", title: "30 segundos", desc: "De input a contenido listo para publicar. Sin editar." },
            { icon: "🎯", title: "Hiper-personalizado", desc: "Aprende tu marca, tono y audiencia. No es contenido genérico." },
            { icon: "📊", title: "Multi-plataforma", desc: "Un input, 4 plataformas. Cada formato optimizado nativamente." },
          ].map((f, i) => (
            <div key={i} className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 hover:border-zinc-700 transition-colors">
              <span className="text-3xl mb-4 block">{f.icon}</span>
              <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20 text-center">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-12">
          <h2 className="text-3xl font-black text-white mb-4">Deja de pensar qué publicar</h2>
          <p className="text-zinc-400 mb-8">Empieza gratis. Sin tarjeta. Sin compromiso.</p>
          <button onClick={() => setScreen("app")} className="px-8 py-4 rounded-full font-bold text-black hover:scale-105 active:scale-95 transition-all" style={{ background: "linear-gradient(135deg, #f0abfc, #818cf8, #34d399)" }}>
            Empezar ahora →
          </button>
        </div>
      </section>

      {showPricing && <PricingModal plan={plan} upgradePlan={upgradePlan} onClose={() => setShowPricing(false)} />}

      <footer className="max-w-6xl mx-auto px-6 py-8 border-t border-zinc-900 flex justify-between items-center">
        <span className="text-xs text-zinc-700">© 2026 PostCraft AI</span>
        <span className="text-xs text-zinc-700">Powered by Claude AI</span>
      </footer>
    </div>
  );

  // ─── APP ───
  return (
    <div className="min-h-screen" style={{ fontFamily: "'Outfit', sans-serif", background: "#0a0a0a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;700&display=swap');
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes pulse{0%,100%{opacity:.6}50%{opacity:1}}
      `}</style>

      <nav className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between border-b border-zinc-900">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setScreen("landing")}>
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-black" style={{ background: "linear-gradient(135deg, #f0abfc, #818cf8, #34d399)" }}>P</div>
          <span className="text-white font-bold tracking-tight">PostCraft</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800">
            <span className={`w-2 h-2 rounded-full ${atLimit ? "bg-red-400" : remaining <= 1 ? "bg-amber-400" : "bg-emerald-400"}`} style={{ animation: "pulse 2s infinite" }} />
            <span className="text-xs text-zinc-400 font-mono">{remaining} restantes</span>
          </div>
          <button onClick={() => setShowPricing(true)} className="text-xs text-zinc-500 hover:text-white font-medium px-3 py-1.5 rounded-full border border-zinc-800 hover:border-zinc-600 transition-colors">
            {plan === "free" ? "Upgrade" : plan.toUpperCase()}
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6" style={{ animation: "fadeUp .4s ease-out" }}>
            <div>
              <h2 className="text-2xl font-black text-white mb-1">Genera tu contenido</h2>
              <p className="text-sm text-zinc-500">Describe tu marca y elige qué quieres crear</p>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Tu marca</label>
              <input value={brand.name} onChange={e => setBrand({...brand, name: e.target.value})} placeholder="Nombre de tu marca o negocio"
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-zinc-600 placeholder-zinc-600" />
              <textarea value={brand.description} onChange={e => setBrand({...brand, description: e.target.value})} placeholder="Describe tu negocio en 1-2 frases: qué haces, para quién, qué te diferencia..." rows={3}
                className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-zinc-600 placeholder-zinc-600 resize-none" />
              <div className="grid grid-cols-2 gap-3">
                <input value={brand.sector} onChange={e => setBrand({...brand, sector: e.target.value})} placeholder="Sector (ej: moda, tech...)"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-zinc-600 placeholder-zinc-600" />
                <input value={brand.audience} onChange={e => setBrand({...brand, audience: e.target.value})} placeholder="Audiencia (ej: mujeres 25-40)"
                  className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white text-sm focus:outline-none focus:border-zinc-600 placeholder-zinc-600" />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Plataforma</label>
              <div className="grid grid-cols-2 gap-2">
                {PLATFORMS.map(p => (
                  <button key={p.id} onClick={() => { setPlatform(p); setFormat(p.formats[0]); }}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${platform?.id === p.id ? "border-purple-500 bg-purple-500/10" : "border-zinc-800 bg-zinc-900 hover:border-zinc-700"}`}>
                    <span className="text-xl">{p.icon}</span>
                    <span className={`text-sm font-bold ${platform?.id === p.id ? "text-purple-300" : "text-zinc-400"}`}>{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {platform && (
              <div className="space-y-3" style={{ animation: "fadeUp .3s ease-out" }}>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Formato</label>
                <div className="space-y-2">
                  {platform.formats.map(f => (
                    <button key={f} onClick={() => setFormat(f)}
                      className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${format === f ? "border-purple-500 bg-purple-500/10 text-purple-300 font-bold" : "border-zinc-800 text-zinc-400 hover:border-zinc-700"}`}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-2">Tono</label>
                <select value={tone} onChange={e => setTone(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm focus:outline-none">
                  {TONES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-2">Idioma</label>
                <select value={lang} onChange={e => setLang(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 text-sm focus:outline-none">
                  {LANGS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>

            <button onClick={handleGenerate} disabled={loading || !brand.name || !platform || !format}
              className="w-full py-4 rounded-2xl font-bold text-base transition-all active:scale-[0.98] disabled:opacity-30 disabled:cursor-not-allowed text-black"
              style={{ background: loading ? "#27272a" : "linear-gradient(135deg, #f0abfc, #818cf8, #34d399)", color: loading ? "#71717a" : "black" }}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-zinc-600 border-t-zinc-300 rounded-full inline-block" style={{ animation: "spin .8s linear infinite" }} />
                  Generando con IA...
                </span>
              ) : atLimit ? "Límite alcanzado — Ver planes" : `Generar ${format || "contenido"}`}
            </button>
          </div>

          <div className="space-y-6" style={{ animation: "fadeUp .4s ease-out .1s both" }}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">Resultado</h3>
              {result && (
                <button onClick={copyToClipboard}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-400 hover:text-white hover:border-zinc-700 transition-all">
                  {copied ? "✓ Copiado" : "📋 Copiar"}
                </button>
              )}
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 min-h-[400px] flex">
              {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-4">
                  <div className="w-10 h-10 border-2 border-zinc-700 border-t-purple-400 rounded-full" style={{ animation: "spin 1s linear infinite" }} />
                  <div className="text-center">
                    <p className="text-zinc-400 text-sm font-medium">Generando contenido...</p>
                    <p className="text-zinc-600 text-xs mt-1">Analizando tu marca y optimizando para {platform?.name}</p>
                  </div>
                </div>
              ) : result ? (
                <pre className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed flex-1" style={{ fontFamily: "'Outfit', sans-serif" }}>{result}</pre>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="text-4xl mb-4 opacity-20">✨</div>
                  <p className="text-zinc-600 text-sm">Tu contenido generado aparecerá aquí</p>
                  <p className="text-zinc-700 text-xs mt-1">Rellena los datos de tu marca y genera</p>
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-zinc-500 mb-3">Historial reciente</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {history.slice(0, 5).map(h => (
                    <button key={h.id} onClick={() => setResult(h.content)}
                      className="w-full text-left px-4 py-3 rounded-xl bg-zinc-900/50 border border-zinc-800/50 hover:border-zinc-700 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-zinc-400 font-medium">{h.platform} · {h.format}</span>
                        <span className="text-xs text-zinc-600">{h.date}</span>
                      </div>
                      <p className="text-xs text-zinc-600 mt-1 truncate">{h.brand}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showPricing && <PricingModal plan={plan} upgradePlan={upgradePlan} onClose={() => setShowPricing(false)} />}
    </div>
  );
}

// ─── PRICING MODAL (shared between landing & app) ───
function PricingModal({ plan, upgradePlan, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black text-white">Planes y precios</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-zinc-800 text-white flex items-center justify-center hover:bg-zinc-700">✕</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PRICING.map(p => (
            <div key={p.id} className={`rounded-2xl p-6 border ${p.id === "starter" ? "border-purple-500 bg-purple-500/5" : "border-zinc-800 bg-zinc-800/30"}`}>
              {p.id === "starter" && <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Popular</span>}
              <h3 className="text-white font-bold text-lg mt-1">{p.name}</h3>
              <div className="mt-2 mb-4"><span className="text-3xl font-black text-white">{p.price === 0 ? "0€" : `${p.price}€`}</span><span className="text-zinc-500 text-sm">/mes</span></div>
              <ul className="space-y-2 mb-6">{p.features.map((f, i) => <li key={i} className="text-sm text-zinc-400 flex items-start gap-2"><span className="text-emerald-400">✓</span>{f}</li>)}</ul>
              <button onClick={() => upgradePlan(p.id)} className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${plan === p.id ? "bg-zinc-700 text-zinc-500" : p.id === "starter" ? "bg-purple-600 text-white hover:bg-purple-500" : "bg-zinc-800 text-white hover:bg-zinc-700"}`}>
                {plan === p.id ? "Plan actual" : p.price === 0 ? "Empezar" : "Elegir"}
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs text-zinc-600 text-center mt-6">Pago seguro con Stripe. Cancela cuando quieras.</p>
      </div>
    </div>
  );
}
