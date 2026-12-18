import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Coins, Download, ExternalLink, X } from "lucide-react";
import { api } from "../api";
import type { User } from "../api";
import Icons from "../Icons";
import { enter, fade, leave, modalSpring, rest, stagger } from "../motion";
import { DownloadsSkeleton } from "../skeletons";

const r2 = "https://storage.binwoken.sh/downloads/";

const files = [
  { type: "zip", title: "Zero Hub", creator: "adamxvi", added: "Dec 4th, 2026", description: "Fully executable. Every game deobfuscated.", url: r2 + "zerohub_katalyst.rar" },
  { type: "lua", title: "Mira Cracked", creator: "adamxvi", added: "Nov 25th, 2026", description: "Fully executable. Every feature tested.", url: r2 + "mira_aba_and_deep_executable_and_working.lua" },
  { type: "zip", title: "Lomastrap.zip", creator: "orxginaldw", added: "Nov 4th, 2026", description: "Cracked Lomastrap. Opens in developer mode with no login or access code.", url: r2 + "Lomastrap.zip", image: "lomastrap", triage: "https://tria.ge/261215-vygdqahz5x", score: "7/10" },
  { type: "zip", title: "Lomastrap Decompiled.zip", creator: "orxginaldw", added: "Nov 4th, 2026", description: "Decompiled Lomastrap Python source from the PyInstaller build.", url: r2 + "Lomastrap%20Decompiled.zip", image: "lomastrap" },
  { type: "7z", title: "Luma Mira Github", creator: "union3425", added: "Nov 2nd, 2026", description: "Full GitHub dump of Luma Mira source and more.", url: r2 + "planetcatyt%20-%20github%20dump.7z" },
  { type: "lua", title: "Luma Decompiled.lua", creator: "bulbiczek", added: "Nov 1st, 2026", description: "Luma's Deepwoken script, decompiled.", url: r2 + "luma.lua" },
  { type: "lua", title: "Katalyst Decompiled.lua", creator: "union3425", added: "Nov 1st, 2026", description: "Katalyst's Deepwoken script, decompiled.", url: r2 + "final.lua" },
  { type: "zip", title: "Merostrap.3.02.zip", creator: "orxginaldw", added: "Oct 22nd, 2026", description: "Patched Merostrap macro file. Context: made by <a href='https://www.youtube.com/channel/UCdsR1e3fcWrAe8A_oIVJfYQ' target='_blank' rel='noreferrer'>ammar</a>, a Deepwarden macro reskin sold for $25.", url: r2 + "Merostrap.3.02.zip", image: "merostrapmacro", triage: "https://tria.ge/261215-wf5h9shb49", score: "6/10" },
  { type: "zip", title: "Merostrap.3.02 Source", creator: "orxginaldw", added: "Oct 22nd, 2026", description: "Source code for patched Merostrap.3.02.", url: r2 + "Merostrap.3.02%20Source.zip", image: "merostrapmacro" },
  { type: "exe", title: "e-girl.exe", creator: "orxginaldw", added: "Aug 8th, 2026", description: "Tinder-style swipe app to find Deepwoken e-girls. This works by scanning user bio's for matching keywords in server lists. May require <a href='https://developer.microsoft.com/en-us/microsoft-edge/webview2/' target='_blank' rel='noreferrer'>WebView2</a> if it fails to open.", url: r2 + "e-girl.exe", image: "egirl", triage: "https://tria.ge/261215-xyhynax13m", score: "7/10" },
  { type: "exe", title: "The FML Macro", creator: "lordbelioo", added: "Jul 24th, 2026", description: "Python macro by kodak with Better Swingspeed, Always Feint, Auto Mantra Feint, and Auto Uppercut.", url: r2 + "the_fml_macro.exe", image: "thefmlmacro", triage: "https://tria.ge/261215-d3csnahf43", score: "7/10" },
  { type: "py", title: "The FML Macro Decompiled", creator: "orxginaldw", added: "Jul 24th, 2026", description: "Source code for The FML Macro.", url: r2 + "the_fml_macro_decompiled.py", image: "thefmlmacro" },
  { type: "ahk", title: "cage macro.ahk", creator: "YunisMink", added: "Jun 19th, 2026", description: "AutoHotkey macro by wizzix, with vibecoded hold-M1, sprint M1, fast feint, roll parry, golden tongue, and parry bar macros.", url: r2 + "cage%20macro.ahk", image: "cagemacro" },
  { type: "zip", title: "Pistachio Cream Menu", creator: "orxginaldw", added: "Apr 4th, 2026", description: "Modified version with the license check removed. In its current state most features barely work or are outright broken, the UI is the only reason its considered good.", url: r2 + "PCM_PATCH.zip", image: "pistachiocreammenu", triage: "https://tria.ge/261215-wdzv1axs5l", score: "1-7/10" },
  { type: "zip", title: "Pistachio Cream Menu Source", creator: "orxginaldw", added: "Apr 4th, 2026", description: "Full Pistachio Cream Menu source code, untouched and unpatched.", url: r2 + "PCM_SOURCE.zip", image: "pistachiocreammenu" },
  { type: "json", title: "Lycoris Auto-Parry Timings", creator: "orxginaldw", added: "Apr 3rd, 2026", description: "These are dumped auto-parry timings from <a href='https://github.com/Blastbrean/Lycoris-Rewrite/' target='_blank' rel='noreferrer'>Lycoris-Rewrite</a> via syncing workspace timing data and merging patch diffs into one timings file.", url: r2 + "timings.json" },
  { type: "zip", title: "Merostrap1.6.4.zip", creator: "orxginaldw", added: "Mar 29th, 2026", description: "Leaked Merostrap file. Context: <a href='https://www.tiktok.com/@akytoq' target='_blank' rel='noreferrer'>akyto</a> was selling a Frostrap reskin for $25.", url: r2 + "Merostrap1.6.4.zip", image: "merostrap", triage: "https://tria.ge/261215-w6l5lsbz7k", score: "7-8/10" },
  { type: "ahk", title: "lightningreflexes.ahk", creator: "YunisMink", added: "Dec 8th, 2025", description: "Press F during M1 to feint.", url: r2 + "lightningreflexes.ahk" },
  { type: "zip", title: "evil_macro.zip", creator: "_desov", added: "Sep 16th, 2025", description: "AutoHotkey macro with hold-M1, green reinforce, golden tongue, and roll-parry macros.", url: r2 + "evil_macro.zip", image: "evilmacro" },
  { type: "ahk", title: "mimo's macro.ahk", creator: "gucc1fly", added: "Sep 14th, 2025", description: "AutoHotkey macro by former Godseeker gucc1fly (also known as mimo or maciek_cink), with hold-M1 and golden tongue macros.", url: r2 + "mimo%27s%20macro.ahk" },
  { type: "exe", title: "spamclick.exe", creator: "grap", added: "Sep 13th, 2025", description: "Compiled AutoHotkey hold-M1 macro by former Godseeker grap. If it asks for a password, enter anything (for example, 1) and keep submitting until the popup closes.", url: r2 + "spamclick.exe", triage: "https://tria.ge/261215-1r4tbsyy9j", score: "1/10" },
  { type: "ahk", title: "spamclick-decompiled.ahk", creator: "orxginaldw", added: "Sep 13th, 2025", description: "Source code for spamclick.exe.", url: r2 + "spamclick-decompiled.ahk" },
  { type: "zip", title: "gold-menu-decompiled.zip", creator: "orxginaldw", added: "Sep 6th, 2025", description: "Python source code for a Deepwoken macro menu that bundles many macros from the creator's public uploads.", url: r2 + "gold_menu_decompiled.zip", image: "goldmenu" },
  { type: "exe", title: "akai4.3.exe", creator: "pendant", added: "Sep 5th, 2025", description: "Popular AutoHotkey macro built for older Deepwoken UI; many macros no longer work as expected.", url: r2 + "Officer.zip", image: "akai", triage: "https://tria.ge/261215-v8yezsha89", score: "3/10" },
  { type: "zip", title: "akai4.3-patched.zip", creator: "orxginaldw", added: "Sep 6th, 2025", description: "Bypasses the Akai 4.3 license check.", url: r2 + "Officer-patched.zip", image: "akai" },
  { type: "zip", title: "akai4.3-decompiled.zip", creator: "orxginaldw", added: "Sep 6th, 2025", description: "Full Akai 4.3 source code, untouched and unpatched.", url: r2 + "Officer-decompiled.zip", image: "akai" },
  { type: "json", title: "ClientAppSettings.json", creator: "reddice", added: "Sep 6th, 2025", description: "Leaked fflags from a Godseeker known as mervonz, or so I was told (slightly edited by me and reddice).", url: r2 + "ClientAppSettings.json" },
  { type: "exe", title: "Pawstrap, Deprecated", creator: "orxginaldw", added: "Oct 30th, 2026", description: "Fully cracked. Skips login so you do not need an account. If this stops working, I will not fix it because Pawstrap is too unpopular for me to care, almost no one uses it anyway, and Merostrap is better.", url: r2 + "Patch.exe", image: "pawstrap", triage: "https://tria.ge/261215-xr3z9acs4r", score: "7-8/10" },
  { type: "exe", title: "Binwoken.exe, Deprecated", creator: "orxginaldw", added: "Aug 18th, 2026", description: "Restores the old Deepwoken server list so you can see and join every server. After the Chaos update the in-game list hides or buries a lot of servers based on your PvP score. You must be on <a href='https://offsets.imtheo.lol/docs/live-channel' target='_blank' rel='noreferrer'>Roblox Live Version</a> for it to work. API key required — generate it from Settings.", url: r2 + "Binwoken.exe", image: "binwoken", triage: "https://tria.ge/261215-xhgqnaxz2q", score: "7/10" },
  { type: "lua", title: "HamsternalDecompiled.lua, Deprecated", creator: "orxginaldw", added: "Apr 2nd, 2026", description: "Hamsternal's Deepwoken plugin script, decompiled from version 1.0.7. I discontinued decompiling further versions because I have made up with the owners. Obfuscation method is repeating-key XOR.", url: r2 + "main.lua" },
  { type: "zip", title: "HamsternalPatch.zip, Deprecated", creator: "orxginaldw", added: "Mar 19th, 2026", description: "Hamsternal is a Deepwoken external with features like voiding mobs, no fall, fly, and a Lua scripting API, and it costs about $5. This zip includes a program that downloads the latest version, launches it with a bypassed whitelist, and lets you use it for free. If this gets patched, I will stop cracking it because I have made up with the owners.", url: r2 + "HamsternalPatch.zip", image: "hamsternal", triage: "https://tria.ge/261215-xt6txshh29", score: "1-7/10" },
  { type: "zip", title: "evolution.zip, Deprecated", creator: "orxginaldw", added: "Sep 18th, 2025", description: "AutoHotkey macro with a C++ ImGui backend that bundles public macros from popular YouTubers and Godseekers into one open-source menu. It also has OCR profile switching that auto-detects character slots for different build settings. This project is discontinued.", url: "https://www.evolutionary.site/", external: true, image: "evolution" },
  { type: "zip", title: "astral_client.zip, Deprecated", creator: "orxginaldw", added: "Aug 11th, 2025", description: "Formerly known as Kintama Macro, now rebranded as Astral Client. It was known for a build stealer and a username-based server finder. The build stealer could capture pre-shrine and post-shrine stats, talents, and oath into a deepwoken.co/builder link, while the server finder could locate a target's server and luminant from the main menu. This project is discontinued.", url: "https://astralclient.cc", external: true, image: "astralclient" },
];

