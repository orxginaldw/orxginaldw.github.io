import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight, Coins, Loader2, MoreHorizontal, Play, Plus, Save, Search, Square, Trash2, X } from "lucide-react";
import { api, Instance, User } from "../api";
import { enter, fade, leave, modalSpring, rest } from "../motion";

const menuItemClass = "block w-full px-3 py-2 text-left text-sm hover:bg-card-hover disabled:pointer-events-none disabled:opacity-45";

function CheckBox({ checked, onChange }: { checked: boolean; onChange?: (checked: boolean) => void }) {
  return (
    <label className={"inline-grid place-items-center " + (onChange ? "cursor-pointer" : "pointer-events-none")}>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(event) => onChange?.(event.target.checked)} readOnly={!onChange} />
      <span className={"relative inline-block h-[18px] w-[18px] rounded border transition-colors duration-[110ms] " + (checked ? "border-primary bg-primary" : "border-border bg-secondary")}>
        <svg viewBox="0 0 16 16" className="absolute inset-0 m-auto h-4 w-4 fill-none stroke-white stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
          <path
            d="M3.5 8.5 6.5 11.5 12.5 4.5"
            style={{
              strokeDasharray: "16px",
              strokeDashoffset: checked ? 0 : "16px",
              transition: "stroke-dashoffset .22s ease",
              transitionDelay: checked ? ".06s" : "0s",
            }}
          />
        </svg>
      </span>
    </label>
  );
}

