function Bone({ className }: { className: string }) {
  return <div className={"bone " + className} />;
}

function TableBones({ columns, rows }: { columns: string[]; rows: number }) {
  return (
    <>
      <div className="flex gap-8 border-b border-border px-4 py-3">
        {columns.map((width, index) => (
          <Bone key={index} className={"h-3 " + width} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex gap-8 border-b border-border px-4 py-3.5 last:border-0">
          {columns.map((width, columnIndex) => (
            <Bone key={columnIndex} className={"h-3.5 " + width} />
          ))}
        </div>
      ))}
    </>
  );
}

export function HomeSkeleton() {
  return (
    <div className="page">
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)] items-stretch gap-4 max-lg:grid-cols-1">
        <section className="card flex min-h-[340px] flex-col">
          <div className="card-h">
            <Bone className="h-4 w-20" />
          </div>
          <div className="flex flex-wrap gap-5 px-[18px] pb-1 pt-1">
            {[1, 2, 3].map((index) => (
              <div key={index} className="flex items-center gap-2.5">
                <Bone className="h-[18px] w-[18px] rounded-[4px]" />
                <div className="flex flex-col gap-1.5">
                  <Bone className="h-3 w-20" />
                  <Bone className="h-5 w-14" />
                </div>
              </div>
            ))}
          </div>
          <div className="relative min-h-[200px] flex-1 px-[18px] pt-3">
            <Bone className="h-full w-full" />
          </div>
          <div className="flex justify-between px-[18px] pb-4 pt-2">
            {[1, 2, 3, 4, 5, 6, 7].map((index) => (
              <Bone key={index} className="h-3 w-4" />
            ))}
          </div>
        </section>
        <section className="card flex flex-col">
          <div className="card-h">
            <Bone className="h-4 w-16" />
          </div>
          <div className="flex-1">
            {[1, 2, 3, 4, 5, 6].map((index) => (
              <div key={index} className="flex items-center gap-3 border-b border-border px-[18px] py-3 last:border-0">
                <Bone className="h-[18px] w-[18px] shrink-0" />
                <div className="min-w-0 flex-1">
                  <Bone className="mb-1.5 h-3 w-14" />
                  <Bone className="h-4 w-full max-w-[160px]" />
                </div>
                <Bone className="h-3 w-12 shrink-0" />
              </div>
            ))}
          </div>
        </section>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 max-lg:grid-cols-1">
        <section className="card">
          <div className="card-h">
            <Bone className="h-4 w-16" />
          </div>
          {[1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="flex items-center gap-3 px-[18px] py-3">
              <Bone className="h-[22px] w-[22px] shrink-0 rounded-[5px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <Bone className="h-3.5 w-28" />
                <Bone className="h-3 w-full max-w-[180px]" />
              </div>
            </div>
          ))}
        </section>
        <section className="card flex flex-col">
          <div className="card-h">
            <Bone className="h-4 w-14" />
          </div>
          <div className="grid flex-1 grid-cols-2 content-start gap-2 px-[18px] pb-4">
            {[1, 2, 3, 4, 5, 6].map((index) => (
              <div key={index} className="glass-soft rounded-lg p-3">
                <Bone className="h-3 w-14" />
                <Bone className="mt-1.5 h-5 w-20" />
              </div>
            ))}
          </div>
          <div className="mt-auto px-[18px] pb-4">
            <Bone className="h-9 w-24" />
          </div>
        </section>
      </div>
    </div>
  );
}

