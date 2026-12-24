import { useMemo, useState } from "react";
import { CONTENT } from "@/content";
import { flattenContentStrings, readTextOverrides, writeTextOverrides } from "@/lib/siteOverrides";
import { isEditorialCandidate, validEditorialText } from "@/lib/ownerEditorialGuard";

const baseline = Object.fromEntries(
  ["en", "th"].map((lang) => [
    lang,
    Object.fromEntries(flattenContentStrings(CONTENT[lang]).map((row) => [row.path, row.value])),
  ]),
);
const editable = Object.keys(baseline.en).filter((key) => isEditorialCandidate(key) && key in baseline.th);
const usable = (row) => editable.includes(row.key) && validEditorialText(row.en) && validEditorialText(row.th);
const fieldClass = "w-full border border-[#D8D0C5] bg-white px-2 py-1.5 text-[12px] text-[#4A3B34]";
const buttonClass = "border border-[#4A3B34] bg-[#4A3B34] px-3 py-2 text-[11px] text-white disabled:opacity-40";

const AI_PRESETS = [
  { id: "refine", label: "Refine tone", brief: "Refine the editorial tone in both languages to quiet luxury architectural monograph style, preserving every verified fact." },
  { id: "clarity", label: "Improve clarity", brief: "Improve clarity and sentence rhythm in British English and natural refined Thai without altering facts." },
  { id: "shorten", label: "Shorten", brief: "Make the phrasing more concise and restrained while preserving all factual details and meaning." },
  { id: "expand", label: "Expand", brief: "Gently expand the architectural and landscape narrative while staying strictly within verified estate facts." },
  { id: "alternative", label: "Alternative wording", brief: "Offer an alternative understated editorial phrasing with independent EN and TH composition." },
  { id: "en-gb", label: "British English check", brief: "Verify British English spelling, punctuation and quiet editorial register; keep Thai idiomatic and independent." },
  { id: "thai", label: "Natural Thai check", brief: "Refine Thai phrasing to sound natural, composed and idiomatic using คุณ only where appropriate, avoiding translationese." },
  { id: "compliance", label: "Brand & land-only check", brief: "Verify strict compliance with THE CRESTON HILL private land-only business model (Creston I–IV are completed architectural references, enquiry-first, zero pricing or sales clichés)." },
];

