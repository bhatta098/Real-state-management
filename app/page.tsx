import { Suspense } from "react";
import { ListingsSearch } from "@/components/listings-search";

export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-canvas-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-brand-800 animate-pulse" />
          <div className="text-sm text-slate-400 font-medium">Loading BrokerHub…</div>
        </div>
      </div>
    }>
      <ListingsSearch />
    </Suspense>
  );
}
