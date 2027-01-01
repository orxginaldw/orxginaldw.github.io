import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Coins, Gift, Lock, LogIn, X } from "lucide-react";
import { api, Usage, User } from "../api";
import Icons from "../Icons";
import Turnstile from "../Turnstile";
import { enter, fade, leave, modalSpring, rest } from "../motion";
import { BillingSkeleton } from "../skeletons";

const products = [
  { credits: 100, price: "€1" },
  { credits: 500, price: "€5" },
  { credits: 1000, price: "€10" },
];

const resellers = [
  { image: "birdshop", name: "Birdshop", href: "https://www.birdshop.store/products/binwoken-credits" },
  { image: "vsksbloodlines", name: "Vsk's Bloodlines", href: "https://vsk-s-bloodlines-market.mysellauth.com/product/binwoken-credits" },
];

export default function BillingPage() {
  const { user, openAuth, loaded } = useOutletContext<{ user: User | null; openAuth: () => void; loaded: boolean }>();
  const [usage, setUsage] = useState<Usage[] | null>(null);
  const [pick, setPick] = useState(500);
  const [shop, setShop] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [busy, setBusy] = useState(false);
  const [watched, setWatched] = useState(0);
  const [until, setUntil] = useState(0);
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);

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
        <div className="grid h-[min(510px,calc(100vh-220px))] grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] max-lg:h-auto max-lg:grid-cols-1">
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
          <div className="flex h-full min-h-0 flex-col overflow-hidden px-5 py-5">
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
                    onClick={() => {
                      setPick(row.credits);
                      if (row.credits === 100 && shop === resellers[0].href) setShop("");
                    }}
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
            <div className="mt-3">
              <div className="mb-2 text-[13px] font-semibold">Resellers</div>
              <div className="grid grid-cols-2 gap-2">
                {resellers.map((reseller) => {
                  const active = shop === reseller.href;
                  const off = pick === 100 && reseller.image === "birdshop";
                  return (
                    <button
                      key={reseller.image}
                      type="button"
                      disabled={off}
                      className={
                        "flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left " +
                        (off ? "opacity-50 " : "") +
                        (active ? "border-primary bg-[oklch(var(--primary)/0.1)]" : "border-border bg-[var(--empty-bg)] hover:bg-[var(--card-hover-bg)]")
                      }
                      onClick={() => setShop(active ? "" : reseller.href)}
                    >
                      <img src={"/images/" + reseller.image + ".png"} width={22} height={22} alt="" className="rounded-[5px] object-cover" />
                      <div className="truncate text-[13px] font-semibold">{reseller.name}</div>
                    </button>
                  );
                })}
              </div>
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
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn-ghost h-11 min-w-[120px] text-[14px]"
              onClick={() => {
                setOpen(true);
                setToken("");
                setSent(false);
              }}
            >
              <span className="grid h-[15px] w-5 place-items-center">
                <Icons name="rewarble" />
              </span>
              Redeem
            </button>
            <button
              type="button"
              className="btn-dark h-11 min-w-[168px] text-[14px]"
              disabled={busy}
              onClick={() => {
                if (shop) {
                  location.href = shop;
                  return;
                }
                setBusy(true);
                api.buy({ credits: product.credits }).then((item) => (location.href = item.url));
              }}
            >
              <Coins size={15} strokeWidth={2.25} />
              {busy ? "Opening…" : "Buy " + product.price}
            </button>
          </div>
        </div>
      </section>
      <AnimatePresence>
        {open && (
          <motion.div key="gift" className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setOpen(false)}>
            <motion.div className="modal w-[min(420px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
              <div className="modal-head">
                <button type="button" aria-label="Close" className="modal-close" onClick={() => setOpen(false)}>
                  <X size={18} />
                </button>
                <div className="eyebrow mb-2">Billing</div>
                <h2 className="m-0 flex items-center gap-2 pr-8 text-[24px] font-bold tracking-[-0.04em]">
                  <span className="grid h-6 w-8 place-items-center text-foreground">
                    <Icons name="rewarble" />
                  </span>
                  Gift card
                </h2>
                <p className="m-0 mt-1 text-[13px] text-muted-foreground">Buy a <a href="https://rewarble.com/brands/revolut" target="_blank" rel="noreferrer" className="text-primary underline">Rewarble</a> Revolut gift card on G2A. Put the code here. €1 is 100 credits. It can take up to 24-48 hours.</p>
              </div>
              <div className="modal-body">
                <label htmlFor="code" className="label">
                  Gift card code
                </label>
                <input
                  id="code"
                  type="text"
                  placeholder="Enter code"
                  autoComplete="off"
                  spellCheck={false}
                  className="field mb-3"
                  value={code}
                  onChange={(event) => {
                    setCode(event.target.value);
                    setSent(false);
                  }}
                  onKeyDown={(event) => event.key === "Enter" && token && code.trim() && api.rewarble({ code, turnstile: token }).then((row) => {
                    setReset((count) => count + 1);
                    if (row.message) return;
                    setSent(true);
                    setCode("");
                  })}
                />
                {sent && <p className="mb-3 text-[13px] text-muted-foreground">Code received.</p>}
                <Turnstile onToken={setToken} reset={reset} />
                <button
                  type="button"
                  className="btn-dark h-10 w-full"
                  disabled={!token || !code.trim()}
                  onClick={() => api.rewarble({ code, turnstile: token }).then((row) => {
                    setReset((count) => count + 1);
                    if (row.message) return;
                    setSent(true);
                    setCode("");
                  })}
                >
                  Submit
                </button>
                <a
                  href="https://www.g2a.com/search?query=Revolut"
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost mt-3 h-10 w-full hover:no-underline"
                >
                  <span className="grid h-4 w-4 place-items-center">
                    <Icons name="g2a" />
                  </span>
                  Buy on G2A
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
