import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import usePageMeta from "@/hooks/usePageMeta";
import { Reveal } from "@/components/motion";

const API = `${process.env.REACT_APP_BACKEND_URL || ""}/api`;

export default function PrivateAccess() {
  const { t, to } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const p = t.privatePage;

  usePageMeta(p.title, p.lead, { noindex: true });

  useEffect(() => {
    axios
      .get(`${API}/private/overview`, { withCredentials: true })
      .then((r) => setOverview(r.data))
      .catch(() => setOverview(null));
  }, []);

  const displayUser = overview?.user || user || {};

  return (
    <div className="container-x pb-24 pt-36 md:pb-36 md:pt-48" data-testid="private-access-page">
      <Reveal>
        <p className="eyebrow">{p.overline}</p>
        <h1 className="display-lg mt-6">
          {t.auth.welcome}, {displayUser.name || displayUser.email}
        </h1>
        <p className="lead mt-6 max-w-xl">{p.lead}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-walnut-soft">
          <span data-testid="private-user-badge">
            {p.memberSince}: {displayUser.email}
          </span>
          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate(to("/"), { replace: true });
            }}
            className="link-line"
            data-testid="private-signout-button"
          >
            {t.auth.signOut}
          </button>
        </div>
      </Reveal>

      <div className="mt-16 grid gap-px border border-walnut/12 bg-walnut/12 lg:grid-cols-12">
        <Reveal className="bg-porcelain p-8 md:p-12 lg:col-span-7" data-testid="private-dossiers-card">
          <h2 className="display-md">{p.dossiers}</h2>
          <p className="mt-3 text-[15px] text-walnut-soft">{p.dossiersLead}</p>
          <ul className="mt-10 border-t border-walnut/12">
            {(overview?.dossiers || []).map((d) => (
              <li key={d.key} className="border-b border-walnut/12">
                <Link to={to(`/collections/${d.key}`)} className="group flex items-baseline justify-between gap-6 py-5" data-testid={`private-dossier-${d.key}`}>
                  <span className="font-display text-3xl font-light transition-colors group-hover:text-bronze">{d.type}</span>
                  <span className="text-sm text-walnut-muted">
                    {t.common.ref} {d.ref} · {d.area} {t.common.sqm}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="grid gap-px lg:col-span-5">
          <Reveal delay={0.08} className="bg-porcelain p-8 md:p-12" data-testid="private-infoset-card">
            <h2 className="display-md">{p.infoSet}</h2>
            <p className="mt-3 text-[15px] text-walnut-soft">{p.infoSetLead}</p>
            <Link to={to("/enquiry?interest=info")} className="btn-line mt-8" data-testid="private-infoset-button">
              {p.infoSetCta}
            </Link>
          </Reveal>
          <Reveal delay={0.16} className="bg-walnut p-8 text-porcelain md:p-12" data-testid="private-concierge-card">
            <h2 className="display-md">{p.conciergeCard}</h2>
            <p className="mt-3 text-[15px] text-porcelain/65">{p.conciergeLead}</p>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("tch:open-concierge"))}
              className="btn-light mt-8"
              data-testid="private-concierge-open-button"
            >
              {p.conciergeCta}
            </button>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