export default function InstancesPage() {
  const navigate = useNavigate();
  const { loaded, user } = useOutletContext<{ loaded: boolean; user: User | null }>();
  const [instances, setInstances] = useState<Instance[] | null>(null);
  const [active, setActive] = useState(window.location.hash.slice(1) || "");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState("");
  const [menu, setMenu] = useState("");
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
  const [checked, setChecked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [url, setUrl] = useState("");
  const [users, setUsers] = useState<string[]>([]);
  const [guilds, setGuilds] = useState<string[]>([]);
  const [merchants, setMerchants] = useState<string[]>([]);
  const [userInput, setUserInput] = useState("");
  const [guildInput, setGuildInput] = useState("");
  const [merchantInput, setMerchantInput] = useState("");
  const [urlError, setUrlError] = useState("");
  const actionsRef = useRef<HTMLDivElement>(null);
  const list = instances || [];
  const selected = list.find((row) => String(row.id) === active);

  const row = list.find((item) => String(item.id) === menu);
  const shown = list.filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(shown.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = shown.slice(start, start + perPage);
  const from = shown.length ? start + 1 : 0;
  const to = Math.min(start + perPage, shown.length);

  useEffect(() => {
    if (!loaded) return;
    if (!user) {
      setInstances([]);
      return;
    }
    setInstances(null);
    api.instances().then(setInstances);
  }, [loaded, user?.id]);

  useEffect(() => {
    if (menu !== "actions") return;
    const onPointer = (event: MouseEvent) => {
      if (!actionsRef.current?.contains(event.target as Node)) setMenu("");
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, [menu]);


  useEffect(() => {
    if (!selected) return;
    setUrl(selected.url);
    setUsers(selected.users.map((user) => user.id));
    setGuilds(selected.guilds);
    setMerchants(selected.merchants);
    setUserInput("");
    setGuildInput("");
    setMerchantInput("");
    setUrlError("");
  }, [selected?.id]);

  const dirty =
    !!selected &&
    (url.trim() !== selected.url ||
      JSON.stringify(users) !== JSON.stringify(selected.users.map((user) => user.id)) ||
      JSON.stringify(guilds) !== JSON.stringify(selected.guilds) ||
      JSON.stringify(merchants) !== JSON.stringify(selected.merchants));

  const save = () => {
    if (!instances || !selected) return;
    const body = { url: url.trim(), users, guilds, merchants };
    api.editInstance(selected.id, body).then((row) => {
      if (row.message) {
        setUrlError(row.message);
        return;
      }
      setUrlError("");
      setInstances(
        instances.map((item) =>
          item.id === selected.id
            ? {
                ...item,
                url: body.url,
                users: body.users.map((id) => selected.users.find((user) => user.id === id) || { id, username: id, thumbnail: "" }),
                guilds: body.guilds,
                merchants: body.merchants,
              }
            : item,
        ),
      );
    });
  };

  if (selected && instances) {
    return (
      <>
        <main className="page-mid">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <a href="/instances" className="text-sm text-muted-foreground hover:text-foreground hover:no-underline" onClick={() => setActive("")}>
              ← Instances
            </a>
            <div className="relative" ref={actionsRef}>
              <button type="button" className="btn-ghost" onClick={() => setMenu(menu === "actions" ? "" : "actions")}>
                Actions
                <ChevronDown size={14} strokeWidth={2.25} className={"shrink-0 transition-transform duration-150 ease-out " + (menu === "actions" ? "rotate-180" : "")} />
              </button>
              {menu === "actions" && (
                <div className="drop min-w-[140px] py-1">
                  <button
                    type="button"
                    className={menuItemClass}
                    disabled={selected.state === "Running"}
                    onClick={() => {
                      api.startInstance(selected.id).then((row) => {
                        setMenu("");
                        if (row.message) {
                          setError(row.message);
                          return;
                        }
                        setInstances(instances.map((item) => (item.id === selected.id ? { ...item, state: "Running" } : item)));
                        window.dispatchEvent(new Event("user-changed"));
                      });
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Play size={14} strokeWidth={2.25} />
                      Start
                    </span>
                  </button>
                  <button
                    type="button"
                    className={menuItemClass}
                    disabled={selected.state !== "Running"}
                    onClick={() => {
                      api.stopInstance(selected.id).then(() => {
                        setInstances(instances.map((item) => (item.id === selected.id ? { ...item, state: "Stopped" } : item)));
                        setMenu("");
                        window.dispatchEvent(new Event("user-changed"));
                      });
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Square size={14} strokeWidth={2.25} />
                      Stop
                    </span>
                  </button>
                  <button type="button" className={menuItemClass + " text-[#ed4245]"} disabled={selected.state === "Running"} onClick={() => setDeleteOpen(true)}>
                    <span className="inline-flex items-center gap-2">
                      <Trash2 size={14} strokeWidth={2.25} />
                      Delete
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
          <section className="card overflow-hidden">
            <div className="grid grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] max-lg:grid-cols-1">
              <div className="border-r border-border px-5 py-5 max-lg:border-r-0 max-lg:border-b">
                <div className="mb-5">
                  <label htmlFor="edit-url" className="label">
                    Webhook URL
                  </label>
                  <input
                    id="edit-url"
                    type="url"
                    value={url}
                    onChange={(event) => {
                      setUrl(event.target.value);
                      setUrlError("");
                    }}
                    className={"field" + (urlError ? " border-[#ed4245]" : "")}
                  />
                  {urlError && <div className="mt-1.5 text-sm text-[#ed4245]">{urlError}</div>}
                </div>
                <div className="border-t border-border pt-5">
                  <div className="mb-4 text-[13px] font-semibold">Targets</div>
                  <div className="grid gap-0 divide-y divide-border">
                    <div className="pb-4">
                      <label htmlFor="user-id" className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-semibold">
                        <span>User ID</span>
                        <span className="font-normal text-muted-foreground">
                          {users.length} / {selected.slots}
                        </span>
                      </label>
                      <div className="mb-2 flex gap-2">
                        <input
                          id="user-id"
                          type="text"
                          inputMode="numeric"
                          placeholder="Enter user ID"
                          value={userInput}
                          onChange={(event) => setUserInput(event.target.value.replace(/[^0-9]/g, ""))}
                          className="field h-9 min-w-0 flex-1"
                        />
                        <button
                          type="button"
                          aria-label="Add"
                          className="icon-btn-dark"
                          disabled={!userInput.trim() || users.length >= selected.slots}
                          onClick={() => {
                            setUsers([...users, userInput]);
                            setUserInput("");
                          }}
                        >
                          <Plus size={16} strokeWidth={2.25} />
                        </button>
                      </div>
                      {users.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {users.map((userId) => {
                            const user = selected.users.find((row) => row.id === userId);
                            return (
                              <span key={userId} className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-md border border-border bg-[var(--chip-bg)] pl-1.5 pr-1 font-mono text-[12px] text-foreground">
                                {user?.thumbnail ? <img src={user.thumbnail} alt="" className="h-5 w-5 shrink-0 rounded-full" /> : null}
                                <span className="min-w-0 truncate">{user?.username || userId}</span>
                                <button type="button" aria-label="Remove" className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-[oklch(58%_0.2_25_/_0.1)] hover:text-[#ed4245]" onClick={() => setUsers(users.filter((current) => current !== userId))}>
                                  <X size={12} strokeWidth={2.5} />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="py-4">
                      <label htmlFor="guild-name" className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-semibold">
                        <span>Guild name</span>
                        <span className="font-normal text-muted-foreground">
                          {guilds.length} / {selected.slots}
                        </span>
                      </label>
                      <div className="mb-2 flex gap-2">
                        <input
                          id="guild-name"
                          type="text"
                          placeholder="Enter guild name"
                          value={guildInput}
                          onChange={(event) => setGuildInput(event.target.value)}
                          className="field h-9 min-w-0 flex-1"
                        />
                        <button
                          type="button"
                          aria-label="Add"
                          className="icon-btn-dark"
                          disabled={!guildInput.trim() || guilds.length >= selected.slots}
                          onClick={() => {
                            setGuilds([...guilds, guildInput]);
                            setGuildInput("");
                          }}
                        >
                          <Plus size={16} strokeWidth={2.25} />
                        </button>
                      </div>
                      {guilds.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {guilds.map((guild) => (
                            <span key={guild} className="inline-flex h-8 max-w-full items-center gap-1 rounded-md border border-border bg-[var(--chip-bg)] pl-2.5 pr-1 font-mono text-[12px] text-foreground">
                              <span className="min-w-0 truncate">{guild}</span>
                              <button type="button" aria-label="Remove" className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-[oklch(58%_0.2_25_/_0.1)] hover:text-[#ed4245]" onClick={() => setGuilds(guilds.filter((current) => current !== guild))}>
                                <X size={12} strokeWidth={2.5} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="pt-4">
                      <label htmlFor="merchant-item" className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-semibold">
                        <span>Merchant ships</span>
                        <span className="font-normal text-muted-foreground">
                          {merchants.length} / {selected.slots}
                        </span>
                      </label>
                      <div className="mb-2 flex gap-2">
                        <input
                          id="merchant-item"
                          type="text"
                          placeholder="Enter item name"
                          value={merchantInput}
                          onChange={(event) => setMerchantInput(event.target.value)}
                          className="field h-9 min-w-0 flex-1"
                        />
                        <button
                          type="button"
                          aria-label="Add"
                          className="icon-btn-dark"
                          disabled={!merchantInput.trim() || merchants.length >= selected.slots}
                          onClick={() => {
                            setMerchants([...merchants, merchantInput]);
                            setMerchantInput("");
                          }}
                        >
                          <Plus size={16} strokeWidth={2.25} />
                        </button>
                      </div>
                      {merchants.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {merchants.map((merchant) => (
                            <span key={merchant} className="inline-flex h-8 max-w-full items-center gap-1 rounded-md border border-border bg-[var(--chip-bg)] pl-2.5 pr-1 font-mono text-[12px] text-foreground">
                              <span className="min-w-0 truncate">{merchant}</span>
                              <button type="button" aria-label="Remove" className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-[oklch(58%_0.2_25_/_0.1)] hover:text-[#ed4245]" onClick={() => setMerchants(merchants.filter((current) => current !== merchant))}>
                                <X size={12} strokeWidth={2.5} />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="px-5 py-5">
                <div className="mb-3 text-[13px] font-semibold">Shape</div>
                <div className="mb-4 flex w-full items-center justify-between gap-3 rounded-lg border border-primary bg-[oklch(var(--primary)/0.1)] px-3.5 py-3 text-left">
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-semibold">{selected.shape}</div>
                    <div className="mt-0.5 text-[12px] text-muted-foreground">
                      {selected.slots} slots · {selected.minutes} min
                    </div>
                  </div>
                  <div className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold text-primary">
                    <Coins size={13} strokeWidth={2.25} />
                    {selected.credits}/day
                  </div>
                </div>
                <div className="mb-3 text-[13px] font-semibold">Details</div>
                <div className="grid gap-2">
                  <div className="rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
                    <div className="text-[11px] text-muted-foreground">Name</div>
                    <div className="mt-0.5 truncate text-[13px] font-semibold">{selected.name}</div>
                  </div>
                  <div className="rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
                    <div className="text-[11px] text-muted-foreground">State</div>
                    <div className="mt-0.5 text-[13px] font-semibold">{selected.state}</div>
                  </div>
                  <div className="rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
                    <div className="text-[11px] text-muted-foreground">Type</div>
                    <div className="mt-0.5 text-[13px] font-semibold">{selected.type[0].toUpperCase() + selected.type.slice(1)}</div>
                  </div>
                  <div className="rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
                    <div className="text-[11px] text-muted-foreground">Instance ID</div>
                    <div className="mt-0.5 font-mono text-[13px]">{selected.id}</div>
                  </div>
                  <div className="rounded-lg border border-border bg-[var(--empty-bg)] px-3.5 py-3">
                    <div className="text-[11px] text-muted-foreground">Created</div>
                    <div className="mt-0.5 text-[13px]">{new Date(selected.created * 1000).toLocaleString()}</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
              <div className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <span className="font-semibold text-foreground">{selected.shape}</span>
                <Coins size={13} strokeWidth={2.25} />
                {selected.credits}/day
              </div>
              <div className="flex gap-2">
                {dirty && (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => {
                      setUrl(selected.url);
                      setUsers(selected.users.map((user) => user.id));
                      setGuilds(selected.guilds);
                      setMerchants(selected.merchants);
                      setUrlError("");
                    }}
                  >
                    Discard
                  </button>
                )}
                <button type="button" className="btn-dark min-w-[140px]" disabled={!dirty} onClick={save}>
                  <Save size={15} strokeWidth={2.25} />
                  Save
                </button>
              </div>
            </div>
          </section>
        </main>
        <AnimatePresence>
          {deleteOpen && (
          <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setDeleteOpen(false)}>
            <motion.div className="modal w-[min(520px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
              <div className="border-b border-border px-4 py-3.5 font-semibold">Delete instance</div>
              <div className="px-4 py-4 text-sm">
                <p>This permanently deletes the selected instance and its targets. This cannot be undone.</p>
              </div>
              <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
                <button type="button" className="btn-ghost" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-ghost text-[#ed4245]"
                  onClick={() => {
                    api.deleteInstance(selected.id).then(() => {
                      setInstances(instances.filter((item) => item.id !== selected.id));
                      setActive("");
                      setMenu("");
                      setDeleteOpen(false);
                    });
                  }}
                >
                  <Trash2 size={15} strokeWidth={2.25} />
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
          )}
          {error && (
            <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setError("")}>
              <motion.div className="modal w-[min(520px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
                <div className="border-b border-border px-4 py-3.5 font-semibold">Error</div>
                <div className="px-4 py-4 text-sm">
                  <p>{error}</p>
                </div>
                <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
                  <button type="button" className="btn-dark" onClick={() => setError("")}>
                    Ok
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <>
      <main className="page">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="field flex h-9 min-w-[200px] flex-1 items-center gap-2 !px-3 sm:max-w-[320px]">
            <Search size={16} className="text-muted-foreground" />
            <input
              placeholder="Search instances"
              autoComplete="off"
              spellCheck={false}
              className="min-w-0 flex-1 border-0 bg-transparent outline-none"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
          </div>
          <span className="flex-1 max-sm:hidden" />
          <button type="button" className="btn-dark" onClick={() => navigate("/create")}>
            <Plus size={15} strokeWidth={2.25} />
            Create instance
          </button>
          <div className="relative" ref={actionsRef}>
            <button type="button" className="btn-ghost !shadow-none" onClick={() => setMenu(menu === "actions" ? "" : "actions")}>
              Actions
              <ChevronDown size={14} strokeWidth={2.25} className={"shrink-0 transition-transform duration-150 ease-out " + (menu === "actions" ? "rotate-180" : "")} />
            </button>
            {menu === "actions" && (
              <div className="drop min-w-[140px] py-1">

                <button
                  type="button"
                  className={menuItemClass}
                  disabled={!list.some((item) => checked.includes(String(item.id)) && item.state !== "Running")}
                  onClick={() => {
                    Promise.all(checked.map((id) => api.startInstance(Number(id)).then((row) => ({ id: Number(id), row })))).then((results) => {
                      const ok = results.filter((item) => !item.row.message).map((item) => item.id);
                      if (ok.length) {
                        setInstances(instances.map((item) => (ok.includes(item.id) ? { ...item, state: "Running" } : item)));
                        window.dispatchEvent(new Event("user-changed"));
                      }
                      const fail = results.find((item) => item.row.message);
                      if (fail) setError(fail.row.message);
                      setMenu("");
                    });
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Play size={14} strokeWidth={2.25} />
                    Start
                  </span>
                </button>
                <button
                  type="button"
                  className={menuItemClass}
                  disabled={!list.some((item) => checked.includes(String(item.id)) && item.state === "Running")}
                  onClick={() => {
                    Promise.all(checked.map((id) => api.stopInstance(Number(id)))).then(() => {
                      setInstances(instances.map((item) => (checked.includes(String(item.id)) ? { ...item, state: "Stopped" } : item)));
                      setMenu("");
                    });
                  }}
                >
                  <span className="inline-flex items-center gap-2">
                    <Square size={14} strokeWidth={2.25} />
                    Stop
                  </span>
                </button>
                <button type="button" className={menuItemClass + " text-[#ed4245]"} disabled={!checked.length || list.some((item) => checked.includes(String(item.id)) && item.state === "Running")} onClick={() => setDeleteOpen(true)}>
                  <span className="inline-flex items-center gap-2">
                    <Trash2 size={14} strokeWidth={2.25} />
                    Delete
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="card overflow-x-auto">
          {!instances ? (
            <div className="grid place-items-center py-16">
              <Loader2 size={22} className="animate-spin text-primary" />
            </div>
          ) : (
            <table className="data-table w-full min-w-[860px] text-sm">
              <thead>
                <tr>
                  <th className="w-10 !px-2 text-center">
                    <div className="flex items-center justify-center">
                      <CheckBox checked={shown.length > 0 && checked.length === shown.length} onChange={(next) => setChecked(next ? shown.map((item) => String(item.id)) : [])} />
                    </div>
                  </th>
                  <th className="!px-2">Name</th>
                  <th className="!px-2 text-center">State</th>
                  <th className="!px-2 text-center">Targets</th>
                  <th className="!px-2 text-center">Webhook</th>
                  <th className="!px-2 text-center">Shape</th>
                  <th className="!px-2 text-center">Credits</th>
                  <th className="!px-2 text-center">Created</th>
                  <th className="w-10 !px-2" />
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td className="!px-2 text-center">
                      <CheckBox checked={checked.includes(String(item.id))} onChange={(next) => setChecked(next ? [...checked, String(item.id)] : checked.filter((id) => id !== String(item.id)))} />
                    </td>
                    <td className="!px-2">
                      <a href={"#" + item.id} className="font-semibold hover:underline" onClick={() => setActive(String(item.id))}>
                        {item.name}
                      </a>
                    </td>
                    <td className="!px-2 text-center">
                      <span>{item.state}</span>
                    </td>
                    <td className="!px-2 text-center">
                      <span className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
                        <span>{item.users.length}/{item.slots}</span>
                        <span className="text-muted-foreground/45 dark:text-border">·</span>
                        <span>{item.guilds.length}/{item.slots}</span>
                        <span className="text-muted-foreground/45 dark:text-border">·</span>
                        <span>{item.merchants.length}/{item.slots}</span>
                      </span>
                    </td>
                    <td className="!px-2 text-center">{item.type[0].toUpperCase() + item.type.slice(1)}</td>
                    <td className="!px-2 text-center">{item.shape}</td>
                    <td className="!px-2 text-center">
                      <span className="inline-flex items-center justify-center gap-1">
                        <Coins size={12} strokeWidth={2.25} />
                        {item.credits}/day
                      </span>
                    </td>
                    <td className="!px-2 text-center">{new Date(item.created * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                    <td className="!px-2">
                      <button
                        type="button"
                        aria-label="More"
                        className="grid h-8 w-8 place-items-center rounded-md hover:bg-card-hover"
                        onClick={(event) => {
                          const rect = event.currentTarget.getBoundingClientRect();
                          setMenuPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
                          setMenu(menu === String(item.id) ? "" : String(item.id));
                        }}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={9} className="!px-4 !py-10 text-center text-muted-foreground">
                      No instances yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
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
      {row &&
        !deleteOpen &&
        createPortal(
          <div className="glass-strong fixed z-[250] min-w-[120px] origin-top-right overflow-hidden rounded-lg animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-150" style={{ top: menuPos.top, right: menuPos.right }}>

            <button type="button" className={menuItemClass + " text-[#ed4245]"} disabled={row.state === "Running"} onClick={() => setDeleteOpen(true)}>
              <span className="inline-flex items-center gap-2">
                <Trash2 size={14} strokeWidth={2.25} />
                Delete
              </span>
            </button>
          </div>,
          document.body,
        )}
      <AnimatePresence>
        {deleteOpen && (
          <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setDeleteOpen(false)}>
            <motion.div className="modal w-[min(520px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
              <div className="border-b border-border px-4 py-3.5 font-semibold">Delete instance</div>
              <div className="px-4 py-4 text-sm">
                <p>This permanently deletes the selected instance and its targets. This cannot be undone.</p>
              </div>
              <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
                <button type="button" className="btn-ghost" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-ghost text-[#ed4245]"
                  onClick={() => {
                    const ids = checked.length ? checked : menu ? [menu] : [];
                    Promise.all(ids.map((id) => api.deleteInstance(Number(id)))).then(() => {
                      setInstances(instances.filter((item) => !ids.includes(String(item.id))));
                      setChecked([]);
                      setMenu("");
                      setDeleteOpen(false);
                    });
                  }}
                >
                  <Trash2 size={15} strokeWidth={2.25} />
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
        {error && (
          <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setError("")}>
            <motion.div className="modal w-[min(520px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
              <div className="border-b border-border px-4 py-3.5 font-semibold">Error</div>
              <div className="px-4 py-4 text-sm">
                <p>{error}</p>
              </div>
              <div className="flex justify-end gap-2 border-t border-border px-4 py-3">
                <button type="button" className="btn-dark" onClick={() => setError("")}>
                  Ok
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
