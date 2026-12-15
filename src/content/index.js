import en from "./en";
import th from "./th";

export const CONTENT = {
  en: {
    ...en,
    home: {
      ...en.home,
      hero: { ...en.home.hero, scrollLabel: "Scroll to explore" },
      land: { ...en.home.land, cta: "DISCOVER THE LAND →" },
    },
  },
  th: {
    ...th,
    home: {
      ...th.home,
      hero: { ...th.home.hero, scrollLabel: "สัมผัสประสบการณ์" },
      masterplan: { ...th.home.masterplan, cta: "ดูผังแม่บทโครงการ →" },
    },
  },
};
