import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ChevronLeft, ChevronRight, Coins, Gift, Lock, LogIn } from "lucide-react";
import { api, Usage, User } from "../api";
import Icons from "../Icons";
import { BillingSkeleton } from "../skeletons";

const products = [
  { credits: 100, price: "€1" },
  { credits: 500, price: "€5" },
  { credits: 1000, price: "€10" },
];

export default function BillingPage() {
  const { user, openAuth, loaded } = useOutletContext<{ user: User | null; openAuth: () => void; loaded: boolean }>();
  const [usage, setUsage] = useState<Usage[] | null>(null);
  const [pick, setPick] = useState(500);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [busy, setBusy] = useState(false);
  const [watched, setWatched] = useState(0);
  const [until, setUntil] = useState(0);

  useEffect(() => {
    if (!loaded || !user) return;
    setUsage(null);
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      Promise.all([api.usage(), api.watched()]).then(([rows, earn]) => {
        setUsage(rows);
        setWatched(earn.watched);
        setUntil(earn.cooldown);
      });
    };
    sync();
    const id = setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [loaded, user?.id]);

  if (!loaded || (user && !usage)) return <BillingSkeleton />;

  if (!user) {
    return (
      <main className="page-center text-center">
        <h2 className="m-0 text-xl font-bold tracking-tight">Login to view billing</h2>
        <p className="m-0 mt-2 text-sm text-muted-foreground">Credits and usage need an account.</p>
        <button type="button" className="btn-dark mt-5" onClick={() => openAuth()}>
          <LogIn size={15} strokeWidth={2.25} />
          Login
        </button>
      </main>
    );
  }

  const product = products.find((row) => row.credits === pick)!;
  const rowsAll = usage.filter((row) => row.amount);
  const shown = rowsAll.filter((row) => row.description.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(shown.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = shown.slice(start, start + perPage);
  const from = shown.length ? start + 1 : 0;
  const to = Math.min(start + perPage, shown.length);

  return (
    <main className="page-mid">
      <section className="card overflow-hidden">
        <div className="grid h-[min(420px,calc(100vh-220px))] grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] max-lg:h-auto max-lg:grid-cols-1">
          <div className="flex min-h-0 flex-col border-r border-border max-lg:border-r-0 max-lg:border-b">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border px-5 py-4">
              <div>
                <div className="text-[13px] font-semibold">Usage</div>
                <div className="mt-0.5 text-[12px] text-muted-foreground">
                  Showing <b className="font-semibold text-foreground">{shown.length}</b> of{" "}
                  <b className="font-semibold text-foreground">{rowsAll.length}</b> charges
                </div>
              </div>
              <input
                type="text"
                placeholder="Search by description"
                autoComplete="off"
                spellCheck={false}
                className="field h-9 w-full max-w-[240px]"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="min-h-0 flex-1 overflow-auto max-lg:max-h-[280px]">
              {rows.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-muted-foreground">No charges yet.</div>
              ) : (
                <table className="data-table table-fixed">
                  <thead>
                    <tr>
                      <th className="w-12">#</th>
                      <th className="w-40 max-sm:w-28">Date</th>
                      <th>Description</th>
                      <th className="w-24">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={row.description + row.created + i}>
                        <td className="font-mono text-[13px] text-muted-foreground">{start + i + 1}</td>
                        <td className="truncate font-mono text-[13px]">{new Date(row.created * 1000).toLocaleString()}</td>
                        <td className="truncate font-semibold">{row.description}</td>
                        <td className="font-mono text-[13px]">{row.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3 text-[12px] text-muted-foreground">
              <button type="button" aria-label="Previous page" disabled={current <= 1} className="pager-btn" onClick={() => setPage(current - 1)}>
                <ChevronLeft size={16} />
              </button>
              <button type="button" aria-label="Next page" disabled={current >= pages} className="pager-btn" onClick={() => setPage(current + 1)}>
                <ChevronRight size={16} />
              </button>
              <span>
                {from}-{to} / {shown.length}
              </span>
              <span className="flex-1" />
              <select
                className="field !h-9 !w-auto"
                value={perPage}
                onChange={(event) => {
                  setPerPage(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
          <div className="flex h-full flex-col px-5 py-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="text-[13px] font-semibold">Buy credits</div>
              <div className="inline-flex items-center gap-1 text-[12px] tabular-nums text-muted-foreground">
                <Coins size={12} strokeWidth={2.25} />
                {user.credits}
              </div>
            </div>
            <div className="grid gap-2">
              {products.map((row) => {
                const active = row.credits === pick;
                return (
                  <button
                    key={row.credits}
                    type="button"
                    className={
                      "flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-left " +
                      (active ? "border-primary bg-[oklch(var(--primary)/0.1)]" : "border-border bg-[var(--empty-bg)] hover:bg-[var(--card-hover-bg)]")
                    }
                    onClick={() => setPick(row.credits)}
                  >
                    <div className="truncate text-[13px] font-semibold tabular-nums">{row.credits} credits</div>
                    <div className={"inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold " + (active ? "text-primary" : "text-foreground")}>
                      <Coins size={13} strokeWidth={2.25} />
                      {row.price}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex min-h-0 flex-1 flex-col rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
              <div className="text-[13px] font-semibold">Earn free credits</div>
              <div className="mt-1 text-[12px] text-muted-foreground">Watch 5 ads, then claim 5 credits. 1 day cooldown.</div>
              <div className="mt-auto pt-3">
                <button
                  type="button"
                  className="btn-dark h-9 w-full text-[13px]"
                  disabled={watched < 5 && until > Date.now() / 1000}
                  onClick={() => {
                    if (watched >= 5) {
                      api.reward().then(() => {
                        window.dispatchEvent(new Event("user-changed"));
                        Promise.all([api.usage(), api.watched()]).then(([rows, earn]) => {
                          setUsage(rows);
                          setWatched(earn.watched);
                          setUntil(earn.cooldown);
                        });
                      });
                      return;
                    }
                    api.earn().then((row) => {
                      location.href = row.url;
                    });
                  }}
                >
                  {watched >= 5 ? (
                    <span className="inline-flex items-center gap-2">
                      <Gift size={15} strokeWidth={2.25} />
                      Claim 5 credits
                    </span>
                  ) : until > Date.now() / 1000 ? (
                    <span className="inline-flex items-center gap-2">
                      <Lock size={15} strokeWidth={2.25} />
                      Available in {Math.ceil((until - Date.now() / 1000) / 3600)}h
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      <span className="grid h-[18px] w-[18px] place-items-center">
                        <Icons name="linkvertise" />
                      </span>
                      Watch ad {watched + 1}/5
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <div className="min-w-0 text-[13px] font-semibold tabular-nums text-foreground">{product.credits} credits · {product.price}</div>
          <div className="inline-flex items-center gap-1.5 text-[12px] text-muted-foreground opacity-70 select-none pointer-events-none max-sm:hidden">
            <span className="h-3.5 w-[7px]">
              <Icons name="btcpay" />
            </span>
            <span>
              Powered by <span className="font-semibold text-foreground/75">BTCPay</span>
            </span>
          </div>
          <button
            type="button"
            className="btn-dark h-11 min-w-[168px] text-[14px]"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              api.buy({ credits: product.credits }).then((item) => (location.href = item.url));
            }}
          >
            <Coins size={15} strokeWidth={2.25} />
            {busy ? "Opening…" : "Buy " + product.price}
          </button>
        </div>
      </section>
    </main>
  );
}
