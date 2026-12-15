import { useLanguage } from "@/context/LanguageContext";

export default function PageLoader() {
  const ctx = useLanguage();
  return (
    <div className="flex min-h-[80vh] items-center justify-center" role="status" aria-live="polite" data-testid="page-loader">
      <span className="sr-only">{ctx?.t?.common?.loading || "Loading"}</span>
      <span aria-hidden="true" className="h-px w-24 overflow-hidden bg-walnut/10">
        <span className="block h-full w-1/3 animate-[loader_1.4s_ease-in-out_infinite] bg-mushroom" />
      </span>
    </div>
  );
}
