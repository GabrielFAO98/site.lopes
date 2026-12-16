import React from 'react';

export default function ProdutosLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 animate-pulse">
      <div className="border-b border-slate-200 pb-4 space-y-3">
        <div className="h-3 w-48 bg-slate-200 rounded" />
        <div className="h-7 w-72 bg-slate-200 rounded" />
        <div className="w-16 h-1 bg-lopes-orange/60 rounded-full" />
        <div className="h-4 w-64 bg-slate-200 rounded" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <aside className="hidden lg:block bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="h-4 w-32 bg-slate-200 rounded" />
          <div className="space-y-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-7 bg-slate-100 rounded-lg" />
            ))}
          </div>
        </aside>

        <section className="lg:col-span-3 space-y-4 sm:space-y-6">
          <div className="h-14 bg-white rounded-xl border border-slate-200" />
          <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="aspect-square bg-slate-100 rounded-lg" />
                <div className="h-3 w-20 bg-slate-200 rounded" />
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-5 w-24 bg-slate-200 rounded" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
