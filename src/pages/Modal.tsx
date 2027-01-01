import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Coins, Earth, Gift, Loader2, LogIn, Search, Server, Ship, User as UserIcon, Users, X } from "lucide-react";
import { api, type User } from "../api";
import Icons from "../Icons";
import Turnstile from "../Turnstile";
import Preview from "../Preview";
import { enter, fade, leave, modalSpring, pageTransition, rest } from "../motion";
import Suggestion from "../Suggestion";

const tabSpring = { type: "spring" as const, stiffness: 640, damping: 42, mass: 0.45 };

export type ModalId = "server" | "shrine" | "stock" | "login";

export const modalHrefs: Record<string, ModalId> = {
  "/server": "server",
  "/shrine": "shrine",
  "/stock": "stock",
};

function Frame({ onClose, className, children }: { onClose: () => void; className?: string; children: ReactNode }) {
  return (
    <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={onClose}>
      <motion.div className={"modal " + (className || "")} initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
        {children}
      </motion.div>
    </motion.div>
  );
}

const realms: Record<string, [string, string]> = {
  EtreanLuminant: ["Etrean Luminant", "Etrean"],
  EastLuminant: ["East Luminant", "Eastern"],
  Depths: ["The Depths", "Depths"],
};

type ServerResult = {
  job_id?: string;
  server_name: string;
  realm_name: string;
  map?: string;
  items?: [string, number][];
  seen?: number;
};

type Tab = "userid" | "username" | "guild" | "merchant";

const saved = {
  tab: "userid" as Tab,
  query: { userid: "", username: "", guild: "", merchant: "" },
  error: { user: "", guild: "", merchant: "" },
  results: { user: [] as ServerResult[], guild: [] as ServerResult[], merchant: [] as ServerResult[] },
};

