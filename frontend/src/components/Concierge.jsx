import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Send, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { LogoMark } from "@/components/Logo";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function getSessionId(user) {
  if (user && user.user_id) return user.user_id;
  let sid = localStorage.getItem("tch_concierge_session");
  if (!sid) {
    sid = `guest_${crypto.randomUUID()}`;
    localStorage.setItem("tch_concierge_session", sid);
  }
  return sid;
}

const MODEL_LABELS = { chatgpt: "ChatGPT", claude: "Claude", gemini: "Gemini" };

export default function Concierge() {
  const { t, lang } = useLanguage();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [model, setModel] = useState("chatgpt");
  const [loaded, setLoaded] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("tch:open-concierge", handler);
    return () => window.removeEventListener("tch:open-concierge", handler);
  }, []);

  useEffect(() => {
    if (!open || loaded) return;
    const sid = getSessionId(user);
    fetch(`${API}/concierge/history?session_id=${encodeURIComponent(sid)}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : []))
      .then((docs) => {
        if (docs.length) {
          setMessages(docs.map((d) => ({ role: d.role, content: d.content })));
        } else {
          setMessages([{ role: "assistant", content: t.concierge.greeting }]);
        }
        setLoaded(true);
      })
      .catch(() => {
        setMessages([{ role: "assistant", content: t.concierge.greeting }]);
        setLoaded(true);
      });
  }, [open, loaded, user, t]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || streaming) return;
    setInput("");
    setStreaming(true);
    setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: "" }]);
    try {
      const res = await fetch(`${API}/concierge/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ session_id: getSessionId(user), message: text, model, lang }),
      });
      if (!res.ok || !res.body) throw new Error("stream failed");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        const snapshot = acc;
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", content: snapshot };
          return copy;
        });
      }
    } catch (e) {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: t.concierge.error };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-ink p-3.5 text-cream shadow-lift transition-[background-color,transform] duration-300 hover:-translate-y-1 hover:bg-sage md:bottom-8 md:right-8"
        aria-label={t.concierge.open}
        data-testid="concierge-open-button"
        style={{ display: open ? "none" : "flex" }}
      >
        <Sparkles className="h-5 w-5" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-x-3 bottom-16 z-[70] flex h-[70vh] max-h-[560px] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-cream shadow-lift md:inset-x-auto md:bottom-6 md:right-6 md:w-[400px]"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.97 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            data-testid="concierge-panel"
          >
            <div className="flex items-center justify-between border-b border-ink/8 bg-white px-5 py-4">
              <div className="flex items-center gap-3">
                <LogoMark className="h-7 w-auto text-ink" />
                <div>
                  <p className="font-display text-lg font-medium leading-none">{t.concierge.title}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-stone">{t.concierge.subtitle}</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-full p-2 text-mist transition-colors hover:bg-parch hover:text-ink"
                aria-label="Close concierge"
                data-testid="concierge-close-button"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex items-center gap-2 border-b border-ink/6 bg-white px-5 py-2.5" data-testid="concierge-model-selector">
              {Object.keys(MODEL_LABELS).map((k) => (
                <button
                  key={k}
                  onClick={() => setModel(k)}
                  className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold tracking-wide transition-colors duration-300 ${
                    model === k ? "bg-ink text-cream" : "bg-parch text-mist hover:text-ink"
                  }`}
                  data-testid={`concierge-model-${k}`}
                >
                  {MODEL_LABELS[k]}
                </button>
              ))}
            </div>
            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" data-testid="concierge-messages">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === "user" ? "bg-ink text-cream" : "border border-ink/8 bg-white text-ink"
                    }`}
                  >
                    {m.content || (streaming && i === messages.length - 1 ? "…" : "")}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-ink/8 bg-white p-3.5">
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && send()}
                  placeholder={t.concierge.placeholder}
                  className="flex-1 rounded-full border border-ink/12 bg-cream px-4 py-2.5 text-sm outline-none transition-[border-color] duration-300 placeholder:text-stone focus:border-gold"
                  data-testid="concierge-input"
                />
                <button
                  onClick={send}
                  disabled={streaming || !input.trim()}
                  className="rounded-full bg-ink p-2.5 text-cream transition-colors duration-300 hover:bg-sage disabled:opacity-40"
                  aria-label="Send"
                  data-testid="concierge-send-button"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
