import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, Clock, Edit3, LogIn, LogOut, ShieldCheck, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useFirebase } from '@/context/FirebaseContext';
import {
  ESTATE_SHORTLIST_CATALOG,
  amendMyEnquiry,
  removeSavedCollectionItem,
  saveCollectionItem,
  subscribeAllEnquiries,
  subscribeMyEnquiries,
  subscribeSavedCollections,
  updateEnquiryAdminStatus,
  type EnquiryStatus,
  type PrivateEnquiryRecord,
  type SavedCollectionRecord,
} from '@/lib/firestoreEnquiries';

interface PrivateClientDossierProps {
  onSavedIdsChange?: (ids: string[]) => void;
}

const ADMIN_STATUS_OPTIONS: EnquiryStatus[] = ['submitted', 'scheduled', 'completed', 'archived'];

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

  const [activeTab, setActiveTab] = useState<'dossier' | 'advisory'>('dossier');
  const [savedItems, setSavedItems] = useState<SavedCollectionRecord[]>([]);
  const [enquiries, setEnquiries] = useState<PrivateEnquiryRecord[]>([]);
  const [allEnquiries, setAllEnquiries] = useState<PrivateEnquiryRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Client inline amendment state (only when status === 'submitted')
  const [editingRefId, setEditingRefId] = useState<string | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [editMarketing, setEditMarketing] = useState(false);

  // Admin inline advisory console edits
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [adminStatuses, setAdminStatuses] = useState<Record<string, EnquiryStatus>>({});
  const [adminSavingId, setAdminSavingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      setSavedItems([]);
      setEnquiries([]);
      setAllEnquiries([]);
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

    let unsubAll: (() => void) | undefined;
    if (isAdmin && activeTab === 'advisory') {
      unsubAll = subscribeAllEnquiries(
        (items) => {
          setAllEnquiries(items);
          setAdminNotes((prev) => {
            const next = { ...prev };
            for (const item of items) {
              if (next[item.referenceId] === undefined) next[item.referenceId] = item.advisoryNote || '';
            }
            return next;
          });
          setAdminStatuses((prev) => {
            const next = { ...prev };
            for (const item of items) {
              if (next[item.referenceId] === undefined) next[item.referenceId] = item.status;
            }
            return next;
          });
        },
        () => {
          setSyncError(
            isThai
              ? 'ไม่สามารถโหลดรายการทั้งหมดของคอนโซลที่ปรึกษาได้'
              : 'Unable to load the Advisory Console right now.',
          );
        },
      );
    }

    return () => {
      unsubSaved();
      unsubEnquiries();
      unsubAll?.();
    };
  }, [authReady, user, isAdmin, activeTab, isThai, onSavedIdsChange]);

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

  const startAmend = (item: PrivateEnquiryRecord) => {
    setEditingRefId(item.referenceId);
    setEditPhone(item.phone || '');
    setEditDate(item.preferredDate || '');
    setEditMessage(item.message || '');
    setEditMarketing(Boolean(item.marketingConsent));
    setSyncError(null);
  };

  const handleAmendSave = async (referenceId: string) => {
    if (!user || !user.emailVerified) return;
    setBusyId(referenceId);
    setSyncError(null);
    try {
      await amendMyEnquiry(user, referenceId, {
        phone: editPhone,
        preferredDate: editDate,
        message: editMessage,
        marketingConsent: editMarketing,
      });
      setEditingRefId(null);
    } catch {
      setSyncError(
        isThai
          ? 'ไม่สามารถบันทึกการแก้ไขคำขอนัดหมายได้'
          : 'Could not save your enquiry amendment. Only submitted enquiries may be amended.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAdminSave = async (referenceId: string) => {
    const status = adminStatuses[referenceId] || 'submitted';
    const note = adminNotes[referenceId] || '';
    setAdminSavingId(referenceId);
    setSyncError(null);
    try {
      await updateEnquiryAdminStatus(referenceId, status, note);
    } catch {
      setSyncError(
        isThai
          ? 'ไม่สามารถอัปเดตสถานะในคอนโซลที่ปรึกษาได้'
          : 'Failed to update enquiry status in Advisory Console.',
      );
    } finally {
      setAdminSavingId(null);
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
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#D8D0C5] pb-6 md:flex-row md:items-end">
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
                    <>
                      <button
                        type="button"
                        onClick={() => setActiveTab(activeTab === 'advisory' ? 'dossier' : 'advisory')}
                        className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 border px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34] ${
                          activeTab === 'advisory'
                            ? 'border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]'
                            : 'border-[#C4AD8A] bg-[#EFE7DC] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA]'
                        }`}
                        data-testid="dossier-advisory-console-tab"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isThai ? 'คอนโซลที่ปรึกษา' : 'ADVISORY CONSOLE'}</span>
                      </button>
                      <Link
                        to="/admin/enquiries"
                        className="inline-flex min-h-[44px] items-center gap-2 border border-[#D8D0C5] px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3B34] transition-colors hover:border-[#4A3B34] hover:bg-[#EFE7DC]"
                        data-testid="dossier-admin-desk-link"
                      >
                        <span>{isThai ? 'หน้าจัดการเต็ม' : 'Full Desk'}</span>
                      </Link>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={signOutUser}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 border border-[#4A3B34]/30 px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#4A3B34] transition-colors hover:border-[#4A3B34] hover:bg-[#EFE7DC]"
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
                  className={`inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 bg-[#4A3B34] px-6 font-editorial-sans text-[#F7F2EA] transition-colors hover:bg-[#5D4B43] disabled:opacity-60 ${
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
              className="mt-5 border border-[#8C2F1B]/30 bg-[#EFE7DC] px-4 py-3 font-editorial-sans text-[13.5px] text-[#8C2F1B]"
            >
              {authError || syncError}
            </p>
          )}

          {user && activeTab === 'advisory' && isAdmin ? (
            <div className="mt-8 text-left" data-testid="advisory-console-panel">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-editorial-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#625D58]">
                  {isThai
                    ? `คอนโซลที่ปรึกษา — คำขอนัดหมายทั้งหมด (${allEnquiries.length})`
                    : `ADVISORY CONSOLE — ALL ENQUIRIES (${allEnquiries.length})`}
                </p>
              </div>
              {allEnquiries.length === 0 ? (
                <div className="mt-4 border border-[#D8D0C5] bg-[#F7F2EA] p-6 font-editorial-sans text-[14px] text-[#625D58]">
                  {isThai ? 'ยังไม่มีคำขอนัดหมายในระบบ' : 'No private enquiries recorded yet.'}
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {allEnquiries.map((item) => (
                    <div
                      key={item.referenceId}
                      className="border border-[#D8D0C5] bg-[#F7F2EA] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8D0C5]/70 pb-3">
                        <div>
                          <span className="font-editorial-sans text-[12px] font-medium tracking-[0.14em] text-[#4A3B34] tabular-nums">
                            {item.referenceId}
                          </span>
                          <span className="ml-3 font-editorial-sans text-[13.5px] text-[#4A3B34]">
                            {item.fullName} · {item.email}
                          </span>
                        </div>
                        <span className="font-editorial-sans text-[12px] text-[#625D58]">
                          {formatTimestamp(item.createdAt, isThai)}
                        </span>
                      </div>
                      <p className="mt-3 font-editorial-sans text-[13.5px] leading-relaxed text-[#625D58]">
                        {item.message}
                      </p>
                      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
                        <div className="md:col-span-3">
                          <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                            {isThai ? 'สถานะ' : 'Status'}
                          </label>
                          <select
                            value={adminStatuses[item.referenceId] || item.status}
                            onChange={(e) =>
                              setAdminStatuses((prev) => ({
                                ...prev,
                                [item.referenceId]: e.target.value as EnquiryStatus,
                              }))
                            }
                            className="mt-1.5 w-full border border-[#81736A] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[13px] text-[#4A3B34] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
                          >
                            {ADMIN_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {statusLabel(st)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-6">
                          <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                            {isThai ? 'บันทึกที่ปรึกษา' : 'Advisory Note'}
                          </label>
                          <input
                            type="text"
                            value={adminNotes[item.referenceId] ?? item.advisoryNote ?? ''}
                            onChange={(e) =>
                              setAdminNotes((prev) => ({
                                ...prev,
                                [item.referenceId]: e.target.value,
                              }))
                            }
                            placeholder={isThai ? 'ระบุหมายเหตุการนัดหมาย…' : 'Private advisory note…'}
                            className="mt-1.5 w-full border border-[#81736A] bg-[#F7F2EA] px-3 py-2 font-editorial-sans text-[13px] text-[#4A3B34] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
                          />
                        </div>
                        <div className="flex items-end md:col-span-3">
                          <button
                            type="button"
                            disabled={adminSavingId === item.referenceId}
                            onClick={() => handleAdminSave(item.referenceId)}
                            className="min-h-[38px] w-full cursor-pointer bg-[#4A3B34] px-4 py-2 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43] disabled:opacity-50"
                          >
                            {adminSavingId === item.referenceId
                              ? isThai
                                ? 'กำลังบันทึก…'
                                : 'SAVING…'
                              : isThai
                                ? 'อัปเดต'
                                : 'UPDATE'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : user ? (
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
                <div className="mt-4 divide-y divide-[#D8D0C5] border border-[#D8D0C5] bg-[#F7F2EA]">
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
                              : 'border-[#D8D0C5] bg-transparent text-[#4A3B34] hover:border-[#4A3B34]'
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

              {/* Right: Personal Submitted Enquiries with inline Amend */}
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
                    {enquiries.map((item) => {
                      const isEditing = editingRefId === item.referenceId;
                      return (
                        <li
                          key={item.referenceId}
                          className="border border-[#D8D0C5] bg-[#F7F2EA] p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-editorial-sans text-[12px] font-medium tracking-[0.14em] text-[#4A3B34] tabular-nums">
                              {item.referenceId}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="border border-[#C4AD8A] bg-[#EFE7DC] px-2.5 py-0.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34]">
                                {statusLabel(item.status)}
                              </span>
                              {item.status === 'submitted' && !isEditing && (
                                <button
                                  type="button"
                                  onClick={() => startAmend(item)}
                                  className="inline-flex cursor-pointer items-center gap-1 border border-[#D8D0C5] px-2.5 py-0.5 font-editorial-sans text-[10.5px] uppercase tracking-[0.14em] text-[#4A3B34] transition-colors hover:border-[#4A3B34] hover:bg-[#EFE7DC]"
                                  data-testid={`amend-enquiry-${item.referenceId}`}
                                >
                                  <Edit3 className="h-3 w-3" aria-hidden="true" />
                                  <span>{isThai ? 'แก้ไข' : 'Amend'}</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="mt-4 space-y-3 border-t border-[#D8D0C5] pt-4">
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                  <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                                    {isThai ? 'โทรศัพท์' : 'Telephone'}
                                  </label>
                                  <input
                                    type="tel"
                                    value={editPhone}
                                    onChange={(e) => setEditPhone(e.target.value)}
                                    className="mt-1 w-full border border-[#81736A] bg-[#FBF8F3] px-3 py-2 font-editorial-sans text-[13.5px] text-[#4A3B34] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
                                  />
                                </div>
                                <div>
                                  <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                                    {isThai ? 'วันที่ต้องการเข้าชม' : 'Preferred Date'}
                                  </label>
                                  <input
                                    type="date"
                                    value={editDate}
                                    onChange={(e) => setEditDate(e.target.value)}
                                    className="mt-1 w-full border border-[#81736A] bg-[#FBF8F3] px-3 py-2 font-editorial-sans text-[13.5px] text-[#4A3B34] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block font-editorial-sans text-[10.5px] uppercase tracking-[0.16em] text-[#625D58]">
                                  {isThai ? 'ข้อความ' : 'Message'}
                                </label>
                                <textarea
                                  rows={3}
                                  value={editMessage}
                                  onChange={(e) => setEditMessage(e.target.value)}
                                  className="mt-1 w-full border border-[#81736A] bg-[#FBF8F3] px-3 py-2 font-editorial-sans text-[13.5px] text-[#4A3B34] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4A3B34]"
                                />
                              </div>
                              <label className="flex items-center gap-2 font-editorial-sans text-[12.5px] text-[#625D58]">
                                <input
                                  type="checkbox"
                                  checked={editMarketing}
                                  onChange={(e) => setEditMarketing(e.target.checked)}
                                />
                                <span>
                                  {isThai
                                    ? 'ยินยอมรับข่าวสารอัปเดตจาก เดอะ เครสตัน ฮิลล์'
                                    : 'Opt in to seasonal updates from The Creston Hill'}
                                </span>
                              </label>
                              <div className="flex items-center gap-2.5">
                                <button
                                  type="button"
                                  disabled={busyId === item.referenceId}
                                  onClick={() => handleAmendSave(item.referenceId)}
                                  className="inline-flex min-h-[38px] cursor-pointer items-center bg-[#4A3B34] px-4 font-editorial-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7F2EA] transition-colors hover:bg-[#5D4B43] disabled:opacity-50"
                                >
                                  {busyId === item.referenceId
                                    ? isThai
                                      ? 'กำลังบันทึก…'
                                      : 'Saving…'
                                    : isThai
                                      ? 'บันทึกการแก้ไข'
                                      : 'Save Changes'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingRefId(null)}
                                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 border border-[#D8D0C5] px-3.5 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#625D58] hover:border-[#4A3B34] hover:text-[#4A3B34]"
                                >
                                  <X className="h-3 w-3" aria-hidden="true" />
                                  <span>{isThai ? 'ยกเลิก' : 'Cancel'}</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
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
                            </>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
