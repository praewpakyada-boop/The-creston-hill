import { Component, lazy, Suspense, useState } from "react";
import { useReducedMotion } from "framer-motion";
const DaylightCanvas = lazy(() => import("./DaylightCanvas"));
class StudyBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="folio-caption" role="status">{this.props.unavailable}</p> : this.props.children; }
}
export default function LightStudy({ copy }) {
  const [active, setActive] = useState(false);
  const reduced = useReducedMotion();
  return (
    <aside className="light-study" aria-labelledby="light-study-title">
      <div>
        <h3 id="light-study-title">{copy.title}</h3>
        <p>{copy.description}</p>
        {!reduced && <button className="folio-link" type="button" aria-pressed={active} onClick={() => setActive(!active)}>{active ? copy.close : copy.open}</button>}
      </div>
      <figure>
        <div className="light-study-still" aria-hidden="true">
          <span /><span /><span />
          {active && !reduced && <StudyBoundary unavailable={copy.unavailable}><Suspense fallback={null}><DaylightCanvas /></Suspense></StudyBoundary>}
        </div>
        <figcaption>{copy.caption}</figcaption>
      </figure>
    </aside>
  );
}
