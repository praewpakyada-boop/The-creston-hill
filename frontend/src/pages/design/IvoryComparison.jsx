import usePageMeta from "@/hooks/usePageMeta";
import Img from "@/components/Img";
import { IMG } from "@/data/estate";
import { IVORY_CANDIDATES } from "@/data/publication";

// Internal comparison for the pending section-band decision: the same photograph, typography
// and copy on each candidate ground, side by side and stacked, so only the colour changes.
// Not linked from the site and not indexed. The live `ivory` token is unchanged until approval.
const CANDIDATES = [
  { id: "A", hex: IVORY_CANDIDATES.warmer, name: "Creston Ivory" },
  { id: "B", hex: IVORY_CANDIDATES.existing, name: "Parchment (current)" },
];

function Band({ c }) {
  return (
    <section style={{ backgroundColor: c.hex }} className="py-16 md:py-24" data-testid={`ivory-band-${c.id}`}>
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <p className="eyebrow">
            {c.id} — {c.name} · {c.hex}
          </p>
          <h2 className="display-lg mt-6">A walk through Creston A</h2>
          <p className="lead mt-6">Photographs of a completed residence of this reference, in the order you would meet its spaces.</p>
          <span className="link-line mt-8">Explore the collection</span>
        </div>
        <figure className="lg:col-span-7">
          <div className="aspect-[4/3] overflow-hidden bg-limestone">
            <Img src={IMG.lakeside} alt="" sizes="(min-width: 1024px) 55vw, 100vw" className="h-full w-full object-cover" />
          </div>
          <figcaption className="caption mt-3">Same photograph, type and copy on both grounds</figcaption>
        </figure>
      </div>
    </section>
  );
}

export default function IvoryComparison() {
  usePageMeta("Section band comparison — internal", "Internal design review.", { noindex: true });
  return (
    <div className="pt-28 lg:pt-32" data-testid="ivory-comparison">
      <section className="container-x pb-12">
        <p className="eyebrow">Internal review · pending approval</p>
        <h1 className="display-md mt-5">Section band: #F2ECCD or #F5F1E9</h1>
        <p className="lead mt-5 max-w-2xl">Each band sits between two parchment page grounds, as it would on the site. Compare under the same screen and lighting, then record the decision in PUBLICATION_GATES.ivoryBandApproved.</p>
      </section>
      {CANDIDATES.map((c) => (
        <div key={c.id}>
          <div className="h-16 bg-porcelain" />
          <Band c={c} />
        </div>
      ))}
      <div className="h-16 bg-porcelain" />
    </div>
  );
}
