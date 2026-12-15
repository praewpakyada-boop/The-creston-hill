import { Component } from "react";
import { useLanguage } from "@/context/LanguageContext";

function ErrorView() {
  const { t } = useLanguage();
  return (
    <section className="container-x flex min-h-[70vh] flex-col justify-center py-32" role="alert" data-testid="error-view">
      <p className="eyebrow">The Creston Hill</p>
      <h1 className="display-md mt-6 max-w-2xl">{t.common.errorTitle}</h1>
      <p className="lead mt-5 max-w-xl">{t.common.errorText}</p>
      <button type="button" onClick={() => window.location.reload()} className="btn-line mt-10 self-start">
        {t.common.reload}
      </button>
    </section>
  );
}

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    const msg = String(error?.message || error || "");
    if (/dynamically imported module|importing a module script failed|chunkloaderror|loading chunk/i.test(msg)) {
      const key = "ch_chunk_reload_at";
      const last = Number(sessionStorage.getItem(key) || "0");
      if (Date.now() - last > 5000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    }
  }

  componentDidUpdate(prev) {
    // A new route clears the error.
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }

  render() {
    return this.state.failed ? <ErrorView /> : this.props.children;
  }
}
