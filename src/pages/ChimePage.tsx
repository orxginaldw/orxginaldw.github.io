import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { fade } from "../motion";
import Suggestion from "../Suggestion";

type Player = {
  username: string;
  wins: number;
  losses: number;
  elo_current: number;
  elo_highest: number;
  rank_current: number | "Unranked";
};

function accent(rank: number | "Unranked") {
  if (rank === "Unranked") return;
  if (rank === 1) return "linear-gradient(180deg, #5a0808 0%, #9a1010 28%, #c01818 45%, #e0c050 68%, #c89830 100%)";
  if (rank <= 10) return "linear-gradient(180deg, #5a1408 0%, #9a2810 28%, #c04018 45%, #ceb656 68%, #b29035 100%)";
  if (rank <= 50) return "linear-gradient(180deg, #dbd39f 0%, #ceb656 35%, #bfa34a 65%, #b29035 100%)";
  if (rank <= 250) return "linear-gradient(180deg, #ffffff 0%, #e4eef8 30%, #b4cce0 65%, #7aabd4 100%)";
  if (rank <= 1000) return "linear-gradient(180deg, #d4b187 0%, #c8a27a 35%, #b48c64 65%, #96764e 100%)";
}

export default function ChimePage() {
  const [players, setPlayers] = useState<Player[] | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const names = players ? players.map((player) => player.username) : [];
  const needle = query.trim().toLowerCase();
  const shown = players ? players.filter((player) => player.username.toLowerCase().includes(needle)) : [];
  const pages = Math.max(1, Math.ceil(shown.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = shown.slice(start, start + perPage);
  const from = shown.length ? start + 1 : 0;
  const to = Math.min(start + perPage, shown.length);

  useEffect(() => {
    fetch("https://api.binwoken.sh/v1/chime")
      .then((response) => response.json())
      .then((doc) => setPlayers(doc.data));
  }, []);

  return (
    <main className="page">
      <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
        <p className="m-0 text-sm text-muted-foreground">
          Showing <b className="font-semibold text-foreground">{shown.length}</b> of <b className="font-semibold text-foreground">{players ? players.length : 0}</b> players
        </p>
        <Suggestion
          value={query}
          names={names}
          onChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
          onFill={(value) => {
            setQuery(value);
            setPage(1);
          }}
          className="field block h-9 w-full"
          wrapClassName="w-full max-w-[320px]"
          placeholder="Search by username"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
      <div className="card overflow-hidden">
        {!players ? (
          <div className="grid place-items-center py-16">
            <Loader2 size={22} className="animate-spin text-primary" />
          </div>
        ) : (
          <motion.table className="data-table table-fixed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={fade}>
            <thead>
              <tr>
                <th className="w-16">#</th>
                <th>Player</th>
                <th className="w-24 max-sm:w-20">ELO</th>
                <th className="w-24 max-sm:hidden">Peak</th>
                <th className="w-20">W</th>
                <th className="w-20">L</th>
                <th className="w-24 max-md:hidden">Winrate</th>
                <th className="w-28 max-lg:hidden">Rank</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((player, index) => {
                const total = player.wins + player.losses;
                const winrate = total ? (player.wins / total) * 100 : 0;
                const color = accent(player.rank_current);
                return (
                  <tr key={player.username}>
                    <td className="font-mono text-[13px] text-muted-foreground">{start + index + 1}</td>
                    <td
                      className="truncate font-semibold"
                      style={
                        color
                          ? {
                              backgroundImage: color,
                              WebkitBackgroundClip: "text",
                              backgroundClip: "text",
                              color: "transparent",
                              WebkitTextFillColor: "transparent",
                            }
                          : undefined
                      }
                    >
                      {player.username}
                    </td>
                    <td className="font-mono text-[13px]">{player.elo_current}</td>
                    <td className="font-mono text-[13px] text-muted-foreground max-sm:hidden">{player.elo_highest}</td>
                    <td className="font-mono text-[13px]">{player.wins}</td>
                    <td className="font-mono text-[13px]">{player.losses}</td>
                    <td className="font-mono text-[13px] text-muted-foreground max-md:hidden">{winrate.toFixed(1)}%</td>
                    <td className="font-mono text-[13px] text-muted-foreground max-lg:hidden">{player.rank_current === "Unranked" ? "Unranked" : `#${player.rank_current}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </motion.table>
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
  );
}
