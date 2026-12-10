import { MouseEvent, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ArrowRight, Coins, LogIn } from "lucide-react";
import ServiceIcon from "../ServiceIcon";
import { ModalId, modalHrefs } from "./Modal";
import { api, User } from "../api";

const services = [
  { meta: "Compute", title: "Create a webhook", href: "/instances", time: "~1 min", icon: "compute" },
  { meta: "Identity", title: "Deepwoken Server Finder", href: "/server", time: "~20s", icon: "deepwoken" },
  { meta: "REST", title: "API docs", href: "/docs", time: "~30s", icon: "rest" },
  { meta: "API", title: "Traan Stock", href: "/stock", time: "~2s", icon: "out" },
  { meta: "Identity", title: "Chime Leaderboard", href: "/chime", time: "~10s", icon: "table" },
  { meta: "Billing", title: "Billing", href: "/billing", time: "instant", icon: "chart" },
];

const sources = [
  { image: "projectrain", title: "Project Rain", text: "Server listings and occupancy." },
  { image: "linearx", title: "Linear X", text: "Server listings and occupancy." },
  { image: "hamsternalovh", title: "Hamsternal", text: "Server listings and occupancy." },
  { image: "doogle", title: "Double Counter", text: "Discord identity and linked accounts." },
  { image: "deepwoken", title: "Deepwoken Servers", text: "Discord Chime matches and Traan stock." },
];

type DayStat = { day: number; statistics: number[] };

const uploadSeries = [
  { index: 0, name: "Project Rain", image: "projectrain", color: "#82a9c6" },
  { index: 1, name: "Linear X", image: "linearx", color: "#1a1a1a" },
  { index: 2, name: "Hamsternal", image: "hamsternalovh", color: "#6e6e6e" },
] as const;

function seriesColor(color: string) {
  return color === "#1a1a1a" && document.documentElement.classList.contains("dark") ? "#ffffff" : color;
}

function smoothLine(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return "M" + points[0].x.toFixed(1) + " " + points[0].y.toFixed(1);
  let path = "M" + points[0].x.toFixed(1) + " " + points[0].y.toFixed(1);
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[index === 0 ? 0 : index - 1];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[index + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    path += " C" + c1x.toFixed(1) + " " + c1y.toFixed(1) + "," + c2x.toFixed(1) + " " + c2y.toFixed(1) + "," + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
  }
  return path;
}

