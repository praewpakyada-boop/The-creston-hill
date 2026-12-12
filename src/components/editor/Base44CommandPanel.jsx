import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Send, Sparkles, Wand2 } from "lucide-react";

const QUICK_CHIPS = [
  { label: "3D Render Studio", prompt: "open 3d render studio" },
  { label: "360° Interior", prompt: "open 360 interior panorama" },
  { label: "3D Masterplan", prompt: "open 3d masterplan" },
  { label: "Private Portal", prompt: "open portal" },
  { label: "Warm Grade", prompt: "apply warm tone" },
  { label: "Slow-Mo 0.5x", prompt: "slow down video 0.5x" },
  { label: "Switch EN / TH", prompt: "toggle language" },
  { label: "Fix Brand Rules", prompt: "fix brand rules" },
];

/**
 * Base44 Natural-Language Studio Copilot + Live Brand Compliance Guard.
 */
export default function Base44CommandPanel({
  activePage,
  activeSlot,
  previewLang,
  textOverrides,
  onExecuteCommand,
  onAutoFixBrand,
}) {
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState([
    {
      id: "init",
      text: "Studio ready — type a Thai or English command below (e.g. 'ช้าลง 0.5x', 'ปรับโทนอบอุ่น', 'ไปหน้า masterplan', 'สลับภาษา').",
      ok: true,
    },
  ]);

  const brandFindings = useMemo(() => {
    const issues = [];
    const thBucket = textOverrides?.th || {};
    const enBucket = textOverrides?.en || {};

    for (const [path, val] of Object.entries(thBucket)) {
      const text = String(val || "");
      if (text.includes("ดิ เครสตัน ฮิลล์") || /(?:^|\s)ดิ(?:\s|$)/.test(text)) {
        issues.push({ lang: "th", path, rule: 'ใช้ "เดอะ เครสตัน ฮิลล์" เท่านั้น (ห้ามใช้ "ดิ")' });
      }
      if (text.includes("นัดหมายล่วงหน้าเท่านั้น")) {
        issues.push({ lang: "th", path, rule: 'หลีกเลี่ยง "นัดหมายล่วงหน้าเท่านั้น"' });
      }
      if (/[฿$]|\b(?:THB|USD)\b/i.test(text)) {
        issues.push({ lang: "th", path, rule: "ห้ามแสดงราคาหรือสกุลเงินในข้อความ" });
      }
    }

    for (const [path, val] of Object.entries(enBucket)) {
      const text = String(val || "");
      if (/[฿$]|\b(?:THB|USD)\b/i.test(text)) {
        issues.push({ lang: "en", path, rule: "No pricing or currency strings permitted" });
      }
    }

    return issues;
  }, [textOverrides]);

  const runPrompt = (rawText) => {
    const clean = String(rawText || "").trim();
    if (!clean) return;
    const resultMsg = onExecuteCommand(clean);
    setHistory((prev) => [
      { id: `${Date.now()}`, text: `"${clean}" → ${resultMsg}`, ok: true },
      ...prev.slice(0, 11),
    ]);
    setPrompt("");
  };

  return (
    <div className="space-y-4 text-[#4A3B34]" data-testid="base44-command-panel">
      {/* Natural Language Command Input */}
      <section className="border border-[#D8D0C5] bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
            <Sparkles className="h-3.5 w-3.5 text-[#81736A]" />
            Base44 Studio Command
          </span>
          <span className="font-mono text-[10px] text-[#81736A]">{activePage?.id}</span>
        </div>

        <p className="mb-2.5 text-[11px] leading-relaxed text-[#625D58]">
          Control the selected layer (
          <strong className="text-[#4A3B34]">{activeSlot ? activeSlot.id : "none"}</strong>), language (
          <strong className="text-[#4A3B34]">{previewLang.toUpperCase()}</strong>), or page with natural commands in Thai or English.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runPrompt(prompt);
          }}
          className="flex gap-1.5"
        >
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="เช่น ปรับโทนอบอุ่น / ช้าลง 0.5x / เปิดกริด..."
            className="h-8 min-w-0 flex-1 border border-[#D8D0C5] bg-[#F7F2EA] px-2.5 text-[12px] outline-none focus:border-[#4A3B34]"
            data-testid="base44-prompt-input"
          />
          <button
            type="submit"
            className="inline-flex h-8 shrink-0 items-center gap-1 bg-[#4A3B34] px-3 font-editorial-sans text-[10.5px] uppercase tracking-[0.12em] text-[#F7F2EA] hover:bg-[#5D4B43]"
          >
            <Send className="h-3 w-3" />
            <span>Run</span>
          </button>
        </form>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => runPrompt(chip.prompt)}
              className="inline-flex items-center gap-1 border border-[#D8D0C5] bg-[#FBF8F3] px-2 py-1 text-[10px] font-medium text-[#4A3B34] hover:border-[#4A3B34] hover:bg-[#EFE7DC]"
            >
              <Wand2 className="h-2.5 w-2.5 text-[#81736A]" />
              {chip.label}
            </button>
          ))}
        </div>
      </section>

      {/* Action Feed */}
      <section className="border border-[#D8D0C5] bg-white p-3.5">
        <p className="mb-2 font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
          Command Feed
        </p>
        <ul className="max-h-[160px] space-y-1.5 overflow-y-auto text-[11px] text-[#625D58]">
          {history.map((item) => (
            <li key={item.id} className="border-b border-[#EFE7DC] pb-1.5 last:border-b-0 last:pb-0">
              {item.text}
            </li>
          ))}
        </ul>
      </section>

      {/* Live Brand Compliance Guard */}
      <section className="border border-[#D8D0C5] bg-white p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-editorial-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#4A3B34]">
            Brand Rules Guard
          </span>
          {brandFindings.length === 0 ? (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#2C5E3B]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              All Clear
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#8C2F1B]">
              <AlertTriangle className="h-3.5 w-3.5" />
              {brandFindings.length} Issue(s)
            </span>
          )}
        </div>

        {brandFindings.length === 0 ? (
          <p className="text-[11px] leading-relaxed text-[#625D58]">
            Zero banned brand strings (&quot;ดิ เครสตัน ฮิลล์&quot;), unconfirmed currency strings, or restricted appointment copy found in your draft overrides.
          </p>
        ) : (
          <div className="space-y-2">
            {brandFindings.map((f) => (
              <div
                key={`${f.lang}:${f.path}`}
                className="border border-[#E6B8AF] bg-[#FCECE8] p-2 text-[11px] text-[#7A2E22]"
              >
                <p className="font-mono text-[10px]">
                  {f.lang.toUpperCase()} · {f.path}
                </p>
                <p>{f.rule}</p>
              </div>
            ))}
            <button
              type="button"
              onClick={onAutoFixBrand}
              className="inline-flex w-full items-center justify-center gap-1.5 bg-[#4A3B34] px-3 py-1.5 text-[10.5px] uppercase tracking-[0.12em] text-[#F7F2EA] hover:bg-[#5D4B43]"
            >
              <Wand2 className="h-3 w-3" />
              Auto-Fix Thai Brand Name
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
