import { ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CircleDollarSign, Coins, Download, FileCode2, HelpCircle, LayoutDashboard, LogIn, LogOut, Menu, Moon, Search, Settings, Sun, User as UserIcon, X } from "lucide-react";
import Modal, { ModalId, modalHrefs } from "./pages/Modal";
import AuthModal from "./pages/AuthModal";
import ServiceIcon from "./ServiceIcon";
import { docsNav } from "./docsNav";
import { api, User } from "./api";
import { pageTransition } from "./motion";

const pages: Record<string, { name: string }> = {
  "/": { name: "Downloads" },
  "/dashboard": { name: "Dashboard" },
  "/instances": { name: "Instances" },
  "/create": { name: "Create webhook" },
  "/docs": { name: "REST API" },
  "/billing": { name: "Billing" },
  "/settings": { name: "Settings" },
  "/chime": { name: "Chime Leaderboard" },
  "/server": { name: "Deepwoken Server Finder" },
  "/shrine": { name: "Reverse Shrine" },
  "/stock": { name: "Traan Stock" },
};

const mainNav = [
  { label: "Downloads", href: "/", icon: <Download className="h-full w-full" strokeWidth={1.8} /> },
  { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-full w-full" strokeWidth={1.8} /> },
  { label: "Instances", href: "/instances", icon: <ServiceIcon name="compute" /> },
  { label: "Server Finder", href: "/server", icon: <ServiceIcon name="deepwoken" /> },
  { label: "Chime", href: "/chime", icon: <ServiceIcon name="table" /> },
  { label: "Billing", href: "/billing", icon: <ServiceIcon name="chart" /> },
  { label: "REST API", href: "/docs", icon: <ServiceIcon name="rest" /> },
];

const generalNav = [
  { label: "Settings", href: "/settings", icon: <Settings className="h-full w-full" strokeWidth={1.8} /> },
  { label: "Help", href: "https://discord.gg/RzGnytNDRR", icon: <HelpCircle className="h-full w-full" strokeWidth={1.8} />, external: true },
];

const searchCatalog = {
  Resources: [
    { label: "Chime Leaderboard", tag: "Identity", href: "/chime" },
    { label: "Traan Stock", tag: "API", href: "/stock" },
    { label: "Server Finder", tag: "Identity", href: "/server" },
    { label: "Instances", tag: "Compute", href: "/instances" },
  ],
  Services: [
    { label: "Instances", tag: "Compute", href: "/instances" },
    { label: "Create webhook", tag: "Compute", href: "/create" },
    { label: "Chime Leaderboard", tag: "Identity", href: "/chime" },
    { label: "Traan Stock", tag: "API", href: "/stock" },
    { label: "REST API", tag: "Developer", href: "/docs" },
    { label: "Server Finder", tag: "Identity", href: "/server" },
  ],
  Documentation: [
    { label: "GET /v1/servers — live server list", tag: "API", href: "/docs#servers" },
    { label: "POST /v1/search — find a user or guild", tag: "API", href: "/docs#search" },
    { label: "GET /v1/stock — Traan stock", tag: "API", href: "/docs#stock" },
  ],
  Downloads: [
    { label: "Binwoken.exe", tag: "Tool", href: "/" },
    { label: "e-girl.exe", tag: "Tool", href: "/" },
    { label: "evil_macro.zip", tag: "Macro", href: "/" },
  ],
};

const iconButton = "icon-btn";
const userLink = "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-[9px] text-left hover:bg-card-hover hover:no-underline [&>svg]:h-4 [&>svg]:w-4 [&>svg]:text-muted-foreground";

function ThemeButton() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  return (
    <button
      type="button"
      className={iconButton + " ml-auto shrink-0"}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => {
        const next = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", next);
        localStorage.setItem("theme", next ? "dark" : "light");
        (document.querySelector('meta[name="theme-color"]') as HTMLMetaElement).setAttribute("content", next ? "#12151f" : "#e8edff");
        window.dispatchEvent(new Event("themechange"));
        setDark(next);
      }}
    >
      {dark ? <Sun size={16} strokeWidth={2} /> : <Moon size={16} strokeWidth={2} />}
    </button>
  );
}