export default function DownloadsPage() {
  const { searchQuery, user, loaded } = useOutletContext<{ searchQuery: string; user: User | null; loaded: boolean }>();
  const [pick, setPick] = useState<(typeof files)[number] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const shown = files.filter((file) => (file.title + " " + file.creator).toLowerCase().includes(searchQuery.trim().toLowerCase()));

  useEffect(() => {
    api.downloads().then(setCounts);
  }, []);

  useEffect(() => {
    if (!pick) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPick(null);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [pick]);

  if (!loaded) return <DownloadsSkeleton />;

  return (
    <>
      <main className="page">
        <div className="mb-4">
          <p className="m-0 text-sm text-muted-foreground">
            Showing <b className="font-semibold text-foreground">{shown.length}</b> of <b className="font-semibold text-foreground">{files.length}</b> patches
          </p>
        </div>
        <div className="relative grid grid-cols-[repeat(auto-fill,minmax(272px,1fr))] gap-4">
          <AnimatePresence mode="popLayout">
            {shown.map((file, index) => (
              <motion.article
                key={file.title}
                layout="position"
                initial={enter}
                animate={rest}
                exit={leave}
                transition={{ ...stagger(index), layout: modalSpring }}
                className="card flex cursor-pointer flex-col overflow-hidden"
                onClick={() => setPick(file)}
              >
                <div className="relative h-[160px] w-full overflow-hidden bg-tile">
                  {file.image ? (
                    <img src={"/images/" + file.image + ".png"} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
                  ) : (
                    <img src={"/images/" + file.type + ".png"} alt="" className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 object-contain" />
                  )}
                  <span className="glass absolute bottom-3 left-3 z-[1] flex items-center gap-1.5 rounded-lg px-1.5 py-1">
                    <img src="/images/windows.png" alt="" className="h-[16px] w-[16px] shrink-0 object-contain" />
                    <img src={"/images/" + file.type + ".png"} alt="" className="h-5 w-5 shrink-0 object-contain" />
                  </span>
                </div>
                <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-3.5">
                  <h2 className="m-0 line-clamp-2 text-[16px] font-bold leading-snug tracking-tight text-foreground">{file.title}</h2>
                  <p className="m-0 mt-1.5 text-[12px] text-muted-foreground">
                    {file.added} by {file.creator}
                  </p>
                  <p className="m-0 mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-muted-foreground [&_a]:text-primary [&_a]:underline" dangerouslySetInnerHTML={{ __html: file.description }} />
                  <div className="mt-auto pt-4">
                    {file.url.startsWith(r2) ? (
                      <button type="button" className="btn-dark h-9 w-full text-[13px]" onClick={(event) => { event.stopPropagation(); setPick(file); }}>
                        <Download size={15} strokeWidth={2.25} />
                        Download
                      </button>
                    ) : (
                      <a href={file.url} target={file.external ? "_blank" : undefined} rel="noopener" className="btn-dark h-9 w-full text-[13px] hover:no-underline" onClick={(event) => event.stopPropagation()}>
                        <ExternalLink size={15} strokeWidth={2.25} />
                        Open
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </main>
      <AnimatePresence>
        {pick && (
          <motion.div key="pick" className="modal-scrim z-[400]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setPick(null)}>
            <motion.div className="modal w-[min(720px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
              <div className={"relative shrink-0 border-b border-border px-5 py-4 " + (pick.triage ? "pr-36" : "pr-12")}>
                {pick.triage && (
                  <button
                    type="button"
                    aria-label={"Triage " + pick.score}
                    className="absolute right-14 top-3 z-10 flex h-8 items-stretch overflow-hidden rounded-lg border border-[var(--glass-border)] bg-[var(--chip-bg)] text-[11px] font-semibold hover:bg-card-hover"
                    onClick={() => {
                      window.open(pick.triage, "_blank", "noopener,noreferrer");
                      window.open("https://tria.ge/docs/scoring/", "_blank", "noopener,noreferrer");
                    }}
                  >
                    <span className="flex items-center gap-1 px-2 text-muted-foreground">
                      <span className="grid h-3.5 w-3.5 shrink-0 place-items-center">
                        <Icons name="triage" />
                      </span>
                      Triage
                    </span>
                    <span className="flex items-center border-l border-[var(--glass-border)] px-2 text-foreground">{pick.score}</span>
                  </button>
                )}
                <button type="button" aria-label="Close" className="modal-close" onClick={() => setPick(null)}>
                  <X size={18} />
                </button>
                <h2 className="m-0 truncate text-[18px] font-bold tracking-tight">{pick.title}</h2>
                <p className="m-0 mt-1 text-[12px] text-muted-foreground">
                  .{pick.type} · {pick.added} by {pick.creator}
                  {pick.url.startsWith(r2) && <> · {counts[decodeURIComponent(pick.url.slice(r2.length))]} downloads</>}
                </p>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="bg-[var(--modal-soft-bg)] p-4">
                  {pick.image ? (
                    <img src={"/images/" + pick.image + ".png"} alt="" className="max-h-[min(42vh,420px)] w-full rounded-lg object-contain" />
                  ) : (
                    <div className="grid h-40 place-items-center rounded-lg bg-tile">
                      <img src={"/images/" + pick.type + ".png"} alt="" className="h-14 w-14 object-contain" />
                    </div>
                  )}
                </div>
                <p className="m-0 px-5 py-4 text-[14px] leading-relaxed text-foreground [&_a]:text-primary [&_a]:underline" dangerouslySetInnerHTML={{ __html: pick.description }} />
              </div>
              <div className="flex shrink-0 flex-col gap-2 border-t border-border p-4">
                {pick.url.startsWith(r2) ? (
                  <>
                    <button type="button" className="btn-dark h-10 w-full" onClick={() => api.link({ file: decodeURIComponent(pick.url.slice(r2.length)) }).then((row) => { location.href = row.url })}>
                      <span className="grid h-[18px] w-[18px] place-items-center">
                        <Icons name="linkvertise" />
                      </span>
                      Watch ad to download
                    </button>
                    <div className="flex items-center gap-3">
                      <span className="h-px min-w-4 flex-1 bg-border" />
                      <span className="shrink-0 text-[11px] uppercase tracking-[0.08em] text-muted-foreground">or</span>
                      <span className="h-px min-w-4 flex-1 bg-border" />
                    </div>
                    <button type="button" className="btn-dark h-10 w-full" disabled={!user || user.credits < 1} onClick={() => api.file({ file: decodeURIComponent(pick.url.slice(r2.length)) }).then((row) => { window.dispatchEvent(new Event("user-changed")); location.href = row.url })}>
                      <Coins size={15} strokeWidth={2.25} />
                      Download for 1 credit
                    </button>
                  </>
                ) : (
                  <a href={pick.url} target={pick.external ? "_blank" : undefined} rel="noopener" className="btn-dark h-10 w-full hover:no-underline">
                    <ExternalLink size={15} strokeWidth={2.25} />
                    Open
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
