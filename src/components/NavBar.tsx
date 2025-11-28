export function NavBar() {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
            Koblenz Tourismus
          </p>
          <h1 className="text-lg font-semibold text-slate-900">
            AI Marketing Dashboard – Koblenz Tourismus
          </h1>
        </div>
        <div className="hidden text-xs font-medium text-slate-500 md:block">
          Demo · Echtzeit-Marketing · Datenschutzfreundlich
        </div>
      </div>
    </header>
  );
}

