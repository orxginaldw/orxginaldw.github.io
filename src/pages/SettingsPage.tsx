import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CircleDollarSign, Coins, Copy, Eye, EyeOff, LogIn, Pencil, RefreshCw, Save, X } from "lucide-react";
import { api, User } from "../api";
import { enter, fade, leave, modalSpring, rest } from "../motion";

const row = "grid grid-cols-[120px_minmax(0,1fr)_88px] items-center gap-3 py-3 max-sm:grid-cols-1 max-sm:[&>button]:justify-self-start max-sm:[&>a]:justify-self-start [&>button]:justify-self-end [&>a]:justify-self-end";

export default function SettingsPage() {
  const { user, setUser, openAuth } = useOutletContext<{ user: User | null; setUser: (user: User) => void; openAuth: (mode: "signin" | "signup") => void }>();
  const [revealed, setRevealed] = useState(false);
  const [modal, setModal] = useState<"name" | "email" | "password" | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [result, setResult] = useState("");

  const saveName = () =>
    api.resetName(firstName, lastName).then(() => {
      setUser({ ...user!, first_name: firstName, last_name: lastName });
      setModal(null);
    });

  const saveEmail = () =>
    api.resetEmail(email).then(() => {
      setUser({ ...user!, email });
      setModal(null);
    });

  const savePassword = () =>
    api.resetPassword(oldPassword, newPassword).then(({ status, body }) => {
      if (status === 400) {
        setResult(body.message);
        return;
      }
      setOldPassword("");
      setNewPassword("");
      setModal(null);
    });

  if (!user) {
    return (
      <main className="page-center text-center">
        <h2 className="m-0 text-xl font-bold tracking-tight">Sign in to manage settings</h2>
        <p className="m-0 mt-2 text-sm text-muted-foreground">Account and API key need an account.</p>
        <button type="button" className="btn-dark mt-5" onClick={() => openAuth("signin")}>
          <LogIn size={15} strokeWidth={2.25} />
          Sign in
        </button>
      </main>
    );
  }

  return (
      <>
        <main className="page-center">
          <section className="card mb-3.5 p-4 pb-5">
            <div className="mb-3.5 text-[15px] font-semibold tracking-tight">Profile</div>
            <div className={row + " border-b border-border"}>
              <div className="text-xs font-semibold text-muted-foreground">Display name</div>
              <div>{user.first_name + " " + user.last_name}</div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setFirstName(user.first_name);
                  setLastName(user.last_name);
                  setModal("name");
                }}
              >
                <Pencil size={14} strokeWidth={2.25} />
                Edit
              </button>
            </div>
            <div className={row + " border-b border-border"}>
              <div className="text-xs font-semibold text-muted-foreground">Email</div>
              <div>{user.email}</div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEmail(user.email);
                  setModal("email");
                }}
              >
                <Pencil size={14} strokeWidth={2.25} />
                Edit
              </button>
            </div>
            <div className={row + " border-b border-border"}>
              <div className="text-xs font-semibold text-muted-foreground">Password</div>
              <div className="font-mono text-[13px]">••••••••</div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setOldPassword("");
                  setNewPassword("");
                  setResult("");
                  setModal("password");
                }}
              >
                <RefreshCw size={14} strokeWidth={2.25} />
                Reset
              </button>
            </div>
            <div className={row}>
              <div className="text-xs font-semibold text-muted-foreground">Credits</div>
              <div className="inline-flex items-center gap-1.5">
                <Coins size={14} strokeWidth={2.25} />
                {user.credits}
              </div>
              <Link to="/billing" className="btn-ghost hover:no-underline">
                <CircleDollarSign size={14} strokeWidth={2.25} />
                Manage
              </Link>
            </div>
          </section>
          <section className="card p-4 pb-5">
            <div className="mb-3.5 text-[15px] font-semibold tracking-tight">API key</div>
            <label htmlFor="api-key" className="mb-1.5 block text-[13px] font-semibold">
              Bearer token
            </label>
            <input
              id="api-key"
              type="text"
              readOnly
              value={revealed ? user.key : "••••••••••••••••••••••••••••••••••••••••••••••••••••••••"}
              className="field mb-3.5 h-9 w-full font-mono text-[13px]"
            />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-ghost" onClick={() => setRevealed(!revealed)}>
                {revealed ? <EyeOff size={14} strokeWidth={2.25} /> : <Eye size={14} strokeWidth={2.25} />}
                {revealed ? "Hide" : "Reveal"}
              </button>
              <button type="button" className="btn-ghost" onClick={() => navigator.clipboard.writeText(user.key)}>
                <Copy size={14} strokeWidth={2.25} />
                Copy
              </button>
              <button
                type="button"
                className="btn-dark"
                onClick={() => api.rotateKey().then((row) => setUser({ ...user, key: row.key }))}
              >
                <RefreshCw size={14} strokeWidth={2.25} />
                Rotate key
              </button>
            </div>
          </section>
        </main>
        <AnimatePresence>
          {modal === "name" && (
            <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setModal(null)}>
              <motion.div className="modal w-[min(440px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
                <div className="relative px-[18px] pb-5 pt-4">
                  <button type="button" aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-card-hover hover:text-foreground" onClick={() => setModal(null)}>
                    <X size={18} />
                  </button>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Profile</div>
                  <h2 className="mb-4 pr-8 text-[22px] font-bold tracking-[-0.03em]">Edit name</h2>
                  <label className="mb-1.5 block text-[13px] font-semibold">First name</label>
                  <input type="text" className="field mb-3.5 h-9 w-full" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
                  <label className="mb-1.5 block text-[13px] font-semibold">Last name</label>
                  <input type="text" className="field mb-3.5 h-9 w-full" value={lastName} onChange={(event) => setLastName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && saveName()} />
                  <button type="button" className="btn-dark h-9 w-full" onClick={saveName}>
                    <Save size={15} strokeWidth={2.25} />
                    Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
          {modal === "email" && (
            <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setModal(null)}>
              <motion.div className="modal w-[min(440px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
                <div className="relative px-[18px] pb-5 pt-4">
                  <button type="button" aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-card-hover hover:text-foreground" onClick={() => setModal(null)}>
                    <X size={18} />
                  </button>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Profile</div>
                  <h2 className="mb-4 pr-8 text-[22px] font-bold tracking-[-0.03em]">Edit email</h2>
                  <label className="mb-1.5 block text-[13px] font-semibold">Email</label>
                  <input type="email" className="field mb-3.5 h-9 w-full" value={email} onChange={(event) => setEmail(event.target.value)} onKeyDown={(event) => event.key === "Enter" && saveEmail()} />
                  <button type="button" className="btn-dark h-9 w-full" onClick={saveEmail}>
                    <Save size={15} strokeWidth={2.25} />
                    Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
          {modal === "password" && (
            <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => setModal(null)}>
              <motion.div className="modal w-[min(440px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
                <div className="relative px-[18px] pb-5 pt-4">
                  <button type="button" aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-card-hover hover:text-foreground" onClick={() => setModal(null)}>
                    <X size={18} />
                  </button>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Profile</div>
                  <h2 className="mb-4 pr-8 text-[22px] font-bold tracking-[-0.03em]">Reset password</h2>
                  <label className="mb-1.5 block text-[13px] font-semibold">Current password</label>
                  <input type="password" className="field mb-3.5 h-9 w-full" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} />
                  <label className="mb-1.5 block text-[13px] font-semibold">New password</label>
                  <input type="password" className="field mb-3.5 h-9 w-full" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} onKeyDown={(event) => event.key === "Enter" && savePassword()} />
                  {result && <p className="mb-3.5 text-[13px] text-muted-foreground">{result}</p>}
                  <button type="button" className="btn-dark h-9 w-full" onClick={savePassword}>
                    <Save size={15} strokeWidth={2.25} />
                    Save
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
  );
}