export default function OwnerLivePanel({ adminAuthed, editorPin, activePage, textOverrides, showToast, onDraft }) {
  const [key, setKey] = useState("");
  const [instruction, setInstruction] = useState(AI_PRESETS[0].brief);
  const [proposal, setProposal] = useState(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [deck, setDeck] = useState([]);
  const [summary, setSummary] = useState(null);

  const preferred = useMemo(
    () => editable.filter((k) => activePage.contentKeys.some((root) => k === root || k.startsWith(root + "."))),
    [activePage],
  );
  const keys = preferred.length ? [...preferred, ...editable.filter((k) => !preferred.includes(k))] : editable;
  const selected = keys.includes(key) ? key : keys[0];
  const current = (k) => ({ en: textOverrides.en?.[k] ?? baseline.en[k], th: textOverrides.th?.[k] ?? baseline.th[k] });

  const applyRows = (rows) => {
    if (!adminAuthed || !rows.length) return;
    const next = readTextOverrides();
    const buckets = { en: { ...next.en }, th: { ...next.th } };
    for (const row of rows) {
      if (!usable(row)) continue;
      for (const lang of ["en", "th"]) {
        if (row[lang] === baseline[lang][row.key]) delete buckets[lang][row.key];
        else buckets[lang][row.key] = row[lang];
      }
    }
    writeTextOverrides(buckets);
    onDraft();
    showToast("Applied to private working draft. Preview updates immediately; no production publication.");
  };

  const generate = async () => {
    if (!adminAuthed || !selected || !instruction.trim()) return;
    setWorking(true);
    setError("");
    setProposal(null);
    const before = current(selected);
    try {
      const response = await fetch("/api/editor?action=ai-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-editor-pin-encoded": encodeURIComponent(editorPin) },
        body: JSON.stringify({ key: selected, ...before, instruction }),
      });
      const result = await response.json();
      if (!response.ok || !usable(result) || result.key !== selected) {
        throw new Error(result.error || "No valid proposal returned.");
      }
      setProposal({ ...result, before });
    } catch (e) {
      setError(e?.message || "AI request failed. Manual editing remains available.");
    } finally {
      setWorking(false);
    }
  };

  const importDeck = async (file) => {
    setSummary(null);
    setDeck([]);
    setError("");
    if (!file || !adminAuthed) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Copy deck exceeds 5 MB.");
      return;
    }
    try {
      // Inert template, never append uploaded markup to the live document.
      const template = document.createElement("template");
      template.innerHTML = await file.text();
      const rows = [...template.content.querySelectorAll("tbody tr[data-status]")];
      const proposed = new Map();
      let held = 0;
      for (const tr of rows) {
        const values = tr.querySelectorAll("td .value");
        const row = {
          key: tr.querySelector(".key")?.textContent?.trim(),
          en: values[0]?.textContent,
          th: values[1]?.textContent,
        };
        if (tr.dataset.status !== "Final choice" || !usable(row)) {
          held++;
          continue;
        }
        if (proposed.has(row.key)) throw new Error("Duplicate key in deck: " + row.key);
        const before = current(row.key);
        if (before.en !== row.en || before.th !== row.th) proposed.set(row.key, row);
      }
      if (!rows.length) throw new Error("Select the Bilingual Final Copy Deck HTML file.");
      setDeck([...proposed.values()]);
      setSummary({ total: rows.length, held, eligible: proposed.size });
    } catch (e) {
      setError(e?.message || "Copy deck could not be read.");
    }
  };

  const stale = proposal && (current(proposal.key).en !== proposal.before.en || current(proposal.key).th !== proposal.before.th);

  return (
    <section className="space-y-3 border border-[#C4AD8A] bg-[#F7F2EA] p-3" data-testid="owner-live-studio">
      <h3 className="font-display text-xl text-[#4A3B34]">Owner AI Editorial Assistant</h3>
      <p className="text-[11px] text-[#625D58]">
        Private draft only · AI proposals require explicit owner approval · locked CI and legal keys are protected.
      </p>
      {!adminAuthed && (
        <p role="status" className="text-[12px]">
          Unlock with your Administrator PIN to use the AI assistant and copy register.
        </p>
      )}
      <label className="block text-[11px]">
        Bilingual editorial field
        <select
          className={fieldClass}
          value={selected || ""}
          onChange={(e) => {
            setKey(e.target.value);
            setProposal(null);
          }}
          disabled={!adminAuthed || working}
        >
          {keys.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>

      {selected && (
        <div className="space-y-1 border-l-2 border-[#C4AD8A] pl-2 text-[11px]">
          <p>
            <strong>Current EN:</strong> {current(selected).en}
          </p>
          <p>
            <strong>Current TH:</strong> {current(selected).th}
          </p>
        </div>
      )}

      {/* One-Click Editorial Action Presets */}
      <div>
        <p className="mb-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#625D58]">
          Editorial Modes
        </p>
        <div className="flex flex-wrap gap-1.5">
          {AI_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              disabled={!adminAuthed || working}
              onClick={() => setInstruction(preset.brief)}
              className={`border px-2 py-1 text-[10.5px] transition-colors ${
                instruction === preset.brief
                  ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]"
                  : "border-[#D8D0C5] bg-white text-[#4A3B34] hover:border-[#4A3B34]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        className={fieldClass}
        rows={3}
        maxLength={1000}
        value={instruction}
        onChange={(e) => setInstruction(e.target.value)}
        aria-label="AI editorial brief"
        disabled={!adminAuthed}
      />
      <button
        type="button"
        className={buttonClass}
        disabled={!adminAuthed || working || !selected}
        onClick={generate}
        data-testid="owner-ai-generate"
      >
        {working ? "Generating proposal…" : "Generate EN / TH proposal"}
      </button>

      {error && (
        <p role="alert" className="text-[12px] text-[#8C2F1B]">
          {error}
        </p>
      )}

      {proposal && (
        <div className="space-y-2.5 border border-[#4A3B34] bg-white p-2.5" data-testid="owner-ai-proposal">
          <p className="text-[11px] font-medium text-[#4A3B34]">
            Compare Original vs Proposed ({proposal.key}) — Not applied yet
          </p>
          {["en", "th"].map((lang) => (
            <div key={lang} className="space-y-1 border-t border-[#D8D0C5] pt-2">
              <p className="text-[10.5px] text-[#625D58]">
                <strong>Original {lang.toUpperCase()}:</strong> {proposal.before[lang]}
              </p>
              <label className="block text-[10.5px] font-medium text-[#4A3B34]">
                Proposed {lang.toUpperCase()}
                <textarea
                  className={fieldClass}
                  value={proposal[lang]}
                  rows={3}
                  maxLength={6000}
                  onChange={(e) => setProposal((p) => ({ ...p, [lang]: e.target.value }))}
                />
              </label>
            </div>
          ))}
          {stale && (
            <p role="alert" className="text-xs text-[#8C2F1B]">
              Draft changed since generation. Generate a fresh proposal.
            </p>
          )}
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              className={buttonClass}
              disabled={!adminAuthed || stale || !usable(proposal)}
              onClick={() => {
                applyRows([proposal]);
                setProposal(null);
              }}
            >
              Accept &amp; Apply to Draft
            </button>
            <button
              type="button"
              className="border border-[#D8D0C5] bg-[#F7F2EA] px-3 py-2 text-[11px] text-[#4A3B34]"
              onClick={() => setProposal(null)}
            >
              Discard
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2 border-t border-[#D8D0C5] pt-3">
        <label className="block text-[12px] font-medium">
          Import bilingual owner-review HTML
          <input
            className="block w-full text-[11px]"
            type="file"
            accept=".html,text/html"
            disabled={!adminAuthed}
            onChange={(e) => {
              importDeck(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {summary && (
          <>
            <p role="status" className="text-[11px]">
              {summary.total} rows · {summary.held} held/ineligible · {summary.eligible} changed eligible candidates.
            </p>
            <div className="max-h-60 space-y-1 overflow-auto">
              {deck.map((row) => (
                <details className="border border-[#D8D0C5] p-1" key={row.key}>
                  <summary className="text-[11px]">{row.key}</summary>
                  <p className="text-[11px]">Current EN: {current(row.key).en}</p>
                  <p className="text-[11px]">Proposed EN: {row.en}</p>
                  <p className="text-[11px]">Current TH: {current(row.key).th}</p>
                  <p className="text-[11px]">Proposed TH: {row.th}</p>
                  <button
                    type="button"
                    className={buttonClass}
                    disabled={!adminAuthed}
                    onClick={() => {
                      applyRows([row]);
                      setDeck((d) => d.filter((r) => r.key !== row.key));
                    }}
                  >
                    Apply this row
                  </button>
                </details>
              ))}
            </div>
            <button
              type="button"
              className={buttonClass}
              disabled={!adminAuthed || !deck.length}
              onClick={() => {
                if (window.confirm("Apply " + deck.length + " eligible proposals to private Draft only?")) {
                  applyRows(deck);
                  setDeck([]);
                }
              }}
            >
              Apply all eligible to draft ({deck.length})
            </button>
          </>
        )}
      </div>
    </section>
  );
}
