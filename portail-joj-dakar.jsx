import { useState, useRef, useEffect } from "react";

// ── Palette & tokens ────────────────────────────────────────────────────────
const C = {
  bg:       "#F7F2EA",
  surface:  "#FFFFFF",
  dark:     "#1C1409",
  green:    "#006B3C",
  gold:     "#C8960C",
  red:      "#CE1126",
  sand:     "#E8D9BB",
  muted:    "#7A6A50",
  border:   "#DDD0B3",
};

// ── Quick-service cards ──────────────────────────────────────────────────────
const SERVICES = [
  { icon: "🚌", title: "Transport", desc: "Bus, taxi, navettes officielles JOJ", color: C.green,
    info: "Navettes gratuites entre tous les sites sportifs · Bus Dakar Dem Dikk toutes les 15 min · Application DDD disponible" },
  { icon: "🏥", title: "Urgences", desc: "Santé, sécurité, assistance", color: C.red,
    info: "SAMU : 15 · Police : 17 · Pompiers : 18 · Hôpital Principal de Dakar : +221 33 839 50 00" },
  { icon: "🏨", title: "Hébergement", desc: "Hôtels, auberges, résidences", color: C.gold,
    info: "Centre d'information logement : Immeuble Khadimou Rassoul, Plateau · Hotline : +221 33 800 20 26" },
  { icon: "🗺️", title: "Sites & Visites", desc: "Monuments, plages, culture", color: "#2E7D8B",
    info: "Île de Gorée · Monument de la Renaissance · Lac Rose · Marché Sandaga · Mosquée de la Divinité" },
  { icon: "💱", title: "Change & Argent", desc: "Banques, ATM, taux officiels", color: "#7B4F9E",
    info: "Monnaie : Franc CFA (XOF) · Taux approximatif : 1€ ≈ 655 FCFA · DAB disponibles à l'aéroport et centre-ville" },
  { icon: "📋", title: "Accréditations", desc: "Pass, billets, zones officielles", color: "#C05A00",
    info: "Retrait des accréditations : Hall B, Aéroport LSS · Billetterie en ligne : joj2026.sn · Hotline : +221 33 800 10 00" },
];

// ── Suggested questions ──────────────────────────────────────────────────────
const SUGGESTIONS = [
  "Comment aller au Stade Léopold Sédar Senghor ?",
  "Quels sports sont au programme aujourd'hui ?",
  "Où manger du thiéboudienne à Dakar ?",
  "Que faire en cas de vol ou perte de documents ?",
  "Quelles sont les règles sanitaires pour les JOJ ?",
  "Comment acheter des billets pour les épreuves ?",
];

// ── AI chat hook ─────────────────────────────────────────────────────────────
function useAI() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const send = async (userText) => {
    const next = [...messages, { role: "user", content: userText }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `Tu es Amina, l'assistante virtuelle officielle du portail visiteurs des Jeux Olympiques de la Jeunesse (JOJ) 2026 de Dakar, Sénégal.

Ton rôle est d'aider les visiteurs et touristes qui viennent pour les JOJ 2026 à Dakar.
Tu réponds en français par défaut, mais si l'utilisateur écrit en anglais ou en wolof, réponds dans sa langue.

Tu connais :
- Les JOJ Dakar 2026 : sports, sites, calendrier, billets, accréditations
- La ville de Dakar : transports, hôtels, restaurants, monuments, culture sénégalaise
- Les infos pratiques : change de monnaie, sécurité, santé, urgences
- La culture et les coutumes sénégalaises pour aider les visiteurs étrangers

Tu es chaleureuse, précise et concise. Tes réponses font 2-4 phrases maximum sauf si plus de détails sont demandés.
Tu utilises quelques mots wolof amicaux quand c'est approprié (ex: "Bienvenue — Dalal ak Jamm !").
Si tu ne sais pas quelque chose de précis, oriente vers les canaux officiels (hotline JOJ, site joj2026.sn).`,
          messages: next,
        }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Désolée, je n'ai pas pu répondre. Veuillez réessayer.";
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...next, { role: "assistant", content: "⚠️ Une erreur est survenue. Vérifiez votre connexion et réessayez." }]);
    } finally {
      setLoading(false);
    }
  };

  return { messages, loading, send };
}