function ResultRow({ row, onPreview }: { row: ServerResult; onPreview: (src: string) => void }) {
  const realm = realms[row.realm_name];
  const src = row.map && realm ? "https://storage.binwoken.sh/images/" + realm[1] + "/" + row.map + ".png" : null;
  return (
    <div className="flex items-center gap-3 border-b border-border py-2.5 last:border-0">
      {src ? (
        <button type="button" className="shrink-0 overflow-hidden rounded-md border-0 bg-transparent p-0" onClick={() => onPreview(src)}>
          <img src={src} alt="" className="h-10 w-auto" />
        </button>
      ) : (
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-[var(--tile-bg)] text-muted-foreground">
          <Server size={16} strokeWidth={2} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-[14px] font-semibold tracking-tight">{row.server_name}</div>
        <div className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[12px] text-muted-foreground">
          <Earth size={12} strokeWidth={2.25} className="shrink-0" />
          <span className="truncate">{realm ? realm[0] : row.realm_name}</span>
          {row.seen !== undefined && <span className="shrink-0">· {Math.floor((Date.now() / 1000 - row.seen) / 60)}m ago</span>}
        </div>
        {row.items && (
          <div className="mt-1.5 flex flex-wrap gap-2">
            {row.items.map(([name, price]) => (
              <span key={name + price} className="inline-flex items-center gap-1 text-[12px] text-muted-foreground">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                  <path d="M12 22.7484C8 22.7484 4.75 19.8784 4.75 16.3484V12.6484C4.75 12.2384 5.09 11.8984 5.5 11.8984C5.91 11.8984 6.25 12.2384 6.25 12.6484C6.25 15.2684 8.72 17.2484 12 17.2484C15.28 17.2484 17.75 15.2684 17.75 12.6484C17.75 12.2384 18.09 11.8984 18.5 11.8984C18.91 11.8984 19.25 12.2384 19.25 12.6484V16.3484C19.25 19.8784 16 22.7484 12 22.7484ZM6.25 16.4584C6.32 19.1084 8.87 21.2484 12 21.2484C15.13 21.2484 17.68 19.1084 17.75 16.4584C16.45 17.8684 14.39 18.7484 12 18.7484C9.61 18.7484 7.56 17.8684 6.25 16.4584Z" fill="currentColor" />
                  <path d="M12 13.75C9.24 13.75 6.75999 12.51 5.54999 10.51C5.02999 9.66 4.75 8.67 4.75 7.65C4.75 5.93 5.52 4.31 6.91 3.09C8.27 1.9 10.08 1.25 12 1.25C13.92 1.25 15.72 1.9 17.09 3.08C18.48 4.31 19.25 5.93 19.25 7.65C19.25 8.67 18.97 9.65 18.45 10.51C17.24 12.51 14.76 13.75 12 13.75ZM12 2.75C10.44 2.75 8.98001 3.27 7.89001 4.23C6.83001 5.15 6.25 6.37 6.25 7.65C6.25 8.4 6.44999 9.1 6.82999 9.73C7.77999 11.29 9.76 12.25 12 12.25C14.24 12.25 16.22 11.28 17.17 9.73C17.56 9.1 17.75 8.4 17.75 7.65C17.75 6.37 17.17 5.15 16.1 4.21C15.01 3.27 13.56 2.75 12 2.75Z" fill="currentColor" />
                  <path d="M12 18.75C7.87 18.75 4.75 16.13 4.75 12.65V7.65C4.75 4.12 8 1.25 12 1.25C13.92 1.25 15.72 1.9 17.09 3.08C18.48 4.31 19.25 5.93 19.25 7.65V12.65C19.25 16.13 16.13 18.75 12 18.75ZM12 2.75C8.83 2.75 6.25 4.95 6.25 7.65V12.65C6.25 15.27 8.72 17.25 12 17.25C15.28 17.25 17.75 15.27 17.75 12.65V7.65C17.75 6.37 17.17 5.15 16.1 4.21C15.01 3.27 13.56 2.75 12 2.75Z" fill="currentColor" />
                </svg>
                {price} Notes
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ServerFinder({ onClose, onAuth, user }: { onClose: () => void; onAuth: () => void; user: User | null }) {
  const key = saved.tab === "guild" || saved.tab === "merchant" ? saved.tab : "user";
  const [tab, setTab] = useState(saved.tab);
  const [query, setQuery] = useState(saved.query[saved.tab]);
  const [error, setError] = useState(saved.error[key]);
  const [results, setResults] = useState(saved.results[key]);
  const [preview, setPreview] = useState<string | null>(null);
  const [users, setUsers] = useState(0);
  const [guilds, setGuilds] = useState(0);
  const [merchants, setMerchants] = useState(0);
  const [found, setFound] = useState({ users: 0, guilds: 0, merchants: 0 });
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [busy, setBusy] = useState(false);
  const [ad, setAd] = useState(false);
  const [until, setUntil] = useState(0);
  const [tip, setTip] = useState<{ left: number; top: number; text: string } | null>(null);
  const tipTimer = useRef(0);
  const [panel, setPanel] = useState(false);
  const [panelQuery, setPanelQuery] = useState("");
  const [occupancy, setOccupancy] = useState<{
    users: { usernames: string[]; missing: number };
    guilds: { names: string[]; missing: number };
    merchants: { items: { name: string; seen: number }[]; ships: number };
  } | null>(null);
  const names = occupancy
    ? tab === "guild"
      ? occupancy.guilds.names
      : tab === "merchant"
        ? occupancy.merchants.items.map((item) => item.name)
        : occupancy.users.usernames
    : [];
  const shown = names.filter((name) => name.toLowerCase().includes(panelQuery.trim().toLowerCase()));
  const visible = shown.slice(0, 75);
  const extra = shown.length - visible.length;

  const goto = (next: Tab) => {
    const nextKey = next === "guild" || next === "merchant" ? next : "user";
    saved.tab = next;
    saved.query[tab] = query;
    setTab(next);
    setQuery(saved.query[next]);
    setError(saved.error[nextKey]);
    setResults(saved.results[nextKey]);
  };

  const fill = (name: string) => {
    const next = tab === "guild" || tab === "merchant" ? tab : "username";
    if (tab !== next) {
      saved.tab = next;
      saved.query[tab] = query;
      setTab(next);
      setError(saved.error.user);
      setResults(saved.results.user);
    }
    saved.query[next] = name;
    setQuery(name);
  };

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("ad") === "1") {
      setAd(true);
      setUntil(0);
      window.history.replaceState(null, "", window.location.pathname);
    }
    if (user) {
      api.cooldown().then((row) => {
        setAd(row.searches);
        setUntil(row.cooldown);
      });
    }
  }, [user?.id]);

  useEffect(() => () => clearTimeout(tipTimer.current), []);

  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      api.searches().then((row) => {
        setUsers(row.users.percent);
        setGuilds(row.guilds.percent);
        setMerchants(row.merchants.ships);
        setFound({ users: row.users.found, guilds: row.guilds.found, merchants: row.merchants.found });
      });
    };
    sync();
    const id = setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      api.occupancy().then((row) => {
        setOccupancy(row);
      });
    };
    sync();
    const id = setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const search = () => {
    if (!user || busy) return;
    setBusy(true);
    const nextKey = tab === "guild" || tab === "merchant" ? tab : "user";
    saved.error[nextKey] = "";
    saved.results[nextKey] = [];
    setError("");
    setResults([]);
    const body =
      tab === "username"
        ? { username: query, turnstile: token }
        : tab === "guild"
          ? { guild: query, turnstile: token }
          : tab === "merchant"
            ? { merchant: query, turnstile: token }
            : { userId: query, turnstile: token };
    api
      .search(body)
      .then(({ status, body: json }) => {
        setReset((count) => count + 1);
        if (status === 400) {
          saved.error[nextKey] = json.message;
          setError(json.message);
          return;
        }
        if (status === 402 || status === 429) {
          return;
        }
        if (status === 404) {
          saved.error[nextKey] = "Not Found";
          setError("Not Found");
          return;
        }
        window.dispatchEvent(new Event("user-changed"));
        const next = tab === "merchant" || tab === "guild" ? json : [json];
        saved.results[nextKey] = next;
        setResults(next);
      })
      .finally(() => {
        setBusy(false);
        api.cooldown().then((row) => {
          setAd(row.searches);
          setUntil(row.cooldown);
        });
      });
  };

  return (
    <>
      <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={onClose}>
        <motion.div
          className="modal !w-fit !max-w-[calc(100vw-2.5rem)] !flex-row p-0"
          initial={enter}
          animate={rest}
          exit={leave}
          transition={modalSpring}
          onClick={(event) => event.stopPropagation()}
        >
          <motion.div className="relative shrink-0 self-stretch overflow-hidden" initial={false} animate={{ width: panel ? 260 : 0 }} transition={pageTransition}>
            <div className="absolute inset-y-0 right-0 flex w-[260px] flex-col border-r border-[var(--glass-border)]">
              <div className="flex shrink-0 flex-col gap-2 border-b border-border px-3 py-3">
                <div className="text-[13px] font-semibold">{tab === "guild" ? "Guilds" : tab === "merchant" ? "Merchants" : "Users"}</div>
                <div className="text-[11px] text-muted-foreground">
                  Fetched <b className="font-semibold text-foreground">{shown.length}</b> of{" "}
                  <b className="font-semibold text-foreground">
                    {occupancy
                      ? tab === "guild"
                        ? names.length + occupancy.guilds.missing
                        : tab === "merchant"
                          ? names.length
                          : names.length + occupancy.users.missing
                      : names.length}
                  </b>
                </div>
                <Suggestion
                  value={panelQuery}
                  names={names}
                  onChange={setPanelQuery}
                  onFill={setPanelQuery}
                  className="field h-8 w-full text-[12px]"
                  wrapClassName="text-[12px]"
                  placeholder="Search"
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-3 py-2">
                {panel && !occupancy ? (
                  <div className="grid place-items-center py-16">
                    <Loader2 size={22} className="animate-spin text-primary" />
                  </div>
                ) : (
                  <>
                    {panel &&
                      tab === "merchant" &&
                      occupancy &&
                      occupancy.merchants.items
                        .filter((item) => item.name.toLowerCase().includes(panelQuery.trim().toLowerCase()))
                        .slice(0, 75)
                        .map((item, index) => (
                          <div key={item.name + index} className="flex items-center gap-2 border-b border-border py-2 text-[12px] last:border-0">
                            <span className="min-w-0 flex-1 truncate font-semibold">{item.name}</span>
                            <span className="shrink-0 text-[11px] text-muted-foreground">{Math.floor((Date.now() / 1000 - item.seen) / 60)}m ago</span>
                            <button type="button" aria-label="Fill search" className="shrink-0 border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground" onClick={() => fill(item.name)}>
                              <ArrowUpRight size={14} strokeWidth={2} />
                            </button>
                          </div>
                        ))}
                    {panel &&
                      tab !== "merchant" &&
                      visible.map((item, index) => (
                        <div key={item + index} className="flex items-center gap-2 border-b border-border py-2 text-[12px] last:border-0">
                          <span className="min-w-0 flex-1 truncate font-semibold">{item}</span>
                          <button type="button" aria-label="Fill search" className="shrink-0 border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground" onClick={() => fill(item)}>
                            <ArrowUpRight size={14} strokeWidth={2} />
                          </button>
                        </div>
                      ))}
                    {panel && occupancy && tab === "guild" && extra + occupancy.guilds.missing > 0 && (
                      <p className="m-0 pt-2 text-[11px] text-muted-foreground">and {extra + occupancy.guilds.missing} more</p>
                    )}
                    {panel && occupancy && tab === "merchant" && extra > 0 && <p className="m-0 pt-2 text-[11px] text-muted-foreground">and {extra} more</p>}
                    {panel && occupancy && tab !== "guild" && tab !== "merchant" && extra + occupancy.users.missing > 0 && (
                      <p className="m-0 pt-2 text-[11px] text-muted-foreground">and {extra + occupancy.users.missing} more</p>
                    )}
                    {panel && (
                      <p className="m-0 pt-1 pb-2 text-[11px] text-muted-foreground">
                        {tab === "guild"
                          ? found.guilds + " total guilds found"
                          : tab === "merchant"
                            ? found.merchants + " total merchants found"
                            : found.users + " total users found"}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
          <div className="flex w-[520px] max-w-[calc(100vw-2.5rem)] shrink-0 flex-col overflow-hidden">
            <div className="modal-head">
              <button type="button" aria-label="Close" className="modal-close" onClick={onClose}>
                <X size={18} />
              </button>
              <div className="eyebrow mb-2">Lookup</div>
              <h2 className="m-0 pr-8 text-[24px] font-bold tracking-[-0.04em]">Server Finder</h2>
            </div>
            <div className="modal-body">
              <div className="segment mb-4 grid-cols-4">
                <button type="button" className={"segment-item relative " + (tab === "userid" ? "text-white" : "")} onClick={() => goto("userid")}>
                  {tab === "userid" && <motion.span layoutId="server-tab" layout="x" className="absolute inset-0 rounded-md bg-[#1878f1]" transition={tabSpring} />}
                  <span className="relative z-[1]">User ID</span>
                </button>
                <button type="button" className={"segment-item relative " + (tab === "username" ? "text-white" : "")} onClick={() => goto("username")}>
                  {tab === "username" && <motion.span layoutId="server-tab" layout="x" className="absolute inset-0 rounded-md bg-[#1878f1]" transition={tabSpring} />}
                  <span className="relative z-[1]">Username</span>
                </button>
                <button type="button" className={"segment-item relative " + (tab === "guild" ? "text-white" : "")} onClick={() => goto("guild")}>
                  {tab === "guild" && <motion.span layoutId="server-tab" layout="x" className="absolute inset-0 rounded-md bg-[#1878f1]" transition={tabSpring} />}
                  <span className="relative z-[1]">Guild</span>
                </button>
                <button type="button" className={"segment-item relative " + (tab === "merchant" ? "text-white" : "")} onClick={() => goto("merchant")}>
                  {tab === "merchant" && <motion.span layoutId="server-tab" layout="x" className="absolute inset-0 rounded-md bg-[#1878f1]" transition={tabSpring} />}
                  <span className="relative z-[1]">Merchant</span>
                </button>
              </div>
              <label className="label">
                {tab === "username" ? "Roblox Username" : tab === "guild" ? "Deepwoken Guild" : tab === "merchant" ? "Merchant item" : "Roblox User ID"}
              </label>
              <Suggestion
                value={query}
                tab={tab}
                names={tab === "userid" ? [] : names}
                onChange={(value) => {
                  saved.query[tab] = value;
                  setQuery(value);
                }}
                onFill={fill}
                onEnter={search}
                className="field"
                wrapClassName="mb-3"
                placeholder={tab === "username" ? "Enter username" : tab === "guild" ? "Enter guild name" : tab === "merchant" ? "Enter item name" : "Enter user ID"}
              />
              <div className="mb-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="kpi hover:text-foreground"
                  onClick={() => {
                    if (panel) {
                      setPanel(false);
                      setPanelQuery("");
                      return;
                    }
                    setPanel(true);
                  }}
                >
                  {panel ? <ChevronRight size={12} strokeWidth={2.25} /> : <ChevronLeft size={12} strokeWidth={2.25} />}
                  {tab === "merchant" ? <Ship size={12} strokeWidth={2.25} /> : tab === "guild" ? <Users size={12} strokeWidth={2.25} /> : <UserIcon size={12} strokeWidth={2.25} />}
                  {tab === "guild" ? "Guilds " + guilds + "%" : tab === "merchant" ? "Ships " + merchants : "Users " + users + "%"}
                </button>
                <span
                  className="kpi inline-flex items-center gap-1.5"
                  onMouseEnter={(event) => {
                    if (!user) return;
                    clearTimeout(tipTimer.current);
                    const box = event.currentTarget.getBoundingClientRect();
                    const next = {
                      left: box.left + box.width / 2,
                      top: box.top - 8,
                      text: user.credits + " credits",
                    };
                    tipTimer.current = window.setTimeout(() => setTip(next), 500);
                  }}
                  onMouseLeave={() => {
                    clearTimeout(tipTimer.current);
                    setTip(null);
                  }}
                >
                  <Coins size={12} strokeWidth={2.25} />
                  1 credit
                </span>
                {ad && (
                  <span className="kpi inline-flex items-center gap-1.5">
                    <Gift size={12} strokeWidth={2.25} />
                    1 free
                  </span>
                )}
              </div>
              {user && <Turnstile onToken={setToken} reset={reset} />}
              {error && <p className="mb-3 text-[13px] text-muted-foreground">{error}</p>}
              {results.length > 0 && (
                <div className="mb-3">
                  {results.map((row, index) => (
                    <ResultRow key={(row.job_id || row.server_name) + (row.map || "") + index} row={row} onPreview={setPreview} />
                  ))}
                </div>
              )}
              {user ? (
                <div className="flex gap-2">
                  <button type="button" className="btn-dark h-10 min-w-0 flex-1" disabled={!token || busy || !query.trim() || (!ad && user.credits < 1)} onClick={search}>
                    {busy ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 size={16} className="animate-spin" />
                        Searching
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Search size={16} strokeWidth={2.25} />
                        Search
                      </span>
                    )}
                  </button>
                  <span
                    className="shrink-0"
                    onMouseEnter={(event) => {
                      clearTimeout(tipTimer.current);
                      const left = until - Math.floor(Date.now() / 1000);
                      const box = event.currentTarget.getBoundingClientRect();
                      const next = {
                        left: box.left + box.width / 2,
                        top: box.top - 8,
                        text: left > 0 ? "Free search in " + Math.ceil(left / 60) + "m" : ad ? "1 free search left" : "Watch ad for 1 free search",
                      };
                      tipTimer.current = window.setTimeout(() => setTip(next), 500);
                    }}
                    onMouseLeave={() => {
                      clearTimeout(tipTimer.current);
                      setTip(null);
                    }}
                  >
                    <button
                      type="button"
                      className="btn-dark h-10 w-12"
                      disabled={until > Date.now() / 1000 || ad}
                      onClick={() => api.unlock().then((row) => { location.href = row.url })}
                    >
                      <span className="grid h-[18px] w-[18px] place-items-center">
                        <Icons name="linkvertise" />
                      </span>
                    </button>
                  </span>
                  {createPortal(
                    <AnimatePresence>
                      {tip && (
                        <motion.span
                          key="tip"
                          className="tip pointer-events-none fixed z-[500] -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-[var(--glass-border)] bg-[var(--drop-bg)] px-2.5 py-1.5 text-[11px] font-medium text-foreground shadow-[var(--shadow)]"
                          style={{ left: tip.left, top: tip.top }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                        >
                          {tip.text}
                        </motion.span>
                      )}
                    </AnimatePresence>,
                    document.body,
                  )}
                </div>
              ) : (
                <button type="button" className="btn-dark h-10 w-full" onClick={onAuth}>
                  <LogIn size={15} strokeWidth={2.25} />
                  Login to search
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
      <AnimatePresence>{preview && <Preview key={preview} src={preview} title="Map" onClose={() => setPreview(null)} />}</AnimatePresence>
    </>
  );
}

function ReverseShrine({ onClose }: { onClose: () => void }) {
  const [paste, setPaste] = useState("");
  const [result, setResult] = useState("");
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [busy, setBusy] = useState(false);

  const submit = () => {
    if (!token || busy) return;
    setBusy(true);
    setResult("");
    api
      .shrine({ build: paste, turnstile: token })
      .then(({ status, body }) => {
        setReset((count) => count + 1);
        if (status === 400) {
          setResult(body.message);
          return;
        }
        if (status === 404) {
          setResult(body.message);
          return;
        }
        setResult(
          Object.entries(body.data)
            .filter(([, value]) => value)
            .map(([code, value]) => value + " " + code)
            .join("\n"),
        );
      })
      .finally(() => setBusy(false));
  };

  return (
    <Frame onClose={onClose}>
      <div className="modal-head">
        <button type="button" aria-label="Close" className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>
        <div className="eyebrow mb-2">Compute</div>
        <h2 className="m-0 pr-8 text-[24px] font-bold tracking-[-0.04em]">Reverse Shrine</h2>
      </div>
      <div className="modal-body">
        <label className="label">Character export</label>
        <textarea
          placeholder="Paste export"
          className="field mb-4 min-h-[180px] w-full resize-y py-3 font-mono text-[12px] leading-[1.5]"
          value={paste}
          onChange={(event) => setPaste(event.target.value)}
        />
        <Turnstile onToken={setToken} reset={reset} />
        {!busy && result && <p className="glass-soft mb-3 whitespace-pre-wrap rounded-xl px-3.5 py-3 font-mono text-[13px] text-muted-foreground">{result}</p>}
        <button type="button" className="btn-dark h-10 w-full" disabled={!token || busy || !paste.trim()} onClick={submit}>
          {busy ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" />
              Reversing
            </span>
          ) : (
            "Reverse"
          )}
        </button>
      </div>
    </Frame>
  );
}

function TraanStock({ onClose }: { onClose: () => void }) {
  const [age, setAge] = useState(0);
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    api.stock().then((doc) => {
      setAge(doc.age);
      setItems(doc.stock);
    });
  }, []);

  const updated =
    age > 0
      ? new Date(age * 1000).toLocaleString("en-US", {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        })
      : "";

  return (
    <Frame onClose={onClose}>
      <div className="modal-head">
        <button type="button" aria-label="Close" className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>
        <div className="eyebrow mb-2">API</div>
        <h2 className="m-0 pr-8 text-[24px] font-bold tracking-[-0.04em]">Traan Stock</h2>
        {updated && <p className="m-0 mt-1 text-[13px] text-muted-foreground">Updated {updated}</p>}
      </div>
      <div className="modal-body">
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {items.map((item) => (
            <li key={item} className="glass-soft rounded-xl px-3.5 py-3 text-[14px] font-medium">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Frame>
  );
}

function Login({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const finish = () => {
    onClose();
    navigate("/dashboard");
    window.dispatchEvent(new Event("user-changed"));
  };

  const submit = () => {
    if (!token) return;
    api.login({ email, turnstile: token }).then((row) => {
      if (row.message) {
        setError(row.message);
        setReset((count) => count + 1);
        return;
      }
      setChallenge(row.challenge!);
      setWait(30);
      setError("");
    });
  };

  const submitOtp = () => {
    api.otp({ challenge, code }).then((row) => {
      if (row.message) {
        setError(row.message);
        return;
      }
      finish();
    });
  };

  const resendOtp = () => {
    if (wait) return;
    api.resend({ challenge }).then((row) => {
      if (row.message) {
        setError(row.message);
        return;
      }
      setChallenge(row.challenge!);
      setCode("");
      setWait(30);
      setError("");
    });
  };

  return (
    <Frame onClose={onClose} className="w-[min(420px,100%)]">
      <div className="modal-head">
        <button type="button" aria-label="Close" className="modal-close" onClick={onClose}>
          <X size={18} />
        </button>
        <div className="eyebrow mb-2">Account</div>
        <h2 className="m-0 pr-8 text-[24px] font-bold tracking-[-0.04em]">{challenge ? "Enter code" : "Login"}</h2>
        {challenge ? (
          <p className="m-0 mt-1 text-[13px] text-muted-foreground">We sent a login code to {email}</p>
        ) : (
          <p className="m-0 mt-1 text-[13px] text-muted-foreground">Use your email to login or create an account</p>
        )}
      </div>
      <div className="modal-body">
        {challenge ? (
          <>
            <div className="mb-4">
              <label htmlFor="otp" className="label">
                Login code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="6-digit code"
                className={"field" + (error === "Incorrect code" ? " !border-[#ed4245]" : "")}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setError("");
                }}
                onKeyDown={(event) => event.key === "Enter" && submitOtp()}
              />
              {error && <div className="mt-1.5 text-[13px] text-[#ed4245]">{error}</div>}
            </div>
            <button type="button" className="btn-dark mt-1 h-10 w-full" disabled={code.trim().length < 6} onClick={submitOtp}>
              <LogIn size={15} strokeWidth={2.25} />
              Verify
            </button>
            <button type="button" className="btn-ghost mt-2 h-10 w-full" disabled={wait > 0} onClick={resendOtp}>
              {wait ? "Resend in " + wait + "s" : "Resend code"}
            </button>
          </>
        ) : (
          <>
            <div className="mb-4">
              <label htmlFor="email" className="label">
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                className="field"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                onKeyDown={(event) => event.key === "Enter" && submit()}
              />
            </div>
              <Turnstile onToken={setToken} reset={reset} />
            {error && <div className="mb-3 text-[13px] text-[#ed4245]">{error}</div>}
            <button type="button" className="btn-dark mt-1 h-10 w-full" disabled={!token || !email.trim()} onClick={submit}>
              <LogIn size={15} strokeWidth={2.25} />
              Continue
            </button>
          </>
        )}
      </div>
    </Frame>
  );
}

export default function Modal({ id, onClose, onAuth, user }: { id: ModalId; onClose: () => void; onAuth: () => void; user: User | null }) {
  if (id === "login") return <Login onClose={onClose} />;
  if (id === "shrine") return <ReverseShrine onClose={onClose} />;
  if (id === "stock") return <TraanStock onClose={onClose} />;
  return <ServerFinder onClose={onClose} onAuth={onAuth} user={user} />;
}
