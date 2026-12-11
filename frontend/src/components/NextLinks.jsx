import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { SECTIONS } from "@/data/nav";

// Closing pair of links to the next destinations, numbered as in the header.
export default function NextLinks({ keys }) {
  const { t, to } = useLanguage();
  const items = keys.map((k) => SECTIONS.find((s) => s.key === k));

  return (
    <section className="border-y border-walnut/12" data-testid="next-links">
      <div className="container-x grid md:grid-cols-2">
        {items.map((s, i) => (
          <Link
            key={s.key}
            to={to(s.path)}
            className={`group flex items-baseline justify-between gap-6 py-12 md:py-16 ${i ? "border-t border-walnut/12 md:border-l md:border-t-0 md:pl-12" : "md:pr-12"}`}
          >
            <span className="font-display text-3xl font-light transition-colors duration-500 group-hover:text-bronze md:text-4xl">{t.nav[s.key]}</span>
            <span className="font-display text-sm text-walnut-muted">{s.num}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
