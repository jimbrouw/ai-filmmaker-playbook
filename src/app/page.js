"use client";

import { useState, useRef, useEffect } from "react";

const BRANDS = {
  kitface: {
    id: "kitface", name: "Kitface.app", icon: "ti-shirt",
    tagline: "Football face-in-kit poster generator",
    description: "Composites your face into a celebrating footballer in your chosen team's kit. Creates personalised posters and birthday cards. World Cup 2026 timing.",
    brief: { who: "Parent or partner, 30–55, buying a personalised gift for a football-loving child or friend", wrongBelief: "Personalised football gifts look cheap or cost a fortune and take weeks to arrive", rightBelief: "I can make a brilliant custom football poster in under 2 minutes, free", action: "Visit kitface.app and upload a photo", tone: "Warm, celebratory, fast-paced" }
  },
  flogspot: {
    id: "flogspot", name: "Flog Spot App", icon: "ti-camera",
    tagline: "Photo → best price + marketplace finder",
    description: "Take a photo of any item. Identifies it, writes the listing, finds the market price, recommends the best selling platform — eBay, Depop, Vinted, Reverb, etc.",
    brief: { who: "Someone clearing out clothes, gear or collectables at home, unsure where or what to price things online", wrongBelief: "eBay is always the best place to sell, and you have to research prices yourself", rightBelief: "Different items sell for more on different platforms — Flog Spot finds the right one from a photo", action: "Download the Flog Spot app", tone: "Confident, practical, money-focused" }
  },
  vibleton: {
    id: "vibleton", name: "Vibleton.live", icon: "ti-music",
    tagline: "AI MIDI generation for Ableton Live",
    description: "Describe what you want in plain English and get playable MIDI tracks in Ableton Live instantly. Anti-blank-page tool for producers.",
    brief: { who: "Intermediate Ableton producer stuck on blank projects or struggling to start new ideas", wrongBelief: "You need music theory or expensive plugins to quickly build arrangements in Ableton", rightBelief: "Describe what you want in plain English and get playable MIDI instantly", action: "Try Vibleton.live free", tone: "Technical, creator-to-creator, direct" }
  }
};

const QUESTIONS = [
  { key: "who", q: "Who's this video for?", hint: "One specific person — age, situation, what they need right now", eg: 'e.g. "A mum in her 40s looking for a last-minute football birthday present"' },
  { key: "wrongBelief", q: "What's the belief that's holding them back?", hint: "The wrong assumption they have right now", eg: 'e.g. "Personalised gifts take ages and cost a fortune"' },
  { key: "rightBelief", q: "What should they believe after watching?", hint: "The one shift you want to create", eg: 'e.g. "I can make something brilliant in 2 minutes, free"' },
  { key: "action", q: "What's the one thing you want them to do?", hint: "Be specific — URL, download, DM...", eg: 'e.g. "Visit kitface.app and upload a photo"' },
  { key: "tone", q: "How should this video feel?", hint: "Two or three words is plenty", eg: 'e.g. "Warm, exciting, fast"' }
];

const PLATFORMS = [
  { id: "tiktok", label: "TikTok", icon: "ti-brand-tiktok", spec: "15–60s vertical, hook in 1.5s, casual punchy tone, fast cuts" },
  { id: "reels", label: "Reels", icon: "ti-brand-instagram", spec: "15–90s vertical, hook in 2s, slightly more polished" },
  { id: "shorts", label: "YouTube Shorts", icon: "ti-brand-youtube", spec: "Under 60s vertical, hook in 3s, slightly slower pacing OK" },
  { id: "linkedin", label: "LinkedIn", icon: "ti-brand-linkedin", spec: "60–90s horizontal, professional tone, less salesy" }
];

const STEPS = ["Brand", "Brief", "Hooks", "Script", "Prompts", "Done"];

