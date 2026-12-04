import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Lock, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { PrimaryLogo } from '@/components/Logo';
import { useFirebase } from '@/context/FirebaseContext';
import usePageMeta from '@/hooks/usePageMeta';
import {
  subscribeAllEnquiries,
  updateEnquiryAdminStatus,
} from '@/lib/firestoreEnquiries';

const STATUS_OPTIONS = ['submitted', 'scheduled', 'completed', 'archived'];

function formatTimestamp(ts) {
  if (!ts || typeof ts !== 'object' || typeof ts.toDate !== 'function') return '—';
  try {
    return ts.toDate().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export default function AdminEnquiries() {
  usePageMeta(
    'Private Advisory Desk — The Creston Hill',
    'Protected estate enquiry management workspace powered by Firebase Firestore.',
    { noindex: true },
  );

  const { user, authReady, isAdmin, signingIn, authError, signInWithGoogle, signOutUser } = useFirebase();
  const [enquiries, setEnquiries] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [draftStatus, setDraftStatus] = useState('submitted');
  const [draftNote, setDraftNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setEnquiries([]);
      return undefined;
    }

    const unsub = subscribeAllEnquiries(
      (items) => {
        setEnquiries(items);
        if (!selectedId && items.length > 0) {
          setSelectedId(items[0].referenceId);
        }
      },
      () => {
        setNotice({ type: 'err', text: 'Unable to load enquiries from Firestore.' });
      },
    );

    return () => unsub();
  }, [authReady, user, isAdmin, selectedId]);

  const filtered = useMemo(() => {
    if (filter === 'all') return enquiries;
    return enquiries.filter((item) => item.status === filter);
  }, [enquiries, filter]);

  const selected = useMemo(
    () => enquiries.find((item) => item.referenceId === selectedId) || filtered[0] || null,
    [enquiries, filtered, selectedId],
  );

  useEffect(() => {
    if (!selected) return;
    setDraftStatus(selected.status || 'submitted');
    setDraftNote(selected.advisoryNote || '');
  }, [selected]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      await updateEnquiryAdminStatus(selected.referenceId, draftStatus, draftNote);
      setNotice({ type: 'ok', text: `Saved advisory update for ${selected.referenceId}.` });
    } catch {
      setNotice({ type: 'err', text: 'Failed to update enquiry record in Firestore.' });
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F2EA] text-[#4A3B34]">
        <p className="font-editorial-sans text-[12px] uppercase tracking-[0.22em] text-[#625D58]">
          Verifying Firebase session…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center bg-[#F7F2EA] px-6 py-16 text-[#4A3B34]"
        data-testid="admin-enquiries-login"
      >
        <div className="w-full max-w-[440px] border border-[#D8D0C5] bg-[#EFE7DC] p-10 text-center">
          <PrimaryLogo dark={false} className="mx-auto h-[52px] w-auto" />
          <p className="mt-5 font-editorial-sans text-[10.5px] uppercase tracking-[0.24em] text-[#625D58]">
            PRIVATE ADVISORY DESK · FIREBASE AUTH
          </p>
          <h1 className="mt-3 font-display text-[30px] font-light text-[#4A3B34]">
            Estate Enquiry Console
          </h1>
          <p className="mt-3 font-editorial-sans text-[14px] leading-relaxed text-[#625D58]">
            Sign in with your authorized Google account to review private client enquiries and appointment schedules.
          </p>

          {authError && (
            <p role="alert" className="mt-5 font-editorial-sans text-[13px] text-[#8C2F1B]">
              {authError}
            </p>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={signInWithGoogle}
            className="mt-8 flex w-full cursor-pointer items-center justify-center gap-2 bg-[#4A3B34] px-6 py-3.5 font-editorial-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#F7F2EA] transition-colors hover:bg-[#3B2F2A] disabled:opacity-60"
            data-testid="admin-enquiries-google-signin"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{signingIn ? 'Authenticating…' : 'Sign in with Google'}</span>
          </button>

          <div className="mt-7 border-t border-[#D8D0C5] pt-5 text-[12px] text-[#625D58]">
            <Link to="/" className="underline underline-offset-4 hover:text-[#4A3B34]">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F2EA] px-6 py-16 text-[#4A3B34]">
        <div className="w-full max-w-[460px] border border-[#D8D0C5] bg-[#EFE7DC] p-10 text-center">
          <Lock className="mx-auto h-7 w-7 text-[#625D58]" strokeWidth={1.4} aria-hidden="true" />
          <h1 className="mt-4 font-display text-[28px] font-light text-[#4A3B34]">
            Restricted Advisory Access
          </h1>
          <p className="mt-3 font-editorial-sans text-[14px] leading-relaxed text-[#625D58]">
            Signed in as <strong>{user.email}</strong>. This console is restricted to authorized estate administrators.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/enquiry"
              className="border border-[#4A3B34] px-4 py-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#4A3B34] hover:bg-[#4A3B34] hover:text-[#F7F2EA]"
            >
              Client Enquiry Page
            </Link>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 bg-[#4A3B34] px-4 py-2.5 font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#F7F2EA]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F2EA] text-[#4A3B34]" data-testid="admin-enquiries-workspace">
      <header className="sticky top-0 z-40 border-b border-[#D8D0C5] bg-[#4A3B34] text-[#F7F2EA]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-5">
            <Link to="/" className="shrink-0">
              <PrimaryLogo dark className="h-[36px] w-auto" />
            </Link>
            <span aria-hidden="true" className="h-7 w-px bg-[#F7F2EA]/25" />
            <div className="text-left">
              <p className="font-editorial-sans text-[10px] uppercase tracking-[0.22em] text-[#C4AD8A]">
                PRIVATE ADVISORY DESK · FIRESTORE LIVE
              </p>
              <p className="font-display text-[19px] font-light leading-tight text-[#F7F2EA]">
                Client Enquiries & Private Appointments
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 border border-[#F7F2EA]/25 px-3 py-1.5 font-editorial-sans text-[11px] text-[#EFE7DC]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#C4AD8A]" aria-hidden="true" />
              <span>{user.email}</span>
            </span>
            <Link
              to="/enquiry"
              className="border border-[#F7F2EA]/35 px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.15em] text-[#F7F2EA] hover:bg-[#5D4B43]"
            >
              Public Form
            </Link>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.15em] text-[#F7F2EA]/80 hover:text-[#F7F2EA]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8D0C5] pb-5">
          <div className="flex flex-wrap gap-2">
            {['all', ...STATUS_OPTIONS].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`border px-3.5 py-2 font-editorial-sans text-[11px] uppercase tracking-[0.16em] transition-colors ${
                  filter === status
                    ? 'border-[#4A3B34] bg-[#4A3B34] text-[#F7F2EA]'
                    : 'border-[#D8D0C5] bg-[#FBF8F3] text-[#4A3B34] hover:border-[#4A3B34]'
                }`}
              >
                {status} ({status === 'all' ? enquiries.length : enquiries.filter((i) => i.status === status).length})
              </button>
            ))}
          </div>

          {notice && (
            <p
              role="status"
              className={`font-editorial-sans text-[13px] ${
                notice.type === 'err' ? 'text-[#8C2F1B]' : 'text-[#4A3B34]'
              }`}
            >
              {notice.text}
            </p>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 text-left lg:col-span-5">
            {filtered.length === 0 ? (
              <div className="border border-dashed border-[#D8D0C5] bg-[#FBF8F3] p-8 font-editorial-sans text-[14px] text-[#625D58]">
                No enquiries in this status filter yet.
              </div>
            ) : (
              filtered.map((item) => {
                const isSelected = selected?.referenceId === item.referenceId;
                return (
                  <button
                    key={item.referenceId}
                    type="button"
                    onClick={() => setSelectedId(item.referenceId)}
                    className={`block w-full border p-5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#4A3B34] bg-[#EFE7DC]'
                        : 'border-[#D8D0C5] bg-[#FBF8F3] hover:border-[#81736A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-editorial-sans text-[11.5px] font-medium tracking-[0.14em] text-[#4A3B34] tabular-nums">
                        {item.referenceId}
                      </span>
                      <span className="border border-[#C4AD8A] bg-[#F7F2EA] px-2 py-0.5 font-editorial-sans text-[10px] uppercase tracking-[0.14em] text-[#4A3B34]">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 font-display text-[21px] font-normal text-[#4A3B34]">{item.fullName}</p>
                    <p className="mt-0.5 font-editorial-sans text-[13px] text-[#625D58]">
                      {item.email} {item.phone ? `· ${item.phone}` : ''}
                    </p>
                    <p className="mt-2 line-clamp-2 font-editorial-sans text-[13px] text-[#625D58]">
                      {item.message}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <div className="text-left lg:col-span-7">
            {selected ? (
              <div className="border border-[#D8D0C5] bg-[#FBF8F3] p-7 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6DDD0] pb-5">
                  <div>
                    <p className="font-editorial-sans text-[11px] uppercase tracking-[0.2em] text-[#625D58]">
                      {selected.referenceId}
                    </p>
                    <h2 className="mt-2 font-display text-[30px] font-light text-[#4A3B34]">
                      {selected.fullName}
                    </h2>
                    <p className="mt-1 font-editorial-sans text-[14px] text-[#625D58]">
                      {selected.email} {selected.phone ? `· ${selected.phone}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 font-editorial-sans text-[12px] text-[#625D58]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{formatTimestamp(selected.createdAt)}</span>
                  </div>
                </div>

                <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="border border-[#E6DDD0] bg-[#F7F2EA] p-4">
                    <dt className="font-editorial-sans text-[10.5px] uppercase tracking-[0.18em] text-[#625D58]">
                      Interest
                    </dt>
                    <dd className="mt-1 font-editorial-sans text-[14.5px] uppercase text-[#4A3B34]">
                      {selected.interest}
                    </dd>
                  </div>
                  <div className="border border-[#E6DDD0] bg-[#F7F2EA] p-4">
                    <dt className="font-editorial-sans text-[10.5px] uppercase tracking-[0.18em] text-[#625D58]">
                      Preferred Date
                    </dt>
                    <dd className="mt-1 font-editorial-sans text-[14.5px] text-[#4A3B34]">
                      {selected.preferredDate || 'Not specified'}
                    </dd>
                  </div>
                </dl>

                {Array.isArray(selected.preferredReferences) && selected.preferredReferences.length > 0 && (
                  <div className="mt-5">
                    <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.18em] text-[#625D58]">
                      Shortlisted Estate References
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selected.preferredReferences.map((ref) => (
                        <span
                          key={ref}
                          className="border border-[#C4AD8A] bg-[#EFE7DC] px-3 py-1 font-editorial-sans text-[11px] uppercase tracking-[0.14em] text-[#4A3B34]"
                        >
                          {ref}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6 border border-[#E6DDD0] bg-[#F7F2EA] p-5">
                  <p className="font-editorial-sans text-[10.5px] uppercase tracking-[0.18em] text-[#625D58]">
                    Client Message
                  </p>
                  <p className="mt-2 whitespace-pre-wrap font-editorial-sans text-[15px] leading-[1.7] text-[#4A3B34]">
                    {selected.message}
                  </p>
                  <p className="mt-4 flex items-center gap-2 font-editorial-sans text-[12px] text-[#625D58]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#4A3B34]" aria-hidden="true" />
                    <span>
                      PDPA Privacy Notice accepted · Marketing opt-in: {selected.marketingConsent ? 'Yes' : 'No'}
                    </span>
                  </p>
                </div>

                <form onSubmit={handleSave} className="mt-7 space-y-5 border-t border-[#E6DDD0] pt-6">
                  <div>
                    <label
                      htmlFor="admin-status-select"
                      className="block font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#625D58]"
                    >
                      Workflow Status
                    </label>
                    <select
                      id="admin-status-select"
                      value={draftStatus}
                      onChange={(e) => setDraftStatus(e.target.value)}
                      className="mt-2 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-4 py-3 font-editorial-sans text-[14px] uppercase text-[#4A3B34] focus:border-[#4A3B34] focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="admin-advisory-note"
                      className="block font-editorial-sans text-[11px] uppercase tracking-[0.18em] text-[#625D58]"
                    >
                      Internal Advisory Note (Admin Only)
                    </label>
                    <textarea
                      id="admin-advisory-note"
                      rows={3}
                      maxLength={1000}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="Record follow-up notes, assigned host, or confirmed viewing slot…"
                      className="mt-2 w-full border border-[#D8D0C5] bg-[#F7F2EA] px-4 py-3 font-editorial-sans text-[14px] text-[#4A3B34] focus:border-[#4A3B34] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-[46px] cursor-pointer items-center justify-center bg-[#4A3B34] px-7 font-editorial-sans text-[11.5px] font-medium uppercase tracking-[0.2em] text-[#F7F2EA] transition-colors hover:bg-[#3B2F2A] disabled:opacity-60"
                  >
                    {saving ? 'Saving…' : 'Save Advisory Update'}
                  </button>
                </form>
              </div>
            ) : (
              <div className="border border-dashed border-[#D8D0C5] bg-[#FBF8F3] p-12 text-center font-editorial-sans text-[14px] text-[#625D58]">
                Select an enquiry on the left to review details and update its advisory status.
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
