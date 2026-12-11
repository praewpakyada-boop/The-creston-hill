import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { Reveal } from "@/components/motion";
import { getStaggerDelay } from "@/lib/editorialMotion";
import { SECTIONS } from "@/data/nav";

// Closing pair of links to the next destinations (title + arrow only, no numerals).
export default function NextLinks({ keys }) {
  const { t, to } = useLanguage();
  const items = keys.map((k) => SECTIONS.find((s) => s.key === k));

  return (
    <section className="border-y border-walnut/12" data-testid="next-links">
      <div className="container-x grid md:grid-cols-2">
        {items.map((s, i) => (
          <Reveal
            key={s.key}
            delay={getStaggerDelay(i, 0.09)}
            y={16}
            className={i ? "border-t border-walnut/12 md:border-l md:border-t-0" : ""}
          >
            <Link
              to={to(s.path)}
              className={`group flex items-baseline justify-between gap-6 py-12 transition-colors duration-[400ms] ease-estate hover:bg-ivory/60 md:py-16 ${i ? "md:pl-12" : "md:pr-12"}`}
              data-testid={`next-link-${s.key}`}
            >
              <span className="font-display text-3xl font-light transition-[color,transform] duration-[400ms] ease-estate group-hover:translate-x-2 group-hover:text-mushroom md:text-4xl">
                {t.nav[s.key]}
              </span>
              <span className="flex items-center text-walnut-muted transition-colors duration-[400ms] ease-estate group-hover:text-mushroom">
                <ArrowUpRight
                  className="h-4 w-4 opacity-60 transition-[transform,opacity] duration-[400ms] ease-estate group-hover:translate-x-[3px] group-hover:-translate-y-[3px] group-hover:opacity-100"
                  strokeWidth={1.35}
                  aria-hidden="true"
                />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