const css = `
.pb-btn{display:inline-flex;align-items:center;gap:6px;padding:9px 18px;border:0.5px solid var(--color-border-secondary);border-radius:8px;background:transparent;cursor:pointer;font-size:14px;color:var(--color-text-primary);font-family:var(--font-sans);transition:background .15s}
.pb-btn:hover{background:#f3f4f6}
.pb-btn:disabled{opacity:.35;cursor:not-allowed}
.pb-btn.primary{font-weight:500;border-color:#000;background:#000;color:#fff}
.pb-btn.primary:hover{background:#333}
.pb-card{background:#fff;border:0.5px solid #e5e7eb;border-radius:12px;padding:1rem 1.25rem;cursor:pointer;transition:border-color .15s}
.pb-card:hover{border-color:#9ca3af}
.pb-card.sel{border:1px solid #000}
.hook-row{padding:10px 14px;border-radius:8px;border:0.5px solid #e5e7eb;background:#fff;cursor:pointer;margin-bottom:8px;font-size:14px;color:#111;transition:all .15s}
.hook-row:hover{background:#f9fafb}
.hook-row.sel{border:1px solid #000;background:#f3f4f6}
.chip{padding:6px 14px;border-radius:8px;font-size:13px;cursor:pointer;border:0.5px solid #e5e7eb;background:transparent;color:#111;font-family:var(--font-sans);transition:all .15s}
.chip:hover{background:#f3f4f6}
.chip.on{border-color:#000;background:#f3f4f6;font-weight:500}
.cpbtn{display:inline-flex;align-items:center;gap:4px;padding:5px 10px;border:0.5px solid #e5e7eb;border-radius:8px;background:transparent;cursor:pointer;font-size:12px;color:#4b5563;font-family:var(--font-sans);transition:all .15s}
.cpbtn:hover{background:#f3f4f6}
.mic-btn{width:50px;height:50px;border-radius:50%;border:0.5px solid #d1d5db;background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:20px;color:#4b5563;transition:all .15s;flex-shrink:0}
.mic-btn:hover{background:#f3f4f6}
.mic-btn.on{border-color:#ef4444;color:#ef4444;animation:pulse 1s infinite}
.mic-btn:disabled{opacity:.35;cursor:not-allowed}
.pre{white-space:pre-wrap;font-size:13px;line-height:1.7;padding:1rem;background:#f9fafb;border-radius:8px;color:#111;border:0.5px solid #e5e7eb;font-family:var(--font-sans)}
.scrd{background:#f9fafb;border-radius:8px;padding:1rem;margin-bottom:10px;border:0.5px solid #e5e7eb}
.badge{display:inline-block;font-size:11px;font-weight:500;padding:2px 8px;border-radius:99px;background:#e0e7ff;color:#3730a3}
.exp-wrap{border:0.5px solid #e5e7eb;border-radius:12px;overflow:hidden;margin-bottom:12px}
.exp-head{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;cursor:pointer;background:#fff;transition:background .15s}
.exp-head:hover{background:#f9fafb}
.exp-body{padding:16px;border-top:0.5px solid #e5e7eb}
.pt-row{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:8px;border:0.5px solid #e5e7eb;cursor:pointer;transition:all .15s;margin-bottom:8px}
.pt-row:hover{background:#f9fafb}
.pt-row.on{border-color:#000;background:#f9fafb}
textarea.pbi{width:100%;box-sizing:border-box;resize:none;font-size:15px;line-height:1.6;padding:12px 14px;border:0.5px solid #d1d5db;border-radius:8px;background:#fff;color:#111;font-family:var(--font-sans);min-height:85px}
textarea.pbi:focus{outline:none;border-color:#3b82f6}
input.pbi{width:100%;box-sizing:border-box;font-size:14px;padding:9px 12px;border:0.5px solid #d1d5db;border-radius:8px;background:#fff;color:#111;font-family:var(--font-sans)}
input.pbi:focus{outline:none;border-color:#3b82f6}
.nav{display:flex;justify-content:space-between;align-items:center;margin-top:2rem;padding-top:1.5rem;border-top:0.5px solid #e5e7eb}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(224,64,64,.3)}50%{box-shadow:0 0 0 6px rgba(224,64,64,0)}}
@keyframes spin{to{transform:rotate(360deg)}}
.spin{width:17px;height:17px;border:2px solid #e5e7eb;border-top-color:#6b7280;border-radius:50%;animation:spin .7s linear infinite}
`;