export default function Shell() {
  const location = useLocation();
  const navigate = useNavigate();
  const onDownloads = location.pathname === "/";
  const onDocs = location.pathname === "/docs";
  const [docsActive, setDocsActive] = useState(() => window.location.hash.slice(1) || "overview");
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [userOpen, setUserOpen] = useState(false);
  const [modal, setModal] = useState<ModalId | null>(null);
  const [auth, setAuth] = useState<"signin" | "signup" | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const searchWrap = useRef<HTMLDivElement>(null);
  const userMenu = useRef<HTMLDivElement>(null);
  const signedIn = Boolean(localStorage.getItem("token"));
  const initials = user ? (user.first_name[0] + user.last_name[0]).toUpperCase() : "";
  const displayName = user ? user.first_name + " " + user.last_name : "";
  const page = pages[location.pathname] || { name: "Binwoken" };
  const activePath = location.pathname;

  const openModal = (id: ModalId) => {
    setModal(id);
    setNavOpen(false);
    setSearchOpen(false);
  };

  function PanelLink({ href, className, children, onNavigate }: { href: string; className: string; children: ReactNode; onNavigate?: () => void }) {
    if (href === "/signin" || href === "/signup") {
      return (
        <button
          type="button"
          className={className + " w-full border-0 bg-transparent text-left"}
          onClick={() => {
            openAuth(href === "/signup" ? "signup" : "signin");
            onNavigate?.();
          }}
        >
          {children}
        </button>
      );
    }
    const id = modalHrefs[href];
    if (id) {
      return (
        <button
          type="button"
          className={className + " w-full border-0 bg-transparent text-left"}
          onClick={() => {
            openModal(id);
            onNavigate?.();
          }}
        >
          {children}
        </button>
      );
    }
    if (href.startsWith("http")) {
      return (
        <a href={href} target="_blank" rel="noopener" className={className} onClick={onNavigate}>
          {children}
        </a>
      );
    }
    return (
      <Link to={href} className={className} onClick={onNavigate}>
        {children}
      </Link>
    );
  }

  function NavItem({ label, href, icon, external }: { label: string; href: string; icon: ReactNode; external?: boolean }) {
    const active = !external && (href === "/" ? activePath === "/" : activePath === href || activePath.startsWith(href + "/"));
    const className = "nav-item " + (active ? "nav-item-active" : "nav-item-idle");
    return (
      <PanelLink href={href} className={className} onNavigate={() => setNavOpen(false)}>
        <span className="grid h-[18px] w-[18px] shrink-0 place-items-center">{icon}</span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
      </PanelLink>
    );
  }

  const closeAuth = () => {
    setAuth(null);
    if (location.pathname === "/signin" || location.pathname === "/signup") navigate("/", { replace: true });
  };

  const openAuth = (mode: "signin" | "signup") => {
    setModal(null);
    setAuth(mode);
    setNavOpen(false);
    setSearchOpen(false);
    setUserOpen(false);
  };

  useLayoutEffect(() => {
    if (location.pathname === "/signin") {
      setAuth("signin");
      navigate("/", { replace: true });
      return;
    }
    if (location.pathname === "/signup") {
      setAuth("signup");
      navigate("/", { replace: true });
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    setNavOpen(false);
    setSearchOpen(false);
    setUserOpen(false);
    setSearchQuery("");
  }, [location.pathname]);

  useEffect(() => {
    if (!onDocs) return;
    const sync = () => setDocsActive(window.location.hash.slice(1) || "overview");
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [onDocs, location.hash]);


  useEffect(() => {
    if (!signedIn) return;
    const sync = () => api.me().then(setUser);
    sync();
    window.addEventListener("user-changed", sync);
    return () => window.removeEventListener("user-changed", sync);
  }, [signedIn]);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", navOpen);
  }, [navOpen]);

  useEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (searchWrap.current && !searchWrap.current.contains(target)) setSearchOpen(false);
      if (userMenu.current && !userMenu.current.contains(target)) setUserOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setNavOpen(false);
      setSearchOpen(false);
      setUserOpen(false);
      setModal(null);
      setAuth((current) => {
        if (current && (window.location.pathname === "/signin" || window.location.pathname === "/signup")) {
          navigate("/", { replace: true });
        }
        return null;
      });
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);


  const query = searchQuery.trim().toLowerCase();
  const searchHits = (items: { label: string; tag: string; href: string }[]) =>
    query ? items.filter((item) => (item.label + " " + item.tag).toLowerCase().includes(query)).slice(0, 6) : items.slice(0, 4);

  const sidebar = (
    <div className="flex h-full min-h-0 flex-col">
      <Link to="/" className="flex items-center gap-3 px-5 pb-5 pt-6 text-[21px] font-bold tracking-[-0.04em] hover:no-underline" onClick={() => setNavOpen(false)}>
        <svg className="box-content h-7 w-7 border-r border-border/70 pr-3" viewBox="470 265 600 480" fill="currentColor">
          <path fillRule="evenodd" d="M 478.643 274.659 C 480.554 279.200, 496.432 321.938, 505.705 347.500 L 512.235 365.500 511.585 386.500 C 511.227 398.050, 510.061 428.200, 508.993 453.500 C 504.700 555.231, 499.010 709.984, 499.004 725.216 L 499 734.933 511.112 726.216 C 541.952 704.021, 566.229 686.466, 585.930 672.113 C 621.129 646.468, 629.472 640.425, 658.630 619.462 C 692.910 594.815, 699.906 589.651, 699.959 588.958 C 699.982 588.659, 695.805 582.134, 690.677 574.458 C 685.549 566.781, 679.551 557.800, 677.347 554.500 C 675.144 551.200, 669.385 542.425, 664.550 535 C 659.715 527.575, 652.185 516.207, 647.816 509.739 L 639.874 497.977 643.167 495.239 C 644.979 493.732, 652.688 487.100, 660.300 480.500 C 667.911 473.900, 676.286 466.700, 678.912 464.500 C 688.607 456.375, 705.697 441.481, 712.245 435.448 L 718.990 429.234 674.245 399.747 C 649.635 383.529, 618.250 362.851, 604.500 353.796 C 590.750 344.741, 568.925 330.358, 556 321.834 C 514.600 294.529, 491.128 279.323, 480.263 272.770 L 477.026 270.818 478.643 274.659 M 1045.466 322.220 C 1027.077 338.132, 1003.309 358.921, 986.037 374.198 L 971.213 387.311 966.188 407.406 C 948.789 476.984, 926.008 566.855, 925.273 568.819 C 924.292 571.440, 927.300 574.698, 882.580 522.580 C 879.786 519.324, 873.065 511.771, 867.645 505.795 C 859.174 496.454, 857.573 495.109, 856.238 496.214 C 854.378 497.754, 824.901 530.228, 801.878 556.100 L 785.326 574.701 781.694 561.100 C 779.696 553.620, 775.744 538.050, 772.911 526.500 C 768.491 508.478, 750.270 435.751, 749.697 433.842 C 749.310 432.552, 721.685 455.386, 686.163 486.359 C 681.027 490.836, 676.190 494.860, 675.413 495.300 C 673.368 496.457, 673.618 497.498, 677.326 503.298 C 679.156 506.159, 683.141 512.775, 686.183 518 C 689.225 523.225, 696.886 536.050, 703.209 546.500 C 709.531 556.950, 719.345 573.375, 725.019 583 C 730.692 592.625, 743.291 613.775, 753.016 630 C 762.741 646.225, 773.950 665.049, 777.926 671.830 L 785.155 684.160 789.828 678.204 C 792.397 674.928, 802.395 662.404, 812.045 650.374 C 831.261 626.416, 849.945 602.695, 854.256 596.781 C 855.772 594.701, 857.402 593, 857.878 593 C 858.354 593, 862.810 598.063, 867.780 604.250 C 872.750 610.438, 881.020 620.499, 886.158 626.608 C 891.296 632.718, 908.166 652.829, 923.647 671.300 L 951.794 704.884 954.935 693.692 C 956.662 687.536, 966.177 652.800, 976.078 616.500 C 985.979 580.200, 998.755 533.400, 1004.467 512.500 C 1020.710 453.076, 1043.796 367.437, 1052.990 332.500 C 1054.727 325.900, 1056.766 318.363, 1057.520 315.750 C 1058.275 313.137, 1058.788 311, 1058.662 311 C 1058.535 311, 1052.597 316.049, 1045.466 322.220 M 567.381 440.960 C 567.494 466.788, 567.792 488.125, 568.043 488.376 C 568.533 488.866, 582.577 477.115, 598.969 462.500 C 604.521 457.550, 611.412 451.526, 614.282 449.113 C 621.465 443.073, 629.196 435.851, 628.815 435.537 C 628.458 435.242, 612.971 424.676, 599.500 415.538 C 594.550 412.180, 585.486 405.960, 579.359 401.716 C 573.231 397.472, 567.983 394, 567.696 394 C 567.409 394, 567.267 415.132, 567.381 440.960 M 567.678 522.396 C 567.386 523.157, 567.126 545.502, 567.101 572.051 L 567.054 620.322 569.777 617.814 C 572.950 614.892, 592.089 598.324, 599.020 592.500 C 617.065 577.338, 622.598 572.674, 623.301 572.030 C 623.742 571.627, 617.462 565.268, 609.345 557.899 C 601.228 550.529, 589.854 540.071, 584.068 534.658 C 571.044 522.471, 568.407 520.498, 567.678 522.396" />
        </svg>
        Binwoken
      </Link>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Main menu</div>
        <div className="grid gap-0.5">
          {mainNav.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
        </div>
        <div className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">General</div>
        <div className="grid gap-0.5">
          {generalNav.map((item) => (
            <NavItem key={item.label} {...item} />
          ))}
          {signedIn ? (
            <button type="button" className="nav-item nav-item-idle border-0 bg-transparent text-left" onClick={() => api.logout().then(() => openAuth("signin"))}>
              <LogOut size={18} strokeWidth={1.8} />
              Logout
            </button>
          ) : (
            <button type="button" className="nav-item nav-item-idle border-0 bg-transparent text-left" onClick={() => openAuth("signin")}>
              <LogIn size={18} strokeWidth={1.8} />
              Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );


  const docsRail = (
    <div className="docs-rail">
      <nav aria-label="API documentation">
        {docsNav.map((group) => (
          <div key={group.label} className="docs-nav-group">
            <div className="docs-parent">{group.label}</div>
            <div className="docs-subtabs">
              {group.items.map((item) => (
                <a
                  key={item.id}
                  href={"#" + item.id}
                  aria-current={docsActive === item.id ? "page" : undefined}
                  onClick={() => setDocsActive(item.id)}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className={"min-h-screen " + (onDocs ? "lg:pl-[492px]" : "lg:pl-[260px]")}>
      <aside className="glass-nav fixed inset-y-0 left-0 z-[90] hidden w-[260px] lg:block">{sidebar}</aside>
      {onDocs && <aside className="glass-nav fixed inset-y-0 left-[260px] z-[90] hidden w-[232px] border-l border-border/40 lg:block">{docsRail}</aside>}

      <div className={"fixed inset-0 z-[110] bg-slate-900/30 transition-opacity duration-200 lg:hidden " + (navOpen ? "opacity-100" : "pointer-events-none opacity-0")} onClick={() => setNavOpen(false)} />
      <aside
        className={
          "glass-nav fixed inset-y-0 left-0 z-[120] w-[min(300px,88vw)] transition-transform duration-[280ms] ease-binwoken lg:hidden " +
          (navOpen ? "translate-x-0" : "-translate-x-[105%]")
        }
      >
        <button type="button" aria-label="Close menu" className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-card-hover" onClick={() => setNavOpen(false)}>
          <X size={18} />
        </button>
        {sidebar}
        {onDocs && <div className="mt-2 border-t border-border/50 pt-2">{docsRail}</div>}
      </aside>

      {onDocs && (
        <div className="docs-mobile lg:hidden">
          <div className="docs-mobile-scroll">
            {docsNav.flatMap((group) =>
              group.items.map((item) => (
                <a
                  key={item.id}
                  href={"#" + item.id}
                  aria-current={docsActive === item.id ? "page" : undefined}
                  className={"shrink-0 rounded-lg px-3 py-2 text-[12px] font-medium no-underline " + (docsActive === item.id ? "bg-[oklch(var(--primary)/0.12)] text-primary" : "text-muted-foreground")}
                  onClick={() => setDocsActive(item.id)}
                >
                  {item.label}
                </a>
              )),
            )}
          </div>
        </div>
      )}

      <header className="relative z-[80] flex h-[76px] items-center gap-3 bg-transparent px-6 max-sm:px-3">
        <button type="button" aria-label="Open menu" className={iconButton + " lg:hidden"} onClick={() => setNavOpen(true)}>
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <h1 className="m-0 truncate text-[24px] font-bold leading-tight tracking-[-0.04em]">{page.name}</h1>
        </div>
        <ThemeButton />
        <div className="relative w-full max-w-[380px] max-md:max-w-none max-md:flex-1" ref={searchWrap}>
          <div className="field flex h-11 items-center gap-2.5 !px-3.5">
            <Search size={16} className="shrink-0 text-muted-foreground" />
            <input
              type="search"
              autoComplete="off"
              placeholder={onDownloads ? "Search by title or creator" : "Search Binwoken"}
              className="min-w-0 flex-1 border-0 bg-transparent text-sm leading-none outline-none [&::-webkit-search-cancel-button]:appearance-none"
              value={searchQuery}
              onFocus={() => {
                if (!onDownloads) setSearchOpen(true);
              }}
              onClick={() => {
                if (!onDownloads) setSearchOpen(true);
              }}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>
          {searchOpen && !onDownloads && (
            <div className="glass absolute left-0 right-0 top-[calc(100%+8px)] z-[110] max-h-[min(70vh,480px)] overflow-auto rounded-xl animate-in fade-in slide-in-from-top-2 duration-200">
              {Object.entries(searchCatalog).map(([group, items]) => (
                <div key={group} className="border-b border-border px-3 py-3 last:border-0">
                  <div className="mb-2 px-2 text-[12px] font-semibold text-muted-foreground">{group}</div>
                  {searchHits(items).map((item) => (
                    <PanelLink
                      key={item.label}
                      href={item.href}
                      className="flex items-baseline justify-between gap-2.5 rounded-lg px-2.5 py-2 hover:bg-card-hover hover:no-underline"
                      onNavigate={() => setSearchOpen(false)}
                    >
                      <span className="text-sm font-medium">{item.label}</span>
                      <span className="text-xs text-muted-foreground">{item.tag}</span>
                    </PanelLink>
                  ))}
                  {!searchHits(items).length && <div className="px-2.5 py-2 text-[13px] text-muted-foreground">No results</div>}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {signedIn ? (
            <div className="relative" ref={userMenu}>
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2.5 hover:bg-card-hover"
                onClick={() => setUserOpen(!userOpen)}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-[12px] font-semibold text-primary">{initials || "?"}</span>
                <span className="hidden max-w-[120px] truncate text-[13px] font-semibold sm:block">{displayName || "Account"}</span>
              </button>
              {userOpen && user && (
                <div className="drop w-60 p-1">
                  <div className="mb-1 flex items-center gap-2.5 border-b border-border px-2.5 pb-3 pt-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{initials}</span>
                    <div>
                      <div className="text-sm font-semibold">{displayName}</div>
                      <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Coins size={12} strokeWidth={2.25} />
                        {user.credits} credits
                      </div>
                    </div>
                  </div>
                  <Link to="/settings" className={userLink}>
                    <UserIcon />
                    Account settings
                  </Link>
                  <Link to="/docs" className={userLink}>
                    <FileCode2 />
                    Docs
                  </Link>
                  <Link to="/billing" className={userLink}>
                    <CircleDollarSign />
                    Billing
                  </Link>
                  <div className="my-1 h-px bg-border" />
                  <button type="button" className={userLink + " border-0 bg-transparent text-destructive [&>svg]:text-destructive"} onClick={() => api.logout().then(() => openAuth("signin"))}>
                    <LogOut />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="btn-dark" onClick={() => openAuth("signin")}>
              <LogIn size={15} strokeWidth={2.25} />
              Sign in
            </button>
          )}
        </div>
      </header>

      <motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={pageTransition}>
        <Outlet context={{ openModal, openAuth, user, setUser, searchQuery: onDownloads ? searchQuery : "" }} />
      </motion.div>
      <AnimatePresence>
        {modal && (
          <Modal
            key={modal}
            id={modal}
            onClose={() => setModal(null)}
            onAuth={() => {
              setModal(null);
              openAuth("signin");
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {auth && <AuthModal key={auth} signup={auth === "signup"} onClose={closeAuth} onSwitch={(next) => setAuth(next ? "signup" : "signin")} />}
      </AnimatePresence>
    </div>
  );
}
