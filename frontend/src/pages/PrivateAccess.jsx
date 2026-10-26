import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { FileText, Sparkles, LogOut, ArrowUpRight, FolderOpen } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import usePageMeta from "@/hooks/usePageMeta";
import { Reveal } from "@/components/motion";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PrivateAccess() {
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);

  usePageMeta(t.privatePage.title, t.privatePage.lead);

  useEffect(() => {
    axios
      .get(`${API}/private/overview`, { withCredentials: true })
      .then((r) => setOverview(r.data))
      .catch(() => setOverview(null));
  }, []);

  const displayUser = overview?.user || user || {};

  return (
    <div className="container-x pb-24 pt-36 md:pt-44" data-testid="private-access-page">
      <Reveal>
        <p className="overline">{t.privatePage.overline}</p>
        <h1 className="mt-4 font-display text-4xl font-medium leading-tight md:text-6xl">
          {t.auth.welcome}, {displayUser.name || displayUser.email}
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-mist">{t.privatePage.lead}</p>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <span className="rounded-full bg-parch px-4 py-2 text-xs font-semibold text-ink" data-testid="private-user-badge">
            {t.privatePage.memberSince}: {displayUser.email}
          </span>
          <button
            onClick={async () => {
              await logout();
              navigate("/", { replace: true });
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-mist transition-colors hover:text-ink"
            data-testid="private-signout-button"
          >
            <LogOut className="h-4 w-4" /> {t.auth.signOut}
          </button>
        </div>
      </Reveal>

      <div className="mt-16 grid gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <div className="h-full rounded-3xl border border-ink/8 bg-white p-8 shadow-soft md:p-10" data-testid="private-dossiers-card">
            <span className="inline-flex rounded-full bg-parch p-3 text-gold">
              <FolderOpen className="h-5 w-5" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-medium md:text-3xl">{t.privatePage.dossiers}</h2>
            <p className="mt-2 text-sm leading-relaxed text-mist">{t.privatePage.dossiersLead}</p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              {(overview?.dossiers || []).map((d) => (
                <Link
                  key={d.key}
                  to={`/residences/${d.key}`}
                  className="group flex items-center justify-between rounded-2xl border border-ink/8 bg-cream px-5 py-4 transition-colors duration-300 hover:border-gold"
                  data-testid={`private-dossier-${d.key}`}
                >
                  <span>
                    <span className="block font-display text-lg font-medium">{d.type}</span>
                    <span className="block text-xs text-stone">
                      {t.common.ref} {d.ref} · {d.area} {t.common.sqm}
                    </span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-stone transition-colors group-hover:text-gold" />
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
        <div className="space-y-5 lg:col-span-5">
          <Reveal delay={0.08}>
            <div className="rounded-3xl border border-ink/8 bg-white p-8 shadow-soft" data-testid="private-infoset-card">
              <span className="inline-flex rounded-full bg-parch p-3 text-gold">
                <FileText className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium">{t.privatePage.infoSet}</h2>
              <p className="mt-2 text-sm leading-relaxed text-mist">{t.privatePage.infoSetLead}</p>
              <Link to="/contact?intent=info" className="btn-primary mt-6" data-testid="private-infoset-button">
                {t.privatePage.infoSetCta}
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.16}>
            <div className="rounded-3xl bg-ink p-8 text-cream shadow-soft" data-testid="private-concierge-card">
              <span className="inline-flex rounded-full bg-cream/10 p-3 text-honey">
                <Sparkles className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium">{t.privatePage.conciergeCard}</h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/60">{t.privatePage.conciergeLead}</p>
              <button
                onClick={() => window.dispatchEvent(new Event("tch:open-concierge"))}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-honey px-6 py-3 text-sm font-semibold text-ink transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-cream"
                data-testid="private-concierge-open-button"
              >
                {t.privatePage.conciergeCta}
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
