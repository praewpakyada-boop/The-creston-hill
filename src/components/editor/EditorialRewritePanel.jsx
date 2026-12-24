import { useState } from "react";
import { Sparkles } from "lucide-react";
import { isEditorialRewriteKey } from "@/lib/editorialRewritePolicy";
import { readTextOverrides, setTextOverride } from "@/lib/siteOverrides";

export default function EditorialRewritePanel({ row, pin, enabled }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("th");
  const [instruction, setInstruction] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!isEditorialRewriteKey(row.path)) return null;

  const propose = async () => {
    const source = lang === "th" ? row.currentTh : row.currentEn;
    setBusy(true); setError(""); setResult(null);
    try {
      const response = await fetch("/api/editor?action=ai-rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-editor-pin-encoded": encodeURIComponent(pin) },
        body: JSON.stringify({ key: row.path, lang, source, instruction }),
      });
      const data = await response.json();
      if (!response.ok || typeof data.suggestion !== "string") throw new Error(data.error || "AI unavailable");
      setResult({ lang, source, suggestion: data.suggestion });
    } catch (err) {
      setError(err?.message || "AI unavailable. Manual editing remains available.");
    } finally { setBusy(false); }
  };

  const apply = () => {
    if (!enabled || !result) return;
    const base = result.lang === "th" ? row.defaultTh : row.defaultEn;
    const latest = readTextOverrides()[result.lang]?.[row.path] ?? base;
    if (latest !== result.source) {
      setError("This field changed while AI was working. Generate a new suggestion."); setResult(null); return;
    }
    setTextOverride(result.lang, row.path, result.suggestion, base);
    setResult(null); setOpen(false); setError("");
  };

  const fieldClass = "w-full border border-[#D8D0C5] bg-white p-2 text-[12px] text-[#4A3B34]";
  const buttonClass = "border border-[#4A3B34] px-2 py-1 text-[11px] text-[#4A3B34] disabled:opacity-50";
  return (
    <div className="mt-3 border-t border-[#D8D0C5] pt-2">
      <button type="button" onClick={() => setOpen(v => !v)} className="flex items-center gap-1 text-[11px] text-[#4A3B34]" aria-expanded={open}>
        <Sparkles className="h-3.5 w-3.5" /> AI rewrite · เรียบเรียงด้วย AI
      </button>
      {open && <div className="mt-2 space-y-2">
        {!enabled && <p className="text-[11px] text-[#625D58]">Unlock the owner PIN to use AI in Preview.</p>}
        <label className="block text-[11px]">Language
          <select className={fieldClass} value={lang} disabled={busy} onChange={e => { setLang(e.target.value); setResult(null); setError(""); }}>
            <option value="th">ไทย</option><option value="en">English</option>
          </select>
        </label>
        <label className="block text-[11px]">Editorial direction (optional)
          <textarea className={fieldClass} rows={2} maxLength={600} value={instruction} onChange={e => setInstruction(e.target.value)} placeholder="ภาษาไทยสุขุม เป็นธรรมชาติ ไม่ขายฝัน" />
        </label>
        <button type="button" className={buttonClass} disabled={!enabled || busy} onClick={propose}>{busy ? "Generating…" : "Suggest copy"}</button>
        {error && <p role="alert" className="text-[11px] text-[#7A2E22]">{error}</p>}
        {result && <div className="space-y-2" aria-live="polite">
          <p className="text-[11px]">AI suggestion — verify facts before applying</p>
          <textarea aria-label="AI suggestion" className={fieldClass} rows={5} readOnly value={result.suggestion} />
          <button type="button" className={buttonClass} disabled={!enabled} onClick={apply}>Apply to draft</button>
          <button type="button" className={buttonClass} onClick={() => setResult(null)}>Discard</button>
        </div>}
      </div>}
    </div>
  );
}
