import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Coins, LogIn, Plus, X } from "lucide-react";
import { api } from "../api";
import Icons from "../Icons";
import { CreateSkeleton } from "../skeletons";

const shapes = [
  { slots: 1, minutes: 100, discord: 5, external: 10, discordName: "WH.Discord.1.100.5", externalName: "WH.External.1.100.10" },
  { slots: 3, minutes: 75, discord: 10, external: 20, discordName: "WH.Discord.3.75.10", externalName: "WH.External.3.75.20" },
  { slots: 5, minutes: 50, discord: 15, external: 30, discordName: "WH.Discord.5.50.15", externalName: "WH.External.5.50.30" },
  { slots: 8, minutes: 30, discord: 20, external: 40, discordName: "WH.Discord.8.30.20", externalName: "WH.External.8.30.40" },
  { slots: 10, minutes: 5, discord: 25, external: 50, discordName: "WH.Discord.10.5.25", externalName: "WH.External.10.5.50" },
];

const types = [
  { id: "discord", title: "Discord", text: "Embed to a Discord channel." },
  { id: "external", title: "External", text: "POST JSON to your URL." },
];

function TargetBlock({
  id,
  label,
  count,
  slots,
  placeholder,
  value,
  onChange,
  onAdd,
  items,
  onRemove,
  numeric,
}: {
  id: string;
  label: string;
  count: number;
  slots: number;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onAdd: () => void;
  items: string[];
  onRemove: (item: string) => void;
  numeric?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] font-semibold">
        <span>{label}</span>
        <span className="font-normal text-muted-foreground">
          {count} / {slots}
        </span>
      </label>
      <div className="mb-2 flex gap-2">
        <input
          id={id}
          type="text"
          inputMode={numeric ? "numeric" : undefined}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(numeric ? event.target.value.replace(/[^0-9]/g, "") : event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && (event.preventDefault(), onAdd())}
          className="field h-9 min-w-0 flex-1"
        />
        <button type="button" aria-label="Add" className="icon-btn-dark" disabled={!value.trim() || count >= slots} onClick={onAdd}>
          <Plus size={16} strokeWidth={2.25} />
        </button>
      </div>
      {items.length > 0 && (
        <div className="mt-0.5 flex flex-wrap gap-1.5">
          {items.map((item) => (
            <span key={item} className="inline-flex h-8 max-w-full items-center gap-1 rounded-md border border-border bg-[var(--chip-bg)] pl-2.5 pr-1 font-mono text-[12px] text-foreground">
              <span className="min-w-0 truncate">{item}</span>
              <button type="button" aria-label="Remove" className="grid h-6 w-6 shrink-0 place-items-center rounded text-muted-foreground hover:bg-[oklch(58%_0.2_25_/_0.1)] hover:text-[#ed4245]" onClick={() => onRemove(item)}>
                <X size={12} strokeWidth={2.5} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CreatePage() {
  const navigate = useNavigate();
  const { openAuth, user, loaded } = useOutletContext<{ openAuth: () => void; user: { id: number } | null; loaded: boolean }>();
  const [name, setName] = useState(() => {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    return `webhook-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  });
  const [url, setUrl] = useState("");
  const [users, setUsers] = useState<string[]>([]);
  const [userInput, setUserInput] = useState("");
  const [guilds, setGuilds] = useState<string[]>([]);
  const [guildInput, setGuildInput] = useState("");
  const [merchants, setMerchants] = useState<string[]>([]);
  const [merchantInput, setMerchantInput] = useState("");
  const [type, setType] = useState("discord");
  const [shapeIndex, setShapeIndex] = useState(0);
  const [nameError, setNameError] = useState("");
  const [urlError, setUrlError] = useState("");
  const [busy, setBusy] = useState(false);
  const shape = shapes[shapeIndex];
  const shapePrice = (shapeRow, webhookType = type) => `${webhookType === "external" ? shapeRow.external : shapeRow.discord}/day`;
  const shapeName = (shapeRow, webhookType = type) => (webhookType === "external" ? shapeRow.externalName : shapeRow.discordName);

  const create = () => {
    const nextNameError = name.trim() ? "" : "This field is required.";
    let nextUrlError = "";
    if (!url.trim()) nextUrlError = "This field is required.";
    else if (type === "discord" && !url.trim().startsWith("https://discord.com/api/webhooks/")) nextUrlError = "Enter a valid Discord webhook URL.";
    else if (type === "external" && !url.trim().startsWith("https://")) nextUrlError = "Enter a valid HTTPS URL.";
    setNameError(nextNameError);
    setUrlError(nextUrlError);
    if (nextNameError || nextUrlError) return;
    if (!user) {
      openAuth();
      return;
    }
    setBusy(true);
    api
      .createInstance({
        name: name.trim(),
        url: url.trim(),
        type,
        shape: shapeName(shape),
        slots: shape.slots,
        users,
        guilds,
        merchants,
      })
      .then(() => {
        window.dispatchEvent(new Event("user-changed"));
        navigate("/instances");
      })
      .finally(() => setBusy(false));
  };

  if (!loaded) return <CreateSkeleton />;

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
              <label htmlFor="name" className="label">
                Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError("");
                }}
                className={"field" + (nameError ? " border-[#ed4245]" : "")}
              />
              {nameError && <div className="mt-1.5 text-sm text-[#ed4245]">{nameError}</div>}
            </div>
            <div className="mb-4">
              <div className="label">Type</div>
              <div className="grid grid-cols-2 gap-2">
                {types.map((webhookType) => {
                  const active = type === webhookType.id;
                  return (
                    <button
                      key={webhookType.id}
                      type="button"
                      className={
                        "rounded-lg border px-3 py-2.5 text-left " +
                        (active ? "border-primary bg-[oklch(var(--primary)/0.1)]" : "border-border bg-transparent hover:bg-card-hover")
                      }
                      onClick={() => setType(webhookType.id)}
                    >
                      <span className="block text-[13px] font-semibold">{webhookType.title}</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">{webhookType.text}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="mb-5">
              <label htmlFor="url" className="label">
                Webhook URL
              </label>
              <input
                id="url"
                type="url"
                placeholder={type === "external" ? "https://example.com/webhook/..." : "https://discord.com/api/webhooks/..."}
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
                  <TargetBlock
                    id="user-id"
                    label="User ID"
                    count={users.length}
                    slots={shape.slots}
                    placeholder="Enter user ID"
                    value={userInput}
                    onChange={setUserInput}
                    onAdd={() => {
                      if (!userInput.trim() || users.length >= shape.slots) return;
                      setUsers([...users, userInput]);
                      setUserInput("");
                    }}
                    items={users}
                    onRemove={(item) => setUsers(users.filter((current) => current !== item))}
                    numeric
                  />
                </div>
                <div className="py-4">
                  <TargetBlock
                    id="guild-name"
                    label="Guild name"
                    count={guilds.length}
                    slots={shape.slots}
                    placeholder="Enter guild name"
                    value={guildInput}
                    onChange={setGuildInput}
                    onAdd={() => {
                      if (!guildInput.trim() || guilds.length >= shape.slots) return;
                      setGuilds([...guilds, guildInput]);
                      setGuildInput("");
                    }}
                    items={guilds}
                    onRemove={(item) => setGuilds(guilds.filter((current) => current !== item))}
                  />
                </div>
                <div className="pt-4">
                  <TargetBlock
                    id="merchant-item"
                    label="Merchant ships"
                    count={merchants.length}
                    slots={shape.slots}
                    placeholder="Enter item name"
                    value={merchantInput}
                    onChange={setMerchantInput}
                    onAdd={() => {
                      if (!merchantInput.trim() || merchants.length >= shape.slots) return;
                      setMerchants([...merchants, merchantInput]);
                      setMerchantInput("");
                    }}
                    items={merchants}
                    onRemove={(item) => setMerchants(merchants.filter((current) => current !== item))}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col px-5 py-5">
            <div className="mb-3 text-[13px] font-semibold">Shape</div>
            <div className="grid gap-2">
              {shapes.map((shapeRow, index) => {
                const active = index === shapeIndex;
                return (
                  <button
                    key={shapeRow.slots}
                    type="button"
                    className={
                      "flex w-full items-center justify-between gap-3 rounded-lg border px-3.5 py-3 text-left " +
                      (active ? "border-primary bg-[oklch(var(--primary)/0.1)]" : "border-border bg-[var(--empty-bg)] hover:bg-[var(--card-hover-bg)]")
                    }
                    onClick={() => {
                      setShapeIndex(index);
                      setUsers(users.slice(0, shapeRow.slots));
                      setGuilds(guilds.slice(0, shapeRow.slots));
                      setMerchants(merchants.slice(0, shapeRow.slots));
                    }}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold">{shapeName(shapeRow)}</div>
                      <div className="mt-0.5 text-[12px] text-muted-foreground">
                        {shapeRow.slots} slots · {shapeRow.minutes} min
                      </div>
                    </div>
                    <div className={"inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold " + (active ? "text-primary" : "text-foreground")}>
                      <Coins size={13} strokeWidth={2.25} />
                      {shapePrice(shapeRow)}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-2 flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 select-none pointer-events-none">
              <span className="aspect-[231/30] w-[85%] text-foreground opacity-25">
                <Icons name="oracle" />
              </span>
              <span className="text-[12px] text-muted-foreground opacity-70">
                Powered by <span className="font-semibold text-foreground/75">Oracle</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <div className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <span className="font-semibold text-foreground">{shapeName(shape)}</span>
            <Coins size={13} strokeWidth={2.25} />
            {shapePrice(shape)}
          </div>
          {!user ? (
            <button type="button" className="btn-dark min-w-[140px]" onClick={() => openAuth()}>
              <LogIn size={15} strokeWidth={2.25} />
              Login to create
            </button>
          ) : (
            <button type="button" className="btn-dark min-w-[140px]" disabled={busy} onClick={create}>
              <Plus size={15} strokeWidth={2.25} />
              {busy ? "Creating…" : "Create"}
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
