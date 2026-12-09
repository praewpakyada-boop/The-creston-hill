import { useRef } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useEditorialMotion } from "@/hooks/useEditorialMotion";
import usePageMeta from "@/hooks/usePageMeta";
import HomeHero from "@/components/HomeHero";
import ChapterRail from "@/components/ChapterRail";
import { EditableMediaElement } from "@/components/media/EditableMedia";
import LightStudy from "@/components/monograph/LightStudy";

const chapterIds = ["prologue", "land-before-line", "architectural-discourse", "material-culture", "residential-studies", "invitation"];
const destinations = ["/legacy", "/masterplan", "/collections/architectural-language", "/collections/architectural-language", "/collections", "/enquiry"];
const references = ["creston-i", "creston-ii", "creston-iii", "creston-iv"];

export default function Home({ preview = false }) {
  const root = useRef(null);
  useEditorialMotion(root);
  const { t, to } = useLanguage();
  const copy = t.home.edition;
  usePageMeta(t.home.metaTitle, t.home.metaDesc, { noindex: preview });
  const chapters = copy.chapters.map((chapter, index) => ({ id: chapterIds[index], label: chapter.label }));
  return (
    <div ref={root} id="hero-top" className="monograph" data-testid="home-page" data-motion-exclude="true">
      <HomeHero />
      <ChapterRail chapters={chapters} />
      {copy.chapters.map((chapter, index) => (
        <section key={chapterIds[index]} id={chapterIds[index]} className={`folio-chapter folio-chapter-${index + 1}`} aria-labelledby={`chapter-title-${index}`} data-testid={`edition-chapter-${index + 1}`}>
          <div className="folio-heading">
            <p className="monograph-eyebrow"><span aria-hidden="true">{String(index + 1).padStart(2, "0")} — </span>{chapter.label}</p>
            <h2 id={`chapter-title-${index}`} data-editorial-reveal>{chapter.title}</h2>
          </div>
          <div className="folio-prose" data-editorial-reveal>
            <p>{chapter.body}</p>
            <Link className="folio-link" to={to(destinations[index])}>{chapter.link}<span aria-hidden="true"> ↗</span></Link>
          </div>
          {index < 4 && (
            <figure className={`folio-plate ${index === 1 || index === 3 ? "folio-plate-inset" : ""}`}>
              <div className="folio-image" data-editorial-reveal>
                <EditableMediaElement slotId={`home.edition.chapter-${index + 1}`} sizes={index % 2 ? "(min-width: 900px) 70vw, 100vw" : "100vw"} />
              </div>
              <figcaption>{chapter.caption}</figcaption>
            </figure>
          )}
          {index === 3 && <LightStudy copy={copy.study} />}
          {index === 4 && (
            <div className="folio-references">
              {references.map((slug, refIndex) => (
                <article key={slug}>
                  <Link to={to(`/collections/${slug}`)} className="folio-reference-image">
                    <EditableMediaElement slotId={`home.edition.${slug}`} showBadge={false} sizes="(min-width: 900px) 42vw, 100vw" />
                    <span className="sr-only">{copy.references[["first", "second", "third", "fourth"][refIndex]]}</span>
                  </Link>
                  <h3>{copy.references[["first", "second", "third", "fourth"][refIndex]]}</h3>
                  <p className="folio-caption">{chapter.caption}</p>
                  <Link className="folio-link" to={to(`/collections/${slug}`)}>{copy.references.action} <span aria-hidden="true">↗</span></Link>
                </article>
              ))}
            </div>
          )}
          {index === 5 && <p className="folio-visit-policy">{chapter.caption}</p>}
        </section>
      ))}
    </div>
  );
}