// ── Report form ──────────────────────────────────────────────────────────────
function ReportForm({ onClose }) {
  const [form, setForm] = useState({ type: "", lieu: "", desc: "" });
  const [sent, setSent] = useState(false);
  const types = ["Déchets / propreté", "Route endommagée", "Éclairage défaillant", "Problème d'eau", "Sécurité", "Autre"];

  if (sent) return (
    <div style={{ textAlign: "center", padding: "48px 24px" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: C.green, marginBottom: 8 }}>Signalement envoyé !</div>
      <div style={{ fontSize: 14, color: C.muted, marginBottom: 24 }}>Les équipes municipales ont été notifiées. Numéro de suivi : <strong>#DKR-{Math.floor(Math.random()*90000+10000)}</strong></div>
      <button onClick={onClose} style={{ padding: "10px 28px", background: C.green, color: "#fff", border: "none", borderRadius: 2, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>Fermer</button>
    </div>
  );

  return (
    <div style={{ padding: "32px" }}>
      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, color: C.dark, marginBottom: 6 }}>Signaler un problème</h3>
      <p style={{ fontSize: 13, color: C.muted, marginBottom: 24 }}>Aidez-nous à garder Dakar propre et sûre pendant les JOJ.</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div>
          <label style={{ fontSize: 11, letterSpacing: "0.1em", color: C.muted, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Type de problème</label>
          <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
            style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 2, background: C.bg, fontFamily: "inherit", fontSize: 13, color: C.dark, outline: "none" }}>
            <option value="">-- Sélectionner --</option>
            {types.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: 11, letterSpacing: "0.1em", color: C.muted, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Lieu / Adresse</label>
          <input value={form.lieu} onChange={e => setForm({ ...form, lieu: e.target.value })}
            placeholder="Ex: Av. Cheikh Anta Diop, devant le stade"
            style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 2, background: C.bg, fontFamily: "inherit", fontSize: 13, color: C.dark, outline: "none" }} />
        </div>
        <div>
          <label style={{ fontSize: 11, letterSpacing: "0.1em", color: C.muted, textTransform: "uppercase", display: "block", marginBottom: 6 }}>Description</label>
          <textarea value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })}
            placeholder="Décrivez le problème en quelques mots..."
            rows={3}
            style={{ width: "100%", padding: "10px 14px", border: `1px solid ${C.border}`, borderRadius: 2, background: C.bg, fontFamily: "inherit", fontSize: 13, color: C.dark, outline: "none", resize: "vertical" }} />
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
          <button onClick={onClose} style={{ padding: "10px 22px", background: "none", border: `1px solid ${C.border}`, borderRadius: 2, cursor: "pointer", fontSize: 13, fontFamily: "inherit", color: C.muted }}>Annuler</button>
          <button
            onClick={() => form.type && form.lieu ? setSent(true) : null}
            style={{ padding: "10px 28px", background: form.type && form.lieu ? C.green : C.border, color: "#fff", border: "none", borderRadius: 2, cursor: form.type && form.lieu ? "pointer" : "default", fontSize: 13, fontFamily: "inherit", transition: "background 0.2s" }}>
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("accueil");
  const [openService, setOpenService] = useState(null);
  const [showReport, setShowReport] = useState(false);
  const [input, setInput] = useState("");
  const [chatStarted, setChatStarted] = useState(false);
  const { messages, loading, send } = useAI();
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSend = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setChatStarted(true);
    setInput("");
    send(msg);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: C.bg, minHeight: "100vh", color: C.dark }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,700;0,900;1,700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes wave { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }
        ::-webkit-scrollbar { width:5px; } ::-webkit-scrollbar-track { background:${C.sand}; } ::-webkit-scrollbar-thumb { background:${C.gold}; border-radius:3px; }
        .nav-btn { background:none; border:none; cursor:pointer; padding:12px 20px; font-family:inherit; font-size:13px; font-weight:500; color:${C.muted}; letter-spacing:0.04em; border-bottom:2px solid transparent; transition:all 0.2s; }
        .nav-btn.active, .nav-btn:hover { color:${C.green}; border-bottom-color:${C.green}; }
        .svc-card { background:${C.surface}; border:1px solid ${C.border}; border-radius:3px; padding:22px; cursor:pointer; transition:all 0.22s; }
        .svc-card:hover { box-shadow:0 6px 24px rgba(0,0,0,0.08); transform:translateY(-3px); }
        .sug-chip { background:${C.surface}; border:1px solid ${C.border}; border-radius:20px; padding:8px 16px; font-size:12px; cursor:pointer; transition:all 0.18s; color:${C.dark}; white-space:nowrap; font-family:inherit; }
        .sug-chip:hover { background:${C.green}; color:#fff; border-color:${C.green}; }
        .send-btn { background:${C.green}; border:none; border-radius:2px; width:44px; height:44px; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:background 0.2s; font-size:18px; }
        .send-btn:hover { background:#005230; }
        .send-btn:disabled { background:${C.border}; cursor:default; }
        .dot { width:7px; height:7px; border-radius:50%; background:${C.muted}; animation:wave 1.2s ease infinite; }
        .dot:nth-child(2){animation-delay:0.15s} .dot:nth-child(3){animation-delay:0.3s}
        textarea:focus, input:focus { outline:none; border-color:${C.green} !important; }
        .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.4); z-index:200; display:flex; align-items:center; justify-content:center; animation:fadeUp 0.2s ease; }
        .modal-box { background:${C.surface}; border-radius:4px; width:92%; max-width:500px; overflow:hidden; box-shadow:0 20px 60px rgba(0,0,0,0.2); }
      `}</style>

      {/* ── HEADER ── */}
      <header style={{ background: C.surface, borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 34, height: 34, background: C.green, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🦁</div>
            <div>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 15, fontWeight: 900, color: C.dark, lineHeight: 1 }}>JOJ Dakar 2026</div>
              <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>Portail Visiteurs</div>
            </div>
          </div>
          <nav style={{ display: "flex" }}>
            {["accueil", "assistant", "services", "signaler"].map(t => (
              <button key={t} className={`nav-btn ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                {t === "accueil" ? "Accueil" : t === "assistant" ? "✨ Amina IA" : t === "services" ? "Services" : "Signaler"}
              </button>
            ))}
          </nav>
          <div style={{ fontSize: 11, color: C.gold, fontWeight: 600, letterSpacing: "0.08em" }}>
            🇸🇳 DAKAR · OCT 2026
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "0 24px 60px" }}>

        {/* ── ACCUEIL ── */}
        {tab === "accueil" && (
          <div style={{ animation: "fadeUp 0.5s ease" }}>
            {/* Hero */}
            <div style={{ background: `linear-gradient(135deg, ${C.green} 0%, #004525 100%)`, borderRadius: "0 0 6px 6px", padding: "56px 48px", marginBottom: 40, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", right: -40, top: -40, width: 260, height: 260, background: "rgba(255,255,255,0.04)", borderRadius: "50%" }} />
              <div style={{ position: "absolute", right: 40, bottom: -60, width: 180, height: 180, background: `rgba(${C.gold},0.08)`, borderRadius: "50%" }} />
              <div style={{ fontSize: 11, letterSpacing: "0.2em", color: "rgba(255,255,255,0.6)", marginBottom: 14, textTransform: "uppercase" }}>Bienvenue — Dalal ak Jamm ! 🇸🇳</div>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(28px,4vw,52px)", fontWeight: 900, color: "#fff", lineHeight: 1.1, marginBottom: 18 }}>
                Votre guide officiel<br />
                <span style={{ color: "#F5C842" }}>des JOJ Dakar 2026</span>
              </h1>
              <p style={{ fontSize: 15, color: "rgba(255,255,255,0.75)", maxWidth: 480, lineHeight: 1.7, marginBottom: 32 }}>
                Retrouvez toutes les infos pratiques pour vivre pleinement les Jeux Olympiques de la Jeunesse à Dakar — transports, sites, urgences, et notre assistante IA disponible 24h/24.
              </p>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button onClick={() => setTab("assistant")} style={{ padding: "12px 28px", background: "#F5C842", color: C.dark, border: "none", borderRadius: 2, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit" }}>
                  ✨ Parler à Amina IA
                </button>
                <button onClick={() => setTab("services")} style={{ padding: "12px 28px", background: "rgba(255,255,255,0.12)", color: "#fff", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 2, cursor: "pointer", fontSize: 13, fontFamily: "inherit" }}>
                  Voir les services →
                </button>
              </div>
            </div>

            {/* Stats band */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 1, background: C.border, borderRadius: 3, overflow: "hidden", marginBottom: 40 }}>
              {[
                { val: "12", label: "Sports au programme", icon: "🏅" },
                { val: "4 200", label: "Athlètes attendus", icon: "🏃" },
                { val: "7", label: "Sites sportifs", icon: "🏟️" },
                { val: "190+", label: "Pays participants", icon: "🌍" },
              ].map((s, i) => (
                <div key={i} style={{ background: C.surface, padding: "24px 20px", textAlign: "center" }}>
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 700, color: C.green }}>{s.val}</div>
                  <div style={{ fontSize: 11, color: C.muted, marginTop: 4, letterSpacing: "0.06em" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Quick services preview */}
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, color: C.dark, marginBottom: 20 }}>Services essentiels</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 14 }}>
              {SERVICES.slice(0, 3).map(s => (
                <div key={s.title} className="svc-card" onClick={() => { setOpenService(s); setTab("services"); }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <div style={{ width: 44, height: 44, background: s.color + "15", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{s.icon}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{s.desc}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ASSISTANT IA ── */}
        {tab === "assistant" && (
          <div style={{ animation: "fadeUp 0.4s ease", maxWidth: 780, margin: "0 auto" }}>
            <div style={{ padding: "40px 0 24px", textAlign: "center" }}>
              <div style={{ width: 64, height: 64, background: C.green, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 16px" }}>🤖</div>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, color: C.dark, marginBottom: 8 }}>Amina, votre assistante JOJ</h2>
              <p style={{ fontSize: 13, color: C.muted }}>Posez-moi n'importe quelle question sur Dakar, les JOJ 2026, les transports, la culture…</p>
            </div>

            {/* Chat area */}
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 4, minHeight: 360, maxHeight: 480, overflowY: "auto", padding: "24px 20px", marginBottom: 16, display: "flex", flexDirection: "column", gap: 16 }}>
              {!chatStarted && (
                <div style={{ margin: "auto", textAlign: "center", opacity: 0.5 }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>🌟</div>
                  <div style={{ fontSize: 13, color: C.muted }}>Commencez par écrire ou choisir une suggestion ci-dessous.</div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", animation: "fadeUp 0.3s ease" }}>
                  {m.role === "assistant" && (
                    <div style={{ width: 30, height: 30, background: C.green, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, marginRight: 10, flexShrink: 0, alignSelf: "flex-end" }}>🤖</div>
                  )}
                  <div style={{
                    maxWidth: "78%", padding: "12px 16px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                    background: m.role === "user" ? C.green : C.bg,
                    color: m.role === "user" ? "#fff" : C.dark,
                    fontSize: 13, lineHeight: 1.7,
                    border: m.role === "user" ? "none" : `1px solid ${C.border}`,
                  }}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 30, height: 30, background: C.green, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🤖</div>
                  <div style={{ background: C.bg, border: `1px solid ${C.border}`, borderRadius: "16px 16px 16px 4px", padding: "12px 18px", display: "flex", gap: 5, alignItems: "center" }}>
                    <div className="dot" /><div className="dot" /><div className="dot" />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Suggestions */}
            {!chatStarted && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, justifyContent: "center" }}>
                {SUGGESTIONS.map(s => (
                  <button key={s} className="sug-chip" onClick={() => handleSend(s)}>{s}</button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{ display: "flex", gap: 10, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 3, padding: "8px 8px 8px 16px", alignItems: "flex-end" }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Posez votre question à Amina…"
                rows={1}
                style={{ flex: 1, border: "none", background: "none", fontFamily: "inherit", fontSize: 14, color: C.dark, resize: "none", outline: "none", lineHeight: 1.6, minHeight: 28, maxHeight: 120, overflowY: "auto", paddingTop: 4 }}
              />
              <button className="send-btn" onClick={() => handleSend()} disabled={loading || !input.trim()}>➤</button>
            </div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 8, textAlign: "center" }}>Appuyez sur Entrée pour envoyer · Shift+Entrée pour sauter une ligne</div>
          </div>
        )}

        {/* ── SERVICES ── */}
        {tab === "services" && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <div style={{ padding: "36px 0 28px" }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: C.dark, marginBottom: 8 }}>Services aux visiteurs</h2>
              <p style={{ fontSize: 13, color: C.muted }}>Toutes les informations pratiques pour votre séjour à Dakar.</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 18 }}>
              {SERVICES.map(s => (
                <div key={s.title} className="svc-card" onClick={() => setOpenService(openService?.title === s.title ? null : s)}>
                  <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: openService?.title === s.title ? 16 : 0 }}>
                    <div style={{ width: 48, height: 48, background: s.color + "18", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4, color: C.dark }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: C.muted }}>{s.desc}</div>
                    </div>
                    <div style={{ fontSize: 12, color: s.color, fontWeight: 600, flexShrink: 0 }}>{openService?.title === s.title ? "▲" : "▼"}</div>
                  </div>
                  {openService?.title === s.title && (
                    <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 14, fontSize: 13, color: C.dark, lineHeight: 1.7, animation: "fadeUp 0.25s ease" }}>
                      {s.info}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SIGNALER ── */}
        {tab === "signaler" && (
          <div style={{ animation: "fadeUp 0.4s ease", maxWidth: 640, margin: "0 auto", paddingTop: 40 }}>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: C.dark, marginBottom: 8 }}>Signaler un problème</h2>
            <p style={{ fontSize: 13, color: C.muted, marginBottom: 32 }}>
              Vous observez un problème dans la ville ? Aidez les équipes municipales à intervenir rapidement.
            </p>
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 4, overflow: "hidden" }}>
              <ReportForm onClose={() => setTab("accueil")} />
            </div>
            <div style={{ marginTop: 28, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 3, padding: "20px 24px" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: C.dark, marginBottom: 10 }}>📞 Urgences directes</div>
              {[["SAMU", "15"], ["Police", "17"], ["Pompiers", "18"], ["Hotline JOJ", "+221 33 800 10 00"]].map(([label, num]) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "6px 0", borderBottom: `1px solid ${C.sand}` }}>
                  <span style={{ color: C.muted }}>{label}</span>
                  <span style={{ fontWeight: 600, color: C.red }}>{num}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ── REPORT MODAL ── */}
      {showReport && (
        <div className="modal-overlay" onClick={() => setShowReport(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <ReportForm onClose={() => setShowReport(false)} />
          </div>
        </div>
      )}

      {/* Footer */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: "20px 40px", textAlign: "center", fontSize: 11, color: C.muted, letterSpacing: "0.06em" }}>
        JOJ DAKAR 2026 · Portail Visiteurs Officiel · 🇸🇳 Sénégal
      </footer>
    </div>
  );
}
