import { useEffect, useState } from "react";
import { Bookmark, Check, LogIn, X } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { useFirebase } from "@/context/FirebaseContext";
import {
  removeSavedCollectionItem,
  saveCollectionItem,
  subscribeSavedCollections,
} from "@/lib/firestoreEnquiries";

interface SaveToDossierButtonProps {
  itemId: string;
  titleEn: string;
  titleTh: string;
  category: "residence" | "land";
  className?: string;
}

export default function SaveToDossierButton({
  itemId,
  titleEn,
  titleTh,
  category,
  className = "",
}: SaveToDossierButtonProps) {
  const { isThai } = useTranslation();
  const { user, authReady, signingIn, authError, signInWithGoogle } = useFirebase();

  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setSaved(false);
      return undefined;
    }
    return subscribeSavedCollections(
      user.uid,
      (items) => {
        setSaved(items.some((i) => i.itemId === itemId));
      },
      () => {},
    );
  }, [authReady, user, itemId]);

  const handleToggle = async () => {
    if (busy) return;
    if (!user || !user.emailVerified) {
      setError(null);
      setSheetOpen(true);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (saved) {
        await removeSavedCollectionItem(user, itemId);
      } else {
        await saveCollectionItem(user, {
          itemId,
          title: isThai ? titleTh : titleEn,
          category,
        });
      }
    } catch {
      setError(
        isThai
          ? "ไม่สามารถบันทึกรายการในขณะนี้ กรุณาลองใหม่อีกครั้ง"
          : "Could not update your private dossier right now.",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSheetSignIn = async () => {
    await signInWithGoogle();
    setSheetOpen(false);
  };

  return (
    <>
      <div className={`inline-flex flex-col items-start gap-2 ${className}`}>
        <button
          type="button"
          disabled={busy}
          onClick={handleToggle}
          data-testid={`save-to-dossier-${itemId}`}
          className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 border px-5 py-2.5 font-editorial-sans transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34] disabled:opacity-55 ${
            saved
              ? "border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA] hover:bg-[#5D4B43]"
              : "border-[#D8D0C5] bg-transparent text-[#4A3B34] hover:border-[#4A3B34] hover:bg-[#EFE7DC]"
          } ${isThai ? "text-[13.5px] tracking-normal" : "text-[11px] font-medium uppercase tracking-[0.18em]"}`}
        >
          {saved ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isThai ? "บันทึกในแฟ้มแล้ว" : "SAVED IN DOSSIER"}</span>
            </>
          ) : (
            <>
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isThai ? "บันทึกในแฟ้มส่วนตัว" : "SAVE TO DOSSIER"}</span>
            </>
          )}
        </button>
        {error && (
          <p role="alert" className="font-editorial-sans text-[12px] text-[#8C2F1B]">
            {error}
          </p>
        )}
      </div>

      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isThai ? "เข้าสู่ระบบแฟ้มส่วนตัว" : "Sign in to Private Client Dossier"}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#4A3B34]/65 p-5"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="relative w-full max-w-md border border-[#D8D0C5] bg-[#F7F2EA] p-8 text-left text-[#4A3B34]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label={isThai ? "ปิดหน้าต่าง" : "Close"}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C5] text-[#4A3B34] transition-colors hover:bg-[#EFE7DC] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="block h-px w-6 bg-[#C4AD8A]" />
              <p
                className={`font-editorial-sans text-[#625D58] ${
                  isThai ? "text-[12.5px] tracking-normal" : "text-[10.5px] uppercase tracking-[0.22em]"
                }`}
              >
                {isThai ? "แฟ้มส่วนตัว" : "PRIVATE CLIENT DOSSIER"}
              </p>
            </div>

            <h3 className="mt-4 font-display text-[26px] font-light leading-[1.2] text-[#4A3B34]">
              {isThai ? "เข้าสู่ระบบเพื่อบันทึกแบบอ้างอิง" : "Sign in to Save References"}
            </h3>
            <p className="mt-3 font-editorial-sans text-[14.5px] leading-[1.7] text-[#625D58]">
              {isThai
                ? "เชื่อมต่อด้วยบัญชี Google เพื่อบันทึกแปลงที่ดินหรือแบบบ้านอ้างอิงลงในแฟ้มส่วนตัว และแนบกับคำขอนัดหมายโดยอัตโนมัติ"
                : "Sign in with a verified Google account to shortlist estate plots and architectural references in your private dossier."}
            </p>

            {authError && (
              <p role="alert" className="mt-4 border border-[#8C2F1B]/30 bg-[#EFE7DC] px-3.5 py-2.5 text-[13px] text-[#8C2F1B]">
                {authError}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!authReady || signingIn}
                onClick={handleSheetSignIn}
                className={`inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 bg-[#4A3B34] px-6 font-editorial-sans text-[#F7F2EA] transition-colors hover:bg-[#5D4B43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A3B34] disabled:opacity-60 ${
                  isThai ? "text-[14px] tracking-normal" : "text-[11px] font-medium uppercase tracking-[0.18em]"
                }`}
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {signingIn
                    ? isThai
                      ? "กำลังเชื่อมต่อ…"
                      : "Connecting…"
                    : isThai
                      ? "เข้าสู่ระบบด้วย Google"
                      : "SIGN IN WITH GOOGLE"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="inline-flex min-h-[46px] cursor-pointer items-center border border-[#D8D0C5] px-5 font-editorial-sans text-[11px] uppercase tracking-[0.16em] text-[#625D58] transition-colors hover:border-[#4A3B34] hover:text-[#4A3B34]"
              >
                {isThai ? "ยกเลิก" : "CANCEL"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
