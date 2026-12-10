import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ChevronLeft, ChevronRight, Coins, LogIn } from "lucide-react";
import { api, Usage, User } from "../api";

export default function BillingPage() {
  const { user, setUser, openAuth } = useOutletContext<{ user: User | null; setUser: (user: User) => void; openAuth: (mode: "signin" | "signup") => void }>();
  const [usage, setUsage] = useState<Usage[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const rowsAll = usage.filter((row) => row.amount);
  const shown = rowsAll.filter((row) => row.description.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(shown.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = shown.slice(start, start + perPage);
  const from = shown.length ? start + 1 : 0;
  const to = Math.min(start + perPage, shown.length);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      api.me().then(setUser);
      api.usage().then(setUsage);
    };
    sync();
    const id = setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!user) {
    return (
      <main className="page-center text-center">
        <h2 className="m-0 text-xl font-bold tracking-tight">Sign in to view billing</h2>
        <p className="m-0 mt-2 text-sm text-muted-foreground">Credits and usage need an account.</p>
        <button type="button" className="btn-dark mt-5" onClick={() => openAuth("signin")}>
          <LogIn size={15} strokeWidth={2.25} />
          Sign in
        </button>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="card mb-4 p-5">
        <div className="mb-3 text-[15px] font-semibold tracking-tight">Credits</div>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-3xl font-bold tracking-tight">
              <Coins size={22} strokeWidth={2.25} className="text-primary" />
              {user.credits}
            </div>
            <div className="text-xs text-muted-foreground">Available balance</div>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <a href="https://discord.gg/RzGnytNDRR" target="_blank" rel="noopener" className="btn-dark hover:no-underline">
              Buy credits
            </a>
            <span className="cursor-default text-xs text-muted-foreground" title="677474877904519178">
              dm @orxginaldw
            </span>
          </div>
        </div>
      </section>
      <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
        <p className="m-0 text-sm text-muted-foreground">
          Showing <b className="font-semibold text-foreground">{shown.length}</b> of <b className="font-semibold text-foreground">{rowsAll.length}</b> charges
        </p>
        <input
          type="text"
          placeholder="Search by description"
          autoComplete="off"
          spellCheck={false}
          className="field h-9 w-full max-w-[320px]"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
        />
      </div>
      <div className="card overflow-hidden">
        <table className="data-table table-fixed">
          <thead>
            <tr>
              <th className="w-16">#</th>
              <th className="w-48 max-sm:w-36">Date</th>
              <th>Description</th>
              <th className="w-28">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.description + row.created + index}>
                <td className="font-mono text-[13px] text-muted-foreground">{start + index + 1}</td>
                <td className="truncate font-mono text-[13px]">{new Date(row.created * 1000).toLocaleString()}</td>
                <td className="truncate font-semibold">{row.description}</td>
                <td className="font-mono text-[13px]">{row.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button type="button" aria-label="Previous page" disabled={current <= 1} className="pager-btn" onClick={() => setPage(current - 1)}>
          <ChevronLeft size={16} />
        </button>
        <button type="button" aria-label="Next page" disabled={current >= pages} className="pager-btn" onClick={() => setPage(current + 1)}>
          <ChevronRight size={16} />
        </button>
        Page {current} of {pages} ({from} - {to} of {shown.length} total items)
        <span className="flex-1" />
        Items per page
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
    </main>
  );
}
