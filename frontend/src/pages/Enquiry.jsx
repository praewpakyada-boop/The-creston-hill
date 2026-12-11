import { useSearchParams } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import usePageMeta from "@/hooks/usePageMeta";
import PageHero from "@/components/PageHero";
import EnquiryForm, { INTERESTS } from "@/components/EnquiryForm";
import NextLinks from "@/components/NextLinks";
import { Reveal } from "@/components/motion";
import { CONTACT } from "@/data/estate";
import { PUBLICATION_GATES } from "@/data/publication";

export default function Enquiry() {
  const { t } = useLanguage();
  const c = t.contact;
  const [params] = useSearchParams();
  const asked = params.get("interest") || params.get("intent");
  const initialInterest = INTERESTS.includes(asked) ? asked : "visit";
  usePageMeta(c.metaTitle, c.metaDesc, { image: "/assets/type-d-photo-arrival.webp" });

  const verifiedContact = PUBLICATION_GATES.officialContactApproved && PUBLICATION_GATES.developerLegalNameApproved;
  const details = verifiedContact ? [
    { label: c.details.call, value: CONTACT.phone, href: `tel:${CONTACT.tel}`, testid: "contact-phone" },
    { label: c.details.write, value: CONTACT.email, href: `mailto:${CONTACT.email}`, testid: "contact-email" },
    { label: c.details.hours, value: t.common.hours, testid: "contact-hours" },
    { label: c.details.visit, value: c.details.address, testid: "contact-address" },
  ] : [];

  return (
    <div data-testid="enquiry-page">
      <PageHero eyebrow={c.hero.eyebrow} lines={c.hero.lines} lead={c.hero.lead} testid="contact-hero" />

      <section className="container-x grid gap-16 pb-24 md:pb-36 lg:grid-cols-12 lg:gap-16" data-testid="contact-enquiry">
        <div className="lg:col-span-4">
          {!verifiedContact && (
            <p className="border-t border-walnut/12 py-6 text-sm leading-relaxed text-walnut-soft">
              {t.nav.switchTo === "EN" ? "ช่องทางติดต่ออย่างเป็นทางการและนิติบุคคลอยู่ระหว่างการยืนยัน" : "Official contact information and the responsible legal entity are pending verification."}
            </p>
          )}
          <dl className="border-t border-walnut/12">
            {details.map((d) => (
              <div key={d.label} className="border-b border-walnut/12 py-6" data-testid={d.testid}>
                <dt className="eyebrow">{d.label}</dt>
                <dd className="mt-2 text-[15px] leading-relaxed text-walnut">
                  {d.href ? (
                    <a href={d.href} className="font-display text-2xl font-light hover:text-bronze">
                      {d.value}
                    </a>
                  ) : (
                    d.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <Reveal className="bg-ivory p-6 sm:p-10 lg:col-span-7 lg:col-start-6 lg:p-14">
          <p className="eyebrow">{c.form.eyebrow}</p>
          <h2 className="display-md mt-5">{c.form.title}</h2>
          <p className="lead mt-5 max-w-xl">{c.form.lead}</p>
          <div className="mt-12">
            <EnquiryForm initialInterest={initialInterest} />
          </div>
        </Reveal>
      </section>

      <NextLinks keys={["location", "masterplan"]} />

    </div>
  );
}
