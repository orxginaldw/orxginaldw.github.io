import { ReactNode, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Coins, Loader2, LogIn, MapPin, Search, Server, Ship, User, Users, X } from "lucide-react";
import { api } from "../api";
import Turnstile from "../Turnstile";
import ImagePreview from "../ImagePreview";
import { enter, fade, leave, modalSpring, rest } from "../motion";

export type ModalId = "server" | "shrine" | "stock";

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

type ServerHit = {
  job_id?: string;
  server_name: string;
  realm_name: string;
  map?: string;
  items?: [string, number][];
};

function ResultRow({ row, onPreview }: { row: ServerHit; onPreview: (src: string) => void }) {
  const realm = realms[row.realm_name];
  const src = row.map && realm ? "/images/" + realm[1] + "/" + row.map + ".png" : null;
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
          <MapPin size={12} strokeWidth={2.25} className="shrink-0" />
          <span className="truncate">{realm ? realm[0] : row.realm_name}</span>
        </div>
        {row.items && row.items.length > 0 && (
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

function ServerFinder({ onClose, onAuth }: { onClose: () => void; onAuth: () => void }) {
  const signedIn = Boolean(localStorage.getItem("token"));
  const [mode, setMode] = useState<"userid" | "username" | "guild" | "merchant">("userid");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [hits, setHits] = useState<ServerHit[]>([]);
  const [preview, setPreview] = useState<string | null>(null);
  const [users, setUsers] = useState(0);
  const [guilds, setGuilds] = useState(0);
  const [merchants, setMerchants] = useState(0);
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    api.searches().then((row) => {
      setUsers(row.users);
      setGuilds(row.guilds);
      setMerchants(row.merchants);
    });
  }, [signedIn]);

  const search = () => {
    if (!signedIn || busy) return;
    setBusy(true);
    setError("");
    setHits([]);
    const body =
      mode === "username"
        ? { username: query, turnstile: token }
        : mode === "guild"
          ? { guild: query, turnstile: token }
          : mode === "merchant"
            ? { merchant: query, turnstile: token }
            : { userId: query, turnstile: token };
    api
      .search(body)
      .then(({ status, body: json }) => {
        setReset((count) => count + 1);
        if (status === 400) {
          setError(json.message);
          return;
        }
        if (status === 402) {
          setError("Not enough credits");
          return;
        }
        if (status === 404) {
          setError("Not Found");
          return;
        }
        window.dispatchEvent(new Event("user-changed"));
        if (mode === "merchant") {
          setHits(json);
          setMerchants((count) => count + 1);
          return;
        }
        if (mode === "guild") {
          setHits(json);
          setGuilds((count) => count + 1);
          return;
        }
        setHits([json]);
        setUsers((count) => count + 1);
      })
      .finally(() => setBusy(false));
  };

  return (
    <>
      <Frame onClose={onClose} className="w-[min(520px,100%)]">
          <div className="modal-head">
            <button type="button" aria-label="Close" className="modal-close" onClick={onClose}>
              <X size={18} />
            </button>
            <div className="eyebrow mb-2">Lookup</div>
            <h2 className="m-0 pr-8 text-[24px] font-bold tracking-[-0.04em]">Server Finder</h2>
          </div>
          <div className="modal-body">
            <div className="segment mb-4 grid-cols-4">
              <button type="button" data-active={mode === "userid"} className="segment-item" onClick={() => setMode("userid")}>
                User ID
              </button>
              <button type="button" data-active={mode === "username"} className="segment-item" onClick={() => setMode("username")}>
                Username
              </button>
              <button type="button" data-active={mode === "guild"} className="segment-item" onClick={() => setMode("guild")}>
                Guild
              </button>
              <button type="button" data-active={mode === "merchant"} className="segment-item" onClick={() => setMode("merchant")}>
                Merchant
              </button>
            </div>
            <label className="label">
              {mode === "username" ? "Roblox Username" : mode === "guild" ? "Deepwoken Guild" : mode === "merchant" ? "Merchant item" : "Roblox User ID"}
            </label>
            <input
              type="text"
              placeholder={mode === "username" ? "Enter username" : mode === "guild" ? "Enter guild name" : mode === "merchant" ? "Enter item name" : "Enter user ID"}
              className="field mb-3"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && search()}
            />
            <div className="mb-4 flex flex-wrap gap-2">
              <span className="kpi inline-flex items-center gap-1.5">
                {mode === "merchant" ? <Ship size={12} strokeWidth={2.25} /> : mode === "guild" ? <Users size={12} strokeWidth={2.25} /> : <User size={12} strokeWidth={2.25} />}
                {mode === "guild" ? "Guilds " + guilds : mode === "merchant" ? "Ships " + merchants : "Users " + users}
              </span>
              <span className="kpi inline-flex items-center gap-1.5">
                <Coins size={12} strokeWidth={2.25} />
                1 credit
              </span>
            </div>
            {signedIn && <Turnstile onToken={setToken} reset={reset} />}
            {error && <p className={"mb-3 text-[13px] " + (error === "Not enough credits" ? "text-[#ed4245]" : "text-muted-foreground")}>{error}</p>}
            {hits.length > 0 && (
              <div className="mb-3">
                {hits.map((row, index) => (
                  <ResultRow key={(row.job_id || row.server_name) + (row.map || "") + index} row={row} onPreview={setPreview} />
                ))}
              </div>
            )}
            {signedIn ? (
              <button type="button" className="btn-dark h-10 w-full" disabled={!token || busy || !query.trim()} onClick={search}>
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
            ) : (
              <button type="button" className="btn-dark h-10 w-full" onClick={onAuth}>
                <LogIn size={15} strokeWidth={2.25} />
                Sign in to search
              </button>
            )}
          </div>
      </Frame>
      <AnimatePresence>{preview && <ImagePreview key={preview} src={preview} title="Map" onClose={() => setPreview(null)} />}</AnimatePresence>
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

export default function Modal({ id, onClose, onAuth }: { id: ModalId; onClose: () => void; onAuth: () => void }) {
  if (id === "shrine") return <ReverseShrine onClose={onClose} />;
  if (id === "stock") return <TraanStock onClose={onClose} />;
  return <ServerFinder onClose={onClose} onAuth={onAuth} />;
}