function StatsLine({ days, series }: { days: DayStat[]; series: (typeof uploadSeries)[number][] }) {
  const [hover, setHover] = useState<{ day: number; ids: number[] } | null>(null);
  const w = 560;
  const h = 180;
  const padL = 8;
  const padR = 8;
  const padT = 18;
  const padB = 12;
  const nearY = 18;
  const max = Math.max(...days.flatMap((day) => series.map((item) => day.statistics[item.index])), 1);
  const xs = days.map((_, dayIndex) => padL + (dayIndex * (w - padL - padR)) / Math.max(days.length - 1, 1));
  const yAt = (value: number) => padT + (1 - value / max) * (h - padT - padB);
  const pointsFor = (index: number) => xs.map((pointX, dayIndex) => ({ x: pointX, y: yAt(days[dayIndex].statistics[index]) }));
  const lineFor = (index: number) => smoothLine(pointsFor(index));
  const areaFor = (index: number) => {
    const points = pointsFor(index);
    if (!points.length) return "";
    return lineFor(index) + " L" + points[points.length - 1].x.toFixed(1) + " " + (h - padB).toFixed(1) + " L" + points[0].x.toFixed(1) + " " + (h - padB).toFixed(1) + " Z";
  };
  const grids = [0, 0.25, 0.5, 0.75, 1];
  const day = hover === null ? null : days[hover.day];
  const tipLeft = hover === null ? 50 : (xs[hover.day] / w) * 100;
  const tipX = tipLeft < 18 ? "translate-x-0" : tipLeft > 82 ? "-translate-x-full" : "-translate-x-1/2";
  const active = hover === null ? [] : series.filter((item) => hover.ids.includes(item.index));

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const pointerX = ((event.clientX - rect.left) / rect.width) * w;
    const pointerY = ((event.clientY - rect.top) / rect.height) * h;
    let dayIndex = 0;
    let bestX = Math.abs(xs[0] - pointerX);
    for (let pointIndex = 1; pointIndex < xs.length; pointIndex++) {
      const distance = Math.abs(xs[pointIndex] - pointerX);
      if (distance < bestX) {
        dayIndex = pointIndex;
        bestX = distance;
      }
    }
    const points = series.map((item) => ({ id: item.index, y: yAt(days[dayIndex].statistics[item.index]) }));
    let nearest = points[0];
    for (const point of points) {
      if (Math.abs(point.y - pointerY) < Math.abs(nearest.y - pointerY)) nearest = point;
    }
    const ids = points.filter((point) => Math.abs(point.y - nearest.y) <= nearY).map((point) => point.id);
    setHover((previous) => {
      if (previous && previous.day === dayIndex && previous.ids.length === ids.length && previous.ids.every((id, index) => id === ids[index])) return previous;
      return { day: dayIndex, ids };
    });
  };

  return (
    <div className="absolute inset-0" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={"0 0 " + w + " " + h} className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
        <defs>
          {series.map((item) => (
            <linearGradient key={"g" + item.index} id={"stats-fill-" + item.index} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={seriesColor(item.color)} stopOpacity="0.22" />
              <stop offset="100%" stopColor={seriesColor(item.color)} stopOpacity="0" />
            </linearGradient>
          ))}
          <filter id="stats-line-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#1878f1" floodOpacity="0.18" />
          </filter>
        </defs>
        {grids.map((gridStop) => {
          const gridY = padT + gridStop * (h - padT - padB);
          return <line key={gridStop} x1={padL} y1={gridY} x2={w - padR} y2={gridY} stroke="rgba(148,163,184,0.28)" strokeWidth="1" vectorEffect="non-scaling-stroke" />;
        })}
        {series.map((item) => (
          <path key={"a" + item.index} d={areaFor(item.index)} fill={"url(#stats-fill-" + item.index + ")"} stroke="none" />
        ))}
        {series.map((item, order) => (
          <path
            key={"l" + item.index}
            d={lineFor(item.index)}
            fill="none"
            stroke={seriesColor(item.color)}
            strokeWidth={order === 0 ? 2.75 : 2.25}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            filter={order === 0 ? "url(#stats-line-glow)" : undefined}
            opacity={order === 0 ? 1 : 0.72}
          />
        ))}
        {hover && (
          <line x1={xs[hover.day]} y1={padT} x2={xs[hover.day]} y2={h - padB} stroke="rgba(148,163,184,0.45)" strokeWidth="1.5" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
        )}
        {hover &&
          active.map((seriesItem) => {
            const cy = yAt(days[hover.day].statistics[seriesItem.index]);
            return (
              <g key={seriesItem.index}>
                <circle cx={xs[hover.day]} cy={cy} r="7" fill="#fff" />
                <circle cx={xs[hover.day]} cy={cy} r="4.5" fill={seriesColor(seriesItem.color)} stroke="#fff" strokeWidth="2" />
              </g>
            );
          })}
      </svg>
      <div
        className={
          "pointer-events-none absolute top-1 z-10 min-w-[148px] rounded-2xl border border-[var(--glass-border)] bg-[var(--drop-bg)] px-3 py-2.5 text-[11px] shadow-[var(--shadow)] backdrop-blur-md transition-[left,opacity,transform] duration-150 ease-out " +
          tipX +
          " " +
          (day && active.length ? "opacity-100" : "pointer-events-none opacity-0")
        }
        style={{ left: tipLeft + "%" }}
      >
        {day && (
          <>
            <div className="mb-1.5 font-semibold tracking-tight">
              {new Date(day.day * 86400 * 1000).toLocaleString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
            </div>
            {active.map((seriesItem) => (
              <div key={seriesItem.index} className="flex items-center gap-2 py-0.5">
                <span className="h-2 w-2 rounded-full" style={{ background: seriesColor(seriesItem.color) }} />
                <span className="flex-1 text-muted-foreground">{seriesItem.name}</span>
                <span className="font-semibold tabular-nums" style={{ color: seriesColor(seriesItem.color) }}>
                  {day.statistics[seriesItem.index].toLocaleString("en-US")}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function ServiceLink({ href, name, className, openModal }: { href: string; name: string; className?: string; openModal: (id: ModalId) => void }) {
  const id = modalHrefs[href];
  if (id) {
    return (
      <button type="button" className={"border-0 bg-transparent p-0 text-left " + (className || "")} onClick={() => openModal(id)}>
        {name}
      </button>
    );
  }
  if (href.startsWith("http")) {
    return (
      <a href={href} target="_blank" rel="noopener" className={className}>
        {name}
      </a>
    );
  }
  return (
    <Link to={href} className={className}>
      {name}
    </Link>
  );
}

export default function HomePage() {
  const { openModal, openAuth, user } = useOutletContext<{ openModal: (id: ModalId) => void; openAuth: (mode: "signin" | "signup") => void; user: User | null }>();
  const [uploadDays, setUploadDays] = useState<DayStat[]>([]);
  const [totals, setTotals] = useState([0, 0, 0]);
  const [usage, setUsage] = useState<{ label: string; value: string }[]>([]);
  const [, setThemeTick] = useState(0);
  const rankedSeries = [...uploadSeries].filter((series) => totals[series.index] > 0).sort((a, b) => totals[b.index] - totals[a.index]);

  useEffect(() => {
    const sync = () => setThemeTick((tick) => tick + 1);
    window.addEventListener("themechange", sync);
    return () => window.removeEventListener("themechange", sync);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    Promise.all([api.instances(), api.usage()]).then(([instances, rows]) => {
      const now = Date.now() / 1000;
      const spends = rows.filter(
        (row) =>
          row.amount > 0 &&
          row.created >= now - 30 * 86400 &&
          (row.description.startsWith("Server Finder") || row.description.startsWith("Webhook")),
      );
      const days = spends.length ? Math.max(1, Math.min(30, Math.ceil((now - Math.min(...spends.map((row) => row.created))) / 86400))) : 1;
      const monthly = spends.length ? (spends.reduce((sum, row) => sum + row.amount, 0) / days) * 30 * 0.01 : 0;
      setUsage([
        { label: "Cost", value: "$" + monthly.toFixed(2) + "/mo" },
        { label: "Searches", value: String(rows.filter((row) => row.description.startsWith("Server Finder")).length) },
        { label: "Webhooks", value: String(instances.length) },
        { label: "HTTP/S", value: String(rows.filter((row) => row.description.startsWith("REST")).length) },
      ]);
    });
  }, []);

  useEffect(() => {
    const sync = () => {
      if (document.visibilityState !== "visible") return;
      api.statistics().then((doc) => {
        setUploadDays(doc.partners.days);
        setTotals(doc.partners.totals);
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

  return (
    <div className="page">
      <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)] items-stretch gap-4 max-lg:grid-cols-1">
        <section className="card flex min-h-[340px] flex-col">
          <div className="card-h">
            <span>Statistics</span>
          </div>
          <div className="flex flex-wrap gap-5 px-[18px] pb-1 pt-1">
            {rankedSeries.map((series) => (
              <div key={series.index} className="flex items-center gap-2.5">
                <img src={"/images/" + series.image + ".png"} width={18} height={18} alt="" className="rounded-[4px]" />
                <div>
                  <div className="text-xs text-muted-foreground">{series.name}</div>
                  <div className="text-xl font-bold leading-none tracking-tight" style={{ color: seriesColor(series.color) }}>
                    {totals[series.index].toLocaleString("en-US")}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="relative min-h-[200px] flex-1 px-[18px] pt-3">
            {uploadDays.length > 0 && <StatsLine days={uploadDays} series={rankedSeries} />}
          </div>
          <div className="flex justify-between px-[18px] pb-4 pt-2 text-[11px] text-muted-foreground">
            {uploadDays.map((day) => (
              <span key={day.day}>{new Date(day.day * 86400 * 1000).getUTCDate()}</span>
            ))}
          </div>
        </section>

        <section className="card flex flex-col">
          <div className="card-h">Services</div>
          <div className="flex-1">
            {services.map((service) => (
              <div key={service.title} className="flex items-center gap-3 border-b border-border px-[18px] py-3 last:border-0">
                <span className="grid h-[18px] w-[18px] shrink-0 place-items-center text-muted-foreground">
                  <ServiceIcon name={service.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-muted-foreground">{service.meta}</div>
                  <ServiceLink href={service.href} name={service.title} className="font-semibold hover:no-underline" openModal={openModal} />
                </div>
                <span className="text-xs text-muted-foreground">{service.time}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 max-lg:grid-cols-1">
        <section className="card">
          <div className="card-h">Sources</div>
          {sources.map((source) => (
            <div key={source.title} className="flex items-center gap-3 px-[18px] py-3">
              <img src={"/images/" + source.image + ".png"} width={22} height={22} alt="" className="rounded-[5px] object-cover" />
              <div>
                <div className="font-semibold">{source.title}</div>
                <div className="text-xs text-muted-foreground">{source.text}</div>
              </div>
            </div>
          ))}
        </section>

        <section className="card flex flex-col">
          <div className="card-h">Usage</div>
          {user ? (
            <div className="grid flex-1 grid-cols-2 content-start gap-2 px-[18px] pb-4">
              {[
                ...usage,
                { label: "Credits", value: String(user.credits) },
                { label: "IP", value: user.ip },
              ].map((item) => (
                <div key={item.label} className="glass-soft rounded-lg p-3">
                  <div className="text-[11px] text-muted-foreground">{item.label}</div>
                  <div className="mt-1.5 flex items-center gap-1.5 truncate text-lg font-bold tracking-tight">
                    {item.label === "Credits" && <Coins size={16} strokeWidth={2.25} className="shrink-0 text-primary" />}
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-[18px] pb-8 pt-2 text-center">
              <p className="m-0 max-w-[220px] text-[15px] font-medium text-muted-foreground">Sign in to see usage.</p>
              <button type="button" className="btn-dark h-11 min-w-[160px] text-[14px]" onClick={() => openAuth("signin")}>
                <LogIn size={16} strokeWidth={2.25} />
                Sign in
              </button>
            </div>
          )}
          {user && (
            <div className="mt-auto px-[18px] pb-4">
              <Link to="/billing" className="btn-ghost hover:no-underline">
                All usage
                <ArrowRight size={14} strokeWidth={2.25} />
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