export function CreateSkeleton() {
  return (
    <main className="page-mid">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <a href="/instances" className="text-sm text-muted-foreground hover:text-foreground hover:no-underline">
          ← Instances
        </a>
      </div>
      <section className="card overflow-hidden">
        <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] max-lg:grid-cols-1">
          <div className="border-r border-border px-5 py-5 max-lg:border-r-0 max-lg:border-b">
            <div className="mb-4">
              <Bone className="mb-1.5 h-3 w-12" />
              <Bone className="h-10 w-full" />
            </div>
            <div className="mb-4">
              <Bone className="mb-1.5 h-3 w-10" />
              <div className="grid grid-cols-2 gap-2">
                <Bone className="h-[58px] w-full rounded-lg" />
                <Bone className="h-[58px] w-full rounded-lg" />
              </div>
            </div>
            <div className="mb-5">
              <Bone className="mb-1.5 h-3 w-24" />
              <Bone className="h-10 w-full" />
            </div>
            <div className="border-t border-border pt-5">
              <Bone className="mb-4 h-3.5 w-16" />
              <div className="grid gap-4">
                {[1, 2, 3].map((index) => (
                  <div key={index}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <Bone className="h-3.5 w-24" />
                      <Bone className="h-3 w-10" />
                    </div>
                    <div className="flex gap-2">
                      <Bone className="h-9 min-w-0 flex-1" />
                      <Bone className="h-9 w-9 shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="px-5 py-5">
            <Bone className="mb-3 h-3.5 w-12" />
            <div className="grid gap-2">
              {[1, 2, 3, 4, 5].map((index) => (
                <Bone key={index} className="h-[58px] w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <Bone className="h-3.5 w-40" />
          <Bone className="h-9 w-[140px]" />
        </div>
      </section>
    </main>
  );
}

export function DownloadsSkeleton() {
  return (
    <main className="page">
      <div className="mb-4">
        <Bone className="h-3.5 w-52" />
      </div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(272px,1fr))] gap-4">
        {Array.from({ length: 15 }, (_, index) => (
          <article key={index} className="card flex flex-col overflow-hidden">
            <Bone className="h-[160px] w-full rounded-none" />
            <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-3.5">
              <Bone className="h-4 w-full" />
              <Bone className="mt-1.5 h-3 w-full" />
              <Bone className="mt-2.5 h-3 w-full" />
              <Bone className="mt-1.5 h-3 w-full" />
              <Bone className="mt-1.5 h-3 w-2/3" />
              <div className="mt-auto pt-4">
                <Bone className="h-9 w-full" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export function BillingSkeleton() {
  return (
    <main className="page-mid">
      <section className="card overflow-hidden">
        <div className="grid h-[min(510px,calc(100vh-220px))] grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] max-lg:h-auto max-lg:grid-cols-1">
          <div className="flex min-h-0 flex-col border-r border-border max-lg:border-r-0 max-lg:border-b">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <Bone className="h-3.5 w-12" />
                <Bone className="mt-1.5 h-3 w-36" />
              </div>
              <Bone className="h-9 w-full max-w-[240px]" />
            </div>
            <div className="min-h-0 flex-1 overflow-auto max-lg:max-h-[280px]">
              <TableBones columns={["w-10", "w-36", "w-full", "w-16"]} rows={5} />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3">
              <Bone className="h-9 w-9" />
              <Bone className="h-9 w-9" />
              <Bone className="h-3 w-16" />
              <span className="flex-1" />
              <Bone className="h-9 w-14" />
            </div>
          </div>
          <div className="flex h-full min-h-0 flex-col overflow-hidden px-5 py-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <Bone className="h-3.5 w-24" />
              <Bone className="h-3 w-10" />
            </div>
            <div className="grid gap-2">
              {[1, 2, 3].map((index) => (
                <Bone key={index} className="h-[50px] w-full rounded-lg" />
              ))}
            </div>
            <div className="mt-3">
              <Bone className="mb-2 h-3.5 w-20" />
              <div className="grid grid-cols-2 gap-2">
                <Bone className="h-[50px] w-full rounded-lg" />
                <Bone className="h-[50px] w-full rounded-lg" />
              </div>
            </div>
            <div className="mt-4 flex min-h-0 flex-1 flex-col rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
              <Bone className="h-3.5 w-32" />
              <Bone className="mt-2 h-3 w-full" />
              <div className="mt-auto pt-3">
                <Bone className="h-9 w-full" />
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <Bone className="h-3.5 w-24" />
          <Bone className="h-3.5 w-28" />
          <div className="flex items-center gap-3">
            <Bone className="h-9 w-[120px]" />
            <Bone className="h-9 w-[140px]" />
          </div>
        </div>
      </section>
    </main>
  );
}

export function SettingsSkeleton() {
  return (
    <main className="page-center">
      <section className="card mb-3.5 p-4 pb-5">
        <Bone className="mb-3.5 h-4 w-16" />
        <div className="grid grid-cols-[120px_minmax(0,1fr)_88px] items-center gap-3 border-b border-border py-3 max-sm:grid-cols-1">
          <Bone className="h-3 w-12" />
          <Bone className="h-4 w-40" />
          <Bone className="h-9 w-16 justify-self-end" />
        </div>
        <div className="grid grid-cols-[120px_minmax(0,1fr)_88px] items-center gap-3 py-3 max-sm:grid-cols-1">
          <Bone className="h-3 w-14" />
          <Bone className="h-4 w-16" />
          <Bone className="h-9 w-[76px] justify-self-end" />
        </div>
      </section>
      <section className="card p-4 pb-5">
        <Bone className="mb-3.5 h-4 w-16" />
        <Bone className="mb-1.5 h-3.5 w-24" />
        <Bone className="mb-3.5 h-9 w-full" />
        <div className="flex flex-wrap gap-2">
          <Bone className="h-9 w-20" />
          <Bone className="h-9 w-16" />
          <Bone className="h-9 w-28" />
        </div>
      </section>
    </main>
  );
}
