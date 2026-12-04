import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Clock, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useFirebase } from '@/context/FirebaseContext';
import {
  ESTATE_SHORTLIST_CATALOG,
  removeSavedCollectionItem,
  saveCollectionItem,
  subscribeMyEnquiries,
  subscribeSavedCollections,
  type PrivateEnquiryRecord,
  type SavedCollectionRecord,
} from '@/lib/firestoreEnquiries';

interface PrivateClientDossierProps {
  onSavedIdsChange?: (ids: string[]) => void;
}

function formatTimestamp(ts: unknown, isThai: boolean): string {
  if (!ts || typeof ts !== 'object' || !('toDate' in ts)) return '—';
  try {
    const date = (ts as { toDate: () => Date }).toDate();
    return date.toLocaleDateString(isThai ? 'th-TH' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

export default function PrivateClientDossier({ onSavedIdsChange }: PrivateClientDossierProps) {
  const { isThai, to } = useTranslation();
  const { user, authReady, isAdmin, signingIn, authError, signInWithGoogle, signOutUser } = useFirebase();

  const [savedItems, setSavedItems] = useState<SavedCollectionRecord[]>([]);
  const [enquiries, setEnquiries] = useState<PrivateEnquiryRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setSavedItems([]);
      setEnquiries([]);
      onSavedIdsChange?.([]);
      return undefined;
    }

    setSyncError(null);
    const unsubSaved = subscribeSavedCollections(
      user.uid,
      (items) => {
        setSavedItems(items);
        onSavedIdsChange?.(items.map((i) => i.itemId));
      },
      () => {
        setSyncError(
          isThai
            ? 'ไม่สามารถซิงก์รายการบันทึกได้ในขณะนี้'
            : 'Unable to sync your saved dossier right now.',
        );
      },
    );

    const unsubEnquiries = subscribeMyEnquiries(
      user.uid,
      (items) => setEnquiries(items),
      () => {
        setSyncError(
          isThai
            ? 'ไม่สามารถโหลดประวัติการนัดหมายได้ในขณะนี้'
            : 'Unable to load your submitted enquiries right now.',
        );
      },
    );

    return () => {
      unsubSaved();
      unsubEnquiries();
    };
  }, [authReady, user, isThai, onSavedIdsChange]);

  const savedSet = useMemo(() => new Set(savedItems.map((i) => i.itemId)), [savedItems]);

  const handleToggleItem = async (opt: (typeof ESTATE_SHORTLIST_CATALOG)[number]) => {
    if (!user || !user.emailVerified || busyId) return;
    setBusyId(opt.itemId);
    setSyncError(null);
    try {
      if (savedSet.has(opt.itemId)) {
        await removeSavedCollectionItem(user, opt.itemId);
      } else {
        await saveCollectionItem(user, {
          itemId: opt.itemId,
          title: isThai ? opt.titleTh : opt.titleEn,
          category: opt.category,
        });
      }
    } catch {
      setSyncError(
        isThai
          ? 'ไม่สามารถอัปเดตรายการที่บันทึกได้ กรุณาลองใหม่อีกครั้ง'
          : 'Could not update your shortlist. Please try again.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const statusLabel = (status: PrivateEnquiryRecord['status']) => {
    if (isThai) {
      if (status === 'scheduled') return 'ยืนยันนัดหมายแล้ว';
      if (status === 'completed') return 'เสร็จสิ้นการเข้าชม';
      if (status === 'archived') return 'จัดเก็บแล้ว';
      return 'ได้รับข้อมูลแล้ว';
    }
    if (status === 'scheduled') return 'Scheduled';
    if (status === 'completed') return 'Completed';
    if (status === 'archived') return 'Archived';
    return 'Submitted';
  };

  return (
    <section
      className="border-t border-[#D8D0C5] bg-[#F7F2EA] py-16 md:py-22"
      data-testid="private-client-dossier"
    >
      <div className="container-x">
        <div className="border border-[#D8D0C5] bg-[#FBF8F3] p-7 sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E6DDD0] pb-6 md:flex-row md:items-end">
            <div className="text-left">
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="block h-px w-5 bg-[#C4AD8A]" />
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? 'text-[12.5px] tracking-normal' : 'text-[10.5px] uppercase tracking-[0.22em]'
                  }`}
                >
                  {isThai ? 'แฟ้มข้อมูลส่วนตัว' : 'PRIVATE CLIENT DOSSIER'}
                </p>
              </div>
              <h2
                className={`mt-3 font-display font-light text-[#4A3B34] ${
                  isThai ? 'text-[26px] leading-[1.35] sm:text-[32px]' : 'text-[28px] leading-[1.12] sm:text-[36px]'
                }`}
              >
                {user
                  ? isThai
                    ? `ยินดีต้อนรับ, ${user.displayName || user.email}`
                    : `Welcome, ${user.displayName || user.email}`
                  : isThai
                    ? 'บันทึกแบบบ้านอ้างอิงและติดตามคำขอนัดหมาย'
                    : 'Save Architectural References & Track Enquiries'}
              </h2>
              <p className="mt-2.5 max-w-[54ch] font-editorial-sans text-[14.5px] leading-[1.7] text-[#625D58]">
                {user
                  ? isThai
                    ? 'รายการแบบบ้านที่คุณเลือกจะแนบไปกับคำขอนัดหมายด้านบนโดยอัตโนมัติ และประวัติการติดต่อของคุณจะถูกจัดเก็บอย่างปลอดภัย'
                    : 'Selected estate references below attach automatically to your enquiry above, and your correspondence is stored privately.'
                  : isThai
                    ? 'เข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึกแบบบ้านอ้างอิง Creston I–IV หรือแปลงที่ดิน และติดตามสถานะคำขอนัดหมายส่วนตัวของคุณ'
                    : 'Sign in with Google to bookmark Creston I–IV references or LAND Collection plots and track your private viewing enquiries.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin/enquiries"
                      className="inline-flex min-h-[44px] items-center gap-2 border border-[#C4AD8A] bg-[#EFE7DC] px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3B34] transition-colors hover:bg-[#4A3B34] hover:text-[#F7F2EA]"
                      data-testid="dossier-admin-desk-link"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isThai ? 'จัดการคำขอนัดหมาย' : 'Advisory Desk'}</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#4A3B34]/30 px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3B34] transition-colors hover:border-[#4A3B34] hover:bg-[#EFE7DC]"
                    data-testid="dossier-signout-btn"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isThai ? 'ออกจากระบบ' : 'Sign Out'}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={!authReady || signingIn}
                  onClick={signInWithGoogle}
                  className={`inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 bg-[#4A3B34] px-6 font-editorial-sans text-[#F7F2EA] transition-colors hover:bg-[#3B2F2A] disabled:opacity-60 ${
                    isThai ? 'text-[14px] tracking-normal' : 'text-[11.5px] font-medium uppercase tracking-[0.18em]'
                  }`}
                  data-testid="dossier-google-signin-btn"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {signingIn
                      ? isThai
                        ? 'กำลังเชื่อมต่อ…'
                        : 'Connecting…'
                      : isThai
                        ? 'เข้าสู่ระบบด้วย Google'
                        : 'Sign in with Google'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {(authError || syncError) && (
            <p
              role="alert"
              className="mt-5 border border-[#8C2F1B]/30 bg-[#8C2F1B]/5 px-4 py-3 font-editorial-sans text-[13.5px] text-[#8C2F1B]"
            >
              {authError || syncError}
            </p>
          )}

          {user && (
            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
              {/* Left: Shortlist Selector */}
              <div className="text-left lg:col-span-6">
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? 'text-[13px] tracking-normal' : 'text-[11px] uppercase tracking-[0.2em]'
                  }`}
                >
                  {isThai
                    ? `รายการอ้างอิงที่บันทึกไว้ (${savedItems.length}/5)`
                    : `SHORTLISTED REFERENCES (${savedItems.length}/5)`}
                </p>
                <div className="mt-4 divide-y divide-[#E6DDD0] border border-[#E6DDD0] bg-[#F7F2EA]">
                  {ESTATE_SHORTLIST_CATALOG.map((opt) => {
                    const isSaved = savedSet.has(opt.itemId);
                    const isBusy = busyId === opt.itemId;
                    return (
                      <div
                        key={opt.itemId}
                        className="flex items-center justify-between gap-4 px-4 py-3.5"
                      >
                        <div className="min-w-0">
                          <Link
                            to={to(opt.path)}
                            className="block truncate font-editorial-sans text-[14.5px] text-[#4A3B34] hover:underline"
                          >
                            {isThai ? opt.titleTh : opt.titleEn}
                          </Link>
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleToggleItem(opt)}
                          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 border px-3 py-1.5 font-editorial-sans text-[11px] transition-colors disabled:opacity-50 ${
                            isSaved
                              ? 'border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]'
                              : 'border-[#4A3B34]/30 bg-transparent text-[#4A3B34] hover:border-[#4A3B34]'
                          } ${isThai ? 'tracking-normal text-[12.5px]' : 'uppercase tracking-[0.14em]'}`}
                          data-testid={`shortlist-toggle-${opt.itemId}`}
                        >
                          {isSaved ? (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>{isThai ? 'บันทึกแล้ว' : 'Saved'}</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="h-3 w-3" aria-hidden="true" />
                              <span>{isThai ? 'บันทึก' : 'Save'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right: Personal Submitted Enquiries */}
              <div className="text-left lg:col-span-6">
                <p
                  className={`font-editorial-sans text-[#625D58] ${
                    isThai ? 'text-[13px] tracking-normal' : 'text-[11px] uppercase tracking-[0.2em]'
                  }`}
                >
                  {isThai
                    ? `ประวัติคำขอนัดหมายของคุณ (${enquiries.length})`
                    : `YOUR SUBMITTED ENQUIRIES (${enquiries.length})`}
                </p>

                {enquiries.length === 0 ? (
                  <div className="mt-4 border border-dashed border-[#D8D0C5] bg-[#F7F2EA]/70 p-6 font-editorial-sans text-[14px] text-[#625D58]">
                    {isThai
                      ? 'ยังไม่มีรายการนัดหมายที่บันทึกไว้ เมื่อคุณส่งแบบฟอร์มด้านบน รายการจะปรากฏที่นี่ทันที'
                      : 'No enquiries recorded under your account yet. Submissions made using the form above appear here immediately.'}
                  </div>
                ) : (
                  <ul className="mt-4 space-y-3" data-testid="my-enquiries-list">
                    {enquiries.map((item) => (
                      <li
                        key={item.referenceId}
                        className="border border-[#E6DDD0] bg-[#F7F2EA] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-editorial-sans text-[12px] font-medium tracking-[0.14em] text-[#4A3B34] tabular-nums">
                            {item.referenceId}
                          </span>
                          <span className="border border-[#C4AD8A] bg-[#EFE7DC] px-2.5 py-0.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34]">
                            {statusLabel(item.status)}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 font-editorial-sans text-[13.5px] leading-relaxed text-[#625D58]">
                          {item.message}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-4 font-editorial-sans text-[12px] text-[#625D58]/85">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            <span>{formatTimestamp(item.createdAt, isThai)}</span>
                          </span>
                          {item.preferredDate && (
                            <span>
                              {isThai ? 'วันที่ต้องการ: ' : 'Preferred date: '}
                              {item.preferredDate}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