export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [isApiKeySet, setIsApiKeySet] = useState(false);
  const [step, setStep] = useState(0);
  const [brand, setBrand] = useState(null);
  const [qIdx, setQIdx] = useState(0);
  const [rawInput, setRawInput] = useState("");
  const [refined, setRefined] = useState("");
  const [refOpts, setRefOpts] = useState([]);
  const [answers, setAnswers] = useState({ who: "", wrongBelief: "", rightBelief: "", action: "", tone: "" });
  const [refining, setRefining] = useState(false);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const [hasSpeech, setHasSpeech] = useState(false);
  const [hooks, setHooks] = useState([]);
  const [hook, setHook] = useState(null);
  const [scriptLen, setScriptLen] = useState("30s");
  const [script, setScript] = useState("");
  const [visuals, setVisuals] = useState([]);
  const [music, setMusic] = useState("");
  const [outOpen, setOutOpen] = useState(false);
  const [targetClient, setTargetClient] = useState("");
  const [outFormat, setOutFormat] = useState("dm");
  const [outResult, setOutResult] = useState("");
  const [outLoading, setOutLoading] = useState(false);
  const [platOpen, setPlatOpen] = useState(false);
  const [selPlats, setSelPlats] = useState([]);
  const [platScripts, setPlatScripts] = useState({});
  const [platLoading, setPlatLoading] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [showCustom, setShowCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState("");
  const [copied, setCopied] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHasSpeech("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
      const stored = localStorage.getItem("gemini_api_key");
      if (stored) {
        setApiKey(stored);
        setIsApiKeySet(true);
      }
    }
  }, []);

  const [apiKeyErr, setApiKeyErr] = useState("");

  const saveApiKey = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) { setApiKeyErr("Please enter your API key."); return; }
    if (!trimmed.startsWith("AIza") || trimmed.length < 35) {
      setApiKeyErr("That doesn't look like a valid Gemini API key — it should start with \"AIza\".");
      return;
    }
    setApiKeyErr("");
    localStorage.setItem("gemini_api_key", trimmed);
    setIsApiKeySet(true);
  };

  const removeApiKey = () => {
    localStorage.removeItem("gemini_api_key");
    setApiKey("");
    setIsApiKeySet(false);
    setApiKeyErr("");
  };

  async function callClaude(system, user, maxTokens = 1200) {
    const r = await fetch("/api/generate", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ system, user, maxTokens, apiKey })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "API error");
    return d.text;
  }

  function parseJSON(text) {
    try {
      if (!text) return null;
      // Extract array if it looks like one
      const startArr = text.indexOf('[');
      const endArr = text.lastIndexOf(']');
      // Extract object if it looks like one
      const startObj = text.indexOf('{');
      const endObj = text.lastIndexOf('}');
      
      if (startArr !== -1 && endArr !== -1 && (startObj === -1 || startArr < startObj)) {
        return JSON.parse(text.substring(startArr, endArr + 1));
      }
      if (startObj !== -1 && endObj !== -1) {
        return JSON.parse(text.substring(startObj, endObj + 1));
      }
      return JSON.parse(text.trim().replace(/^```json?\s*/i, "").replace(/```\s*$/, ""));
    } catch (e) {
      console.error("Failed to parse JSON:", text, e);
      return null;
    }
  }

  const cp = (text, id) => { navigator.clipboard.writeText(text).catch(() => { }); setCopied(id); setTimeout(() => setCopied(null), 2000); };
  const CopyBtn = ({ text, id }) => (
    <button className="cpbtn" onClick={() => cp(text, id)}>
      <i className={`ti ${copied === id ? "ti-check" : "ti-copy"}`} style={{ fontSize: 12 }} aria-hidden="true" />
      {copied === id ? "Copied" : "Copy"}
    </button>
  );
  const Spin = ({ msg }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "1rem 0", color: "#6b7280", fontSize: 14 }}>
      <div className="spin" /> {msg || loadMsg}
    </div>
  );
  const NavRow = ({ canBack, onBack, canNext, onNext, nextLabel = "Next →" }) => (
    <div className="nav">
      {canBack ? <button className="pb-btn" onClick={onBack}><i className="ti ti-arrow-left" aria-hidden="true" /> Back</button> : <div />}
      <button className="pb-btn primary" disabled={!canNext} onClick={onNext}>{nextLabel}</button>
    </div>
  );

  const startListen = () => {
    if (!hasSpeech) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const r = new SR(); r.continuous = false; r.interimResults = true; r.lang = "en-GB";
    recRef.current = r; setListening(true);
    r.onresult = e => { const t = Array.from(e.results).map(x => x[0].transcript).join(""); setRawInput(t); };
    r.onend = () => setListening(false); r.onerror = () => setListening(false); r.start();
  };
  const stopListen = () => { recRef.current?.stop(); setListening(false); };

  const refineAnswer = async () => {
    if (!rawInput.trim()) return;
    setRefining(true); setRefined(""); setRefOpts([]);
    const q = QUESTIONS[qIdx];
    try {
      const text = await callClaude(
        "You are a creative director. Return ONLY valid JSON: {\"refined\":\"one polished sentence\",\"options\":[\"alt 1\",\"alt 2\"]}. No other text.",
        `Brand: ${brand.name}\nDescription: ${brand.description}\nQuestion: ${q.q}\nRaw: "${rawInput}"\n\nRefine into a punchy one-sentence ad brief answer. Give 2 short alternatives.`
      );
      const p = parseJSON(text);
      if (p) { setRefined(p.refined || ""); setRefOpts(p.options || []); }
      else setRefined(rawInput);
    } catch { setRefined(rawInput); }
    setRefining(false);
  };

  const acceptAnswer = val => {
    const key = QUESTIONS[qIdx].key;
    const next = { ...answers, [key]: val };
    setAnswers(next);
    if (qIdx < QUESTIONS.length - 1) { setQIdx(qIdx + 1); setRawInput(""); setRefined(""); setRefOpts([]); }
    else setStep(2);
  };

  const pickBrand = b => { setBrand(b); setAnswers({ ...b.brief }); setQIdx(0); setRawInput(""); setRefined(""); setRefOpts([]); setStep(1); };

  const buildCustom = async () => {
    if (!customName.trim() || !customDesc.trim()) { setErr("Name and description required."); return; }
    setErr(""); setLoading(true); setLoadMsg("Building brief...");
    try {
      const text = await callClaude(
        "Return ONLY valid JSON with keys: who, wrongBelief, rightBelief, action, tone. No other text.",
        `Brand: ${customName}\nDescription: ${customDesc}\nFill a one-sentence ad brief for each key.`
      );
      const p = parseJSON(text) || { who: "", wrongBelief: "", rightBelief: "", action: "", tone: "" };
      const b = { id: "custom", name: customName, icon: "ti-sparkles", tagline: customDesc, description: customDesc, brief: p };
      setBrand(b); setAnswers(p); setQIdx(0); setRawInput(""); setRefined(""); setRefOpts([]); setStep(1);
    } catch { setErr("API error — try again."); }
    setLoading(false); setLoadMsg("");
  };

  const genHooks = async () => {
    setErr(""); setLoading(true); setLoadMsg("Writing 10 hooks..."); setHook(null);
    try {
      const text = await callClaude(
        "Return ONLY a valid JSON array of exactly 10 hook strings. No markdown, no other text.",
        `Brand: ${brand.name}\nDescription: ${brand.description}\nTarget: ${answers.who}\nChallenge: ${answers.wrongBelief}\nTone: ${answers.tone}\n\nWrite 10 video hooks for TikTok/Reels. Each under 12 words. Mix: bold claims, questions, problems, surprises. No clichés. No emojis.`
      );
      const p = parseJSON(text); setHooks(Array.isArray(p) ? p : ["Error — try again"]);
    } catch (e) { setErr(e.message || "Could not generate hooks."); }
    setLoading(false); setLoadMsg("");
  };

  const genScript = async () => {
    setErr(""); setLoading(true); setLoadMsg("Writing script...");
    const wc = { "15s": 40, "30s": 75, "60s": 150 }[scriptLen] || 75;
    try {
      const text = await callClaude(
        "Write a short-form ad script. Label each section on its own line: HOOK: / PROBLEM: / AGITATE: / SOLUTION: / PROOF: / CTA:. No other text.",
        `Brand: ${brand.name}\nHook: ${hook}\nAudience: ${answers.who}\nWrong belief: ${answers.wrongBelief}\nRight belief: ${answers.rightBelief}\nCTA: ${answers.action}\nTone: ${answers.tone}\nMax words: ${wc}\nLength: ${scriptLen}`
      );
      setScript(text);
    } catch (e) { setErr(e.message || "Could not write script."); }
    setLoading(false); setLoadMsg("");
  };

  const genPrompts = async () => {
    setErr(""); setLoading(true); setLoadMsg("Building visual shots...");
    try {
      const vt = await callClaude(
        "Return ONLY a valid JSON array of 3 objects: [{\"shot\":\"...\",\"model\":\"...\",\"why\":\"...\"}]. No other text.",
        `Brand: ${brand.name}\nHook: ${hook}\nScript: ${script.substring(0, 300)}\nPlatform: 9:16 vertical TikTok/Reels\nTone: ${answers.tone}\n\nWrite 3 specific ready-to-paste AI video prompts, each a different moment.\nInclude: shot type, subject, action, environment, lighting, camera style, mood, 9:16 ratio.\nModel — pick from: Kling 3.0 (realism), Veo 3.1 (cinematic/crowd), Sora 2 (complex motion), Runway Gen-4 (character), Hailuo (fast/UGC).\nWhy: one sentence.`
      );
      setVisuals(parseJSON(vt) || []);
    } catch (e) { setVisuals([]); setErr(e.message || "Could not generate visual prompts."); }
    setLoadMsg("Writing music brief...");
    try {
      const mt = await callClaude(
        "Write a music generation prompt for Suno or ElevenLabs Music. 3–4 sentences, plain text only. End with: No lyrics. Loop-ready.",
        `Brand: ${brand.name}\nTone: ${answers.tone}\nLength: ${scriptLen}\nMessage: ${answers.rightBelief}`
      );
      setMusic(mt);
    } catch (e) { if (!err) setErr(e.message || "Could not generate music brief."); }
    setLoading(false); setLoadMsg(""); setStep(5);
  };

  const genPlatCuts = async () => {
    if (!selPlats.length) return;
    setPlatLoading(true); const results = {};
    for (const pid of selPlats) {
      const p = PLATFORMS.find(x => x.id === pid);
      try {
        const text = await callClaude(
          "Rewrite the ad script for the specified platform. Keep HOOK:/PROBLEM:/AGITATE:/SOLUTION:/PROOF:/CTA: labels. Output script only.",
          `Original:\n${script}\n\nPlatform: ${p.label}\nSpec: ${p.spec}\nBrand: ${brand.name}`
        );
        results[pid] = text;
      } catch { results[pid] = "Error — try again."; }
    }
    setPlatScripts(results); setPlatLoading(false);
  };

  const genOutreach = async () => {
    if (!targetClient.trim()) return;
    setOutLoading(true); setOutResult("");
    const fmt = { dm: "a direct message under 80 words", email: "a cold email with subject line under 150 words", fiverr: "a Fiverr gig description under 200 words" }[outFormat];
    try {
      const text = await callClaude(
        "Write direct, persuasive client outreach. No waffle. Lead with value. Don't start with Hi, Hope this finds you well, or I wanted to reach out.",
        `Brand: ${brand.name} — ${brand.description}\nSkill: AI short-form video production\nTarget: ${targetClient}\nFormat: ${fmt}\nProof: I've already made a demo video in your space.\nCTA: One clear ask.`
      );
      setOutResult(text);
    } catch { setOutResult("Error — try again."); }
    setOutLoading(false);
  };

  const reset = () => {
    setStep(0); setBrand(null); setQIdx(0); setRawInput(""); setRefined(""); setRefOpts([]);
    setAnswers({ who: "", wrongBelief: "", rightBelief: "", action: "", tone: "" });
    setHooks([]); setHook(null); setScript(""); setVisuals([]); setMusic("");
    setOutResult(""); setTargetClient(""); setPlatScripts({}); setSelPlats([]);
    setShowCustom(false); setCustomName(""); setCustomDesc(""); setErr("");
    setOutOpen(false); setPlatOpen(false);
  };

  const allContent = `# ${brand?.name || ""} — Campaign Brief\n\n## Brief\nWho: ${answers.who}\nWrong belief: ${answers.wrongBelief}\nRight belief: ${answers.rightBelief}\nCTA: ${answers.action}\nTone: ${answers.tone}\n\n## Hook\n${hook || ""}\n\n## Script (${scriptLen})\n${script}\n\n## Visual Prompts\n${visuals.map((v, i) => `\nShot ${i + 1} — ${v.model}\n${v.shot}`).join("\n")}\n\n## Music Brief\n${music}`;

  const q = QUESTIONS[qIdx];
  const briefFull = Object.values(answers).every(v => v.trim());

  if (!isApiKeySet) {
    return (
      <div style={{ maxWidth: 640, margin: "4rem auto", fontFamily: "var(--font-sans)", padding: "1.5rem" }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: "1rem" }}>AI Filmmaker Playbook</h1>
        <p style={{ marginBottom: "1.5rem", color: "#4b5563" }}>
          To use the automated playbook features (hook generation, scripting, prompts), you need a Google Gemini API key. 
          Your key is saved locally in your browser and used to securely make backend requests.
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input 
            type="password"
            className="pbi" 
            placeholder="AIza..." 
            value={apiKey} 
            onChange={e => { setApiKey(e.target.value); setApiKeyErr(""); }}
            onKeyDown={e => e.key === "Enter" && saveApiKey()}
          />
          {apiKeyErr && <div style={{ fontSize: 13, color: "#ef4444" }}>{apiKeyErr}</div>}
          <button className="pb-btn primary" style={{ alignSelf: "flex-start" }} onClick={saveApiKey}>
            Save Key & Continue
          </button>
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "#6b7280" }}>
            Get a free Gemini API key →
          </a>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{css}</style>
      <div style={{ maxWidth: 640, margin: "0 auto", fontFamily: "var(--font-sans)", padding: "1.5rem 0", paddingBottom: "4rem" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>AI Filmmaker Playbook</h2>
          <button className="pb-btn" style={{ fontSize: 12, padding: "6px 12px" }} onClick={removeApiKey}>
            Remove API Key
          </button>
        </div>

        {/* Progress bar */}
        <div style={{ display: "flex", gap: 6, marginBottom: "2rem" }}>
          {STEPS.map((label, i) => (
            <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <div style={{ width: "100%", height: 2, borderRadius: 2, background: i < step ? "#000" : i === step ? "#6b7280" : "#e5e7eb" }} />
              <span style={{ fontSize: 11, color: i < step ? "#000" : i === step ? "#6b7280" : "#9ca3af" }}>{label}</span>
            </div>
          ))}
        </div>

        {/* ── BRAND ── */}
        {step === 0 && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 .4rem" }}>Pick your brand</h1>
          <p style={{ fontSize: 14, color: "#4b5563", margin: "0 0 1.5rem" }}>Pre-loaded with context. Edit anything in the next step.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: "1.25rem" }}>
            {Object.values(BRANDS).map(b => (
              <div key={b.id} className="pb-card" onClick={() => pickBrand(b)}>
                <i className={`ti ${b.icon}`} style={{ fontSize: 20, marginBottom: 8, display: "block", color: "#6b7280" }} aria-hidden="true" />
                <div style={{ fontWeight: 500, fontSize: 14, marginBottom: 4 }}>{b.name}</div>
                <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>{b.tagline}</div>
              </div>
            ))}
          </div>
          <div className="pb-card" style={{ cursor: "default" }}>
            <button className="pb-btn" style={{ border: "none", padding: 0 }} onClick={() => setShowCustom(!showCustom)}>
              <i className="ti ti-plus" aria-hidden="true" /> Add your own brand
              <i className={`ti ti-chevron-${showCustom ? "up" : "down"}`} style={{ fontSize: 12 }} aria-hidden="true" />
            </button>
            {showCustom && <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: 10 }}>
              <input className="pbi" placeholder="Brand name" value={customName} onChange={e => setCustomName(e.target.value)} />
              <input className="pbi" placeholder="What it does in one sentence" value={customDesc} onChange={e => setCustomDesc(e.target.value)} />
              {err && <div style={{ fontSize: 13, color: "#ef4444" }}>{err}</div>}
              {loading ? <Spin /> : <button className="pb-btn primary" style={{ alignSelf: "flex-start" }} onClick={buildCustom}><i className="ti ti-sparkles" aria-hidden="true" /> Build brief with AI ↗</button>}
            </div>}
          </div>
        </>}

        {/* ── BRIEF INTERVIEW ── */}
        {step === 1 && <>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: ".25rem" }}>
            <i className={`ti ${brand?.icon}`} style={{ fontSize: 15, color: "#6b7280" }} aria-hidden="true" />
            <span style={{ fontSize: 13, color: "#6b7280", fontWeight: 500 }}>{brand?.name}</span>
            <span style={{ fontSize: 12, color: "#9ca3af" }}>· {qIdx + 1} of {QUESTIONS.length}</span>
          </div>

          {/* Dots */}
          <div style={{ display: "flex", gap: 5, marginBottom: "1.25rem" }}>
            {QUESTIONS.map((_, i) => (
              <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: i < qIdx ? "#000" : i === qIdx ? "#6b7280" : "#d1d5db" }} />
            ))}
          </div>

          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 .4rem" }}>{q.q}</h1>
          <p style={{ fontSize: 14, color: "#4b5563", margin: "0 0 1.25rem", lineHeight: 1.5 }}>{q.hint}</p>

          {/* Brand suggestion */}
          {brand?.brief?.[q.key] && <div style={{ marginBottom: "1rem" }}>
            <span style={{ fontSize: 12, color: "#9ca3af", marginRight: 8 }}>Suggestion:</span>
            <button className="chip" style={{ fontSize: 12 }} onClick={() => { setRawInput(brand.brief[q.key]); setRefined(brand.brief[q.key]); setRefOpts([]); }}>
              {brand.brief[q.key]}
            </button>
          </div>}

          {/* Input + mic row */}
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: "1rem" }}>
            <textarea className="pbi" style={{ flex: 1 }} placeholder={q.eg} value={rawInput}
              onChange={e => { setRawInput(e.target.value); setRefined(""); setRefOpts([]); }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center", paddingTop: 4 }}>
              <button className={`mic-btn${listening ? " on" : ""}`} onClick={listening ? stopListen : startListen} disabled={!hasSpeech} title={hasSpeech ? (listening ? "Stop" : "Speak answer") : "Not supported in this browser"}>
                <i className={`ti ${listening ? "ti-player-stop" : "ti-microphone"}`} aria-hidden="true" />
              </button>
              {listening && <span style={{ fontSize: 10, color: "#ef4444" }}>listening</span>}
              {!hasSpeech && <span style={{ fontSize: 10, color: "#9ca3af", textAlign: "center", maxWidth: 50 }}>mic n/a</span>}
            </div>
          </div>

          {/* Refine CTA */}
          {rawInput.trim() && !refined && (
            refining ? <Spin msg="Refining..." /> : (
              <button className="pb-btn primary" style={{ marginBottom: "1rem" }} onClick={refineAnswer}>
                <i className="ti ti-sparkles" aria-hidden="true" /> Refine with AI ↗
              </button>
            )
          )}

          {/* Refined result */}
          {refined && <div style={{ marginBottom: "1rem" }}>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>AI refined:</div>
            <div style={{ padding: "12px 14px", background: "#f9fafb", borderRadius: "8px", border: "0.5px solid #e5e7eb", fontSize: 14, lineHeight: 1.6, marginBottom: 10 }}>
              {refined}
            </div>
            {refOpts.length > 0 && <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 6 }}>Alternatives:</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {refOpts.map((opt, i) => (
                  <button key={i} className="chip" style={{ textAlign: "left", width: "fit-content" }} onClick={() => setRefined(opt)}>{opt}</button>
                ))}
              </div>
            </div>}
            <div style={{ display: "flex", gap: 8 }}>
              <button className="pb-btn primary" onClick={() => acceptAnswer(refined)}><i className="ti ti-check" aria-hidden="true" /> Use this</button>
              <button className="pb-btn" onClick={() => { setRefined(""); setRefOpts([]); }}><i className="ti ti-edit" aria-hidden="true" /> Edit</button>
            </div>
          </div>}

          {/* Use raw shortcut */}
          {rawInput.trim() && !refined && !refining && (
            <button className="pb-btn" style={{ marginTop: 4 }} onClick={() => acceptAnswer(rawInput)}>Use as-is →</button>
          )}

          {/* Previous answers */}
          {qIdx > 0 && <div style={{ marginTop: "1.5rem", paddingTop: "1.25rem", borderTop: "0.5px solid #e5e7eb" }}>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 8 }}>Saved answers</div>
            {QUESTIONS.slice(0, qIdx).map(qs => (
              <div key={qs.key} style={{ fontSize: 12, marginBottom: 4, color: "#4b5563", display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ color: "#9ca3af", flexShrink: 0 }}>{qs.q.replace("?", "")}</span>
                <span>{answers[qs.key]}</span>
                <button className="cpbtn" style={{ padding: "2px 6px", flexShrink: 0 }} onClick={() => { setQIdx(QUESTIONS.findIndex(x => x.key === qs.key)); setRawInput(answers[qs.key]); setRefined(""); setRefOpts([]); }}>
                  <i className="ti ti-edit" style={{ fontSize: 11 }} aria-hidden="true" /> edit
                </button>
              </div>
            ))}
          </div>}

          <NavRow canBack={true} onBack={() => setStep(0)} canNext={briefFull} onNext={() => setStep(2)} nextLabel="Skip to hooks →" />
        </>}

        {/* ── HOOKS ── */}
        {step === 2 && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 .4rem" }}>Generate hooks</h1>
          <p style={{ fontSize: 14, color: "#4b5563", margin: "0 0 1.5rem" }}>10 options from your brief. Pick one — it shapes the whole script.</p>
          {loading ? <Spin /> : <>
            {!hooks.length && <button className="pb-btn primary" onClick={genHooks}><i className="ti ti-sparkles" aria-hidden="true" /> Generate 10 hooks ↗</button>}
            {hooks.length > 0 && <>
              {hooks.map((h, i) => (
                <div key={i} className={`hook-row${hook === h ? " sel" : ""}`} onClick={() => setHook(h)}>
                  {hook === h && <i className="ti ti-check" style={{ marginRight: 6, color: "#10b981" }} aria-hidden="true" />}{h}
                </div>
              ))}
              <button className="pb-btn" style={{ marginTop: 4 }} onClick={() => { setHooks([]); setHook(null); genHooks(); }}>
                <i className="ti ti-refresh" aria-hidden="true" /> Regenerate
              </button>
            </>}
            {err && <div style={{ fontSize: 13, color: "#ef4444", marginTop: 8 }}>{err}</div>}
          </>}
          <NavRow canBack={true} onBack={() => setStep(1)} canNext={!!hook} onNext={() => setStep(3)} nextLabel="Use this hook →" />
        </>}

        {/* ── SCRIPT ── */}
        {step === 3 && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 .4rem" }}>Write the script</h1>
          <div style={{ fontSize: 13, color: "#4b5563", background: "#f9fafb", padding: "8px 12px", borderRadius: "8px", marginBottom: "1.25rem", border: "0.5px solid #e5e7eb" }}>
            <i className="ti ti-quote" style={{ marginRight: 6, fontSize: 12 }} aria-hidden="true" />{hook}
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ fontSize: 12, color: "#4b5563", marginBottom: 8 }}>Length</div>
            <div style={{ display: "flex", gap: 8 }}>
              {["15s", "30s", "60s"].map(l => <button key={l} className={`chip${scriptLen === l ? " on" : ""}`} onClick={() => setScriptLen(l)}>{l}</button>)}
            </div>
          </div>
          {loading ? <Spin /> : <>
            {!script && <button className="pb-btn primary" onClick={genScript}><i className="ti ti-sparkles" aria-hidden="true" /> Write script ↗</button>}
            {script && <>
              <div className="pre" style={{ marginBottom: 10 }}>{script}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <CopyBtn text={script} id="script" />
                <button className="cpbtn" onClick={() => { setScript(""); setTimeout(genScript, 50); }}><i className="ti ti-refresh" style={{ fontSize: 12 }} aria-hidden="true" /> Regenerate</button>
              </div>
            </>}
            {err && <div style={{ fontSize: 13, color: "#ef4444", marginTop: 8 }}>{err}</div>}
          </>}
          <NavRow canBack={true} onBack={() => setStep(2)} canNext={!!script} onNext={() => setStep(4)} nextLabel="Script looks good →" />
        </>}

        {/* ── PROMPTS ── */}
        {step === 4 && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, margin: "0 0 .4rem" }}>Generate prompts</h1>
          <p style={{ fontSize: 14, color: "#4b5563", margin: "0 0 1.5rem" }}>Visual shot prompts and music brief — paste directly into your tools.</p>
          {loading ? <Spin /> : <>
            {!visuals.length && !music && (
              <button className="pb-btn primary" onClick={genPrompts}><i className="ti ti-sparkles" aria-hidden="true" /> Generate visual + music prompts ↗</button>
            )}
            {visuals.length > 0 && <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ fontSize: 12, color: "#4b5563", marginBottom: 8 }}>Visual shots</div>
              {visuals.map((v, i) => (
                <div key={i} className="scrd">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <span className="badge">{v.model}</span><CopyBtn text={v.shot} id={`s${i}`} />
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 6 }}>{v.shot}</div>
                  {v.why && <div style={{ fontSize: 12, color: "#4b5563" }}><i className="ti ti-info-circle" style={{ fontSize: 11, marginRight: 4 }} aria-hidden="true" />{v.why}</div>}
                </div>
              ))}
            </div>}
            {music && <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: "#4b5563" }}>Music brief — paste into Suno or ElevenLabs</div>
                <CopyBtn text={music} id="music" />
              </div>
              <div className="pre">{music}</div>
            </div>}
            {(visuals.length || music) ? <button className="cpbtn" onClick={() => { setVisuals([]); setMusic(""); genPrompts(); }}><i className="ti ti-refresh" style={{ fontSize: 12 }} aria-hidden="true" /> Regenerate all</button> : null}
            {err && <div style={{ fontSize: 13, color: "#ef4444", marginTop: 8 }}>{err}</div>}
          </>}
          <NavRow canBack={true} onBack={() => setStep(3)} canNext={!!(visuals.length || music)} onNext={() => setStep(5)} nextLabel="See summary →" />
        </>}

        {/* ── DONE ── */}
        {step === 5 && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: ".4rem" }}>
            <h1 style={{ fontSize: 22, fontWeight: 500, margin: 0 }}>{brand?.name} — done</h1>
            <CopyBtn text={allContent} id="all" />
          </div>
          <p style={{ fontSize: 14, color: "#4b5563", margin: "0 0 1.5rem" }}>Full campaign brief. Use the sections below to repurpose or pitch.</p>

          {[
            { label: "Brief", content: `Who: ${answers.who}\nWrong belief: ${answers.wrongBelief}\nRight belief: ${answers.rightBelief}\nCTA: ${answers.action}\nTone: ${answers.tone}`, id: "db" },
            { label: "Hook", content: hook || "", id: "dh" },
            { label: `Script (${scriptLen})`, content: script, id: "ds" },
          ].map(({ label, content, id }) => (
            <div key={id} style={{ marginBottom: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: "#4b5563" }}>{label}</span>
                <CopyBtn text={content} id={id} />
              </div>
              <div className="pre">{content}</div>
            </div>
          ))}

          {visuals.length > 0 && <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ fontSize: 12, fontWeight: 500, color: "#4b5563", marginBottom: 8 }}>Visual shots</div>
            {visuals.map((v, i) => (
              <div key={i} className="scrd" style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span className="badge">{v.model}</span><CopyBtn text={v.shot} id={`dv${i}`} />
                </div>
                <div style={{ fontSize: 13, lineHeight: 1.6 }}>{v.shot}</div>
              </div>
            ))}
          </div>}

          {music && <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: "#4b5563" }}>Music brief</span>
              <CopyBtn text={music} id="dmus" />
            </div>
            <div className="pre">{music}</div>
          </div>}

          {/* Platform cuts */}
          <div className="exp-wrap">
            <div className="exp-head" onClick={() => setPlatOpen(!platOpen)}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="ti ti-devices" style={{ fontSize: 16, color: "#4b5563" }} aria-hidden="true" />
                <span style={{ fontSize: 14, fontWeight: 500 }}>Repurpose for other platforms</span>
              </div>
              <i className={`ti ti-chevron-${platOpen ? "up" : "down"}`} style={{ fontSize: 14, color: "#4b5563" }} aria-hidden="true" />
            </div>
            {platOpen && <div className="exp-body">
              <p style={{ fontSize: 13, color: "#4b5563", margin: "0 0 1rem" }}>Select platforms. AI rewrites the script tone and timing for each.</p>
              {PLATFORMS.map(p => (
                <div key={p.id} className={`pt-row${selPlats.includes(p.id) ? " on" : ""}`} onClick={() => setSelPlats(prev => prev.includes(p.id) ? prev.filter(x => x !== p.id) : [...prev, p.id])}>
                  <i className={`ti ${p.icon}`} style={{ fontSize: 16, color: "#4b5563" }} aria-hidden="true" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: selPlats.includes(p.id) ? 500 : 400 }}>{p.label}</div>
                    <div style={{ fontSize: 12, color: "#9ca3af" }}>{p.spec}</div>
                  </div>
                  <i className={`ti ${selPlats.includes(p.id) ? "ti-check" : "ti-square"}`} style={{ fontSize: 14, color: selPlats.includes(p.id) ? "#10b981" : "#9ca3af" }} aria-hidden="true" />
                </div>
              ))}
              {selPlats.length > 0 && !platLoading && (
                <button className="pb-btn primary" style={{ marginTop: "1rem" }} onClick={genPlatCuts}>
                  <i className="ti ti-sparkles" aria-hidden="true" /> Generate {selPlats.length} version{selPlats.length > 1 ? "s" : ""} ↗
                </button>
              )}
              {platLoading && <Spin msg="Rewriting for each platform..." />}
              {Object.entries(platScripts).map(([pid, sc]) => {
                const p = PLATFORMS.find(x => x.id === pid);
                return <div key={pid} style={{ marginTop: "1rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{p?.label}</span>
                    <CopyBtn text={sc} id={`pc${pid}`} />
                  </div>
                  <div className="pre">{sc}</div>
                </div>;
              })}
            </div>}
          </div>

          {/* Client outreach */}
          <div className="exp-wrap">
            <div className="exp-head" onClick={() => setOutOpen(!outOpen)}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <i className="ti ti-send" style={{ fontSize: 16, color: "#4b5563" }} aria-hidden="true" />
                <span style={{ fontSize: 14, fontWeight: 500 }}>Write a client pitch</span>
              </div>
              <i className={`ti ti-chevron-${outOpen ? "up" : "down"}`} style={{ fontSize: 14, color: "#4b5563" }} aria-hidden="true" />
            </div>
            {outOpen && <div className="exp-body">
              <p style={{ fontSize: 13, color: "#4b5563", margin: "0 0 1rem" }}>Generates a pitch using this project's brief. Tell it who you're targeting.</p>
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ fontSize: 12, color: "#4b5563", marginBottom: 6 }}>Who are you pitching to?</div>
                <input className="pbi" placeholder='e.g. "Local restaurants in Nottingham" or "Music artists on Instagram"' value={targetClient} onChange={e => setTargetClient(e.target.value)} />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <div style={{ fontSize: 12, color: "#4b5563", marginBottom: 6 }}>Format</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {[{ id: "dm", label: "DM" }, { id: "email", label: "Cold email" }, { id: "fiverr", label: "Fiverr listing" }].map(p => (
                    <button key={p.id} className={`chip${outFormat === p.id ? " on" : ""}`} onClick={() => setOutFormat(p.id)}>{p.label}</button>
                  ))}
                </div>
              </div>
              {outLoading ? <Spin msg="Writing pitch..." /> : (
                <button className="pb-btn primary" disabled={!targetClient.trim()} onClick={genOutreach}>
                  <i className="ti ti-sparkles" aria-hidden="true" /> Write pitch ↗
                </button>
              )}
              {outResult && <div style={{ marginTop: "1rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, color: "#4b5563" }}>Your pitch</span>
                  <CopyBtn text={outResult} id="pitch" />
                </div>
                <div className="pre">{outResult}</div>
                <button className="cpbtn" style={{ marginTop: 8 }} onClick={() => { setOutResult(""); setTimeout(genOutreach, 50); }}>
                  <i className="ti ti-refresh" style={{ fontSize: 12 }} aria-hidden="true" /> Regenerate
                </button>
              </div>}
            </div>}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "1rem", borderTop: "0.5px solid #e5e7eb" }}>
            <button className="pb-btn" onClick={reset}><i className="ti ti-refresh" aria-hidden="true" /> Start over</button>
            <button className="pb-btn primary" onClick={() => cp(allContent, "all")}>
              <i className={`ti ${copied === "all" ? "ti-check" : "ti-copy"}`} aria-hidden="true" />
              {copied === "all" ? "Copied" : "Copy everything"}
            </button>
          </div>
        </>}
      </div>
    </>
  );
}
