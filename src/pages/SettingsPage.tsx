import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeftRight, Coins, Copy, Eye, EyeOff, LogIn, Pencil, RefreshCw, Save, X } from "lucide-react";
import { api, User } from "../api";
import { enter, fade, leave, modalSpring, rest } from "../motion";
import { SettingsSkeleton } from "../skeletons";

const row = "grid grid-cols-[120px_minmax(0,1fr)_88px] items-center gap-3 py-3 max-sm:grid-cols-1 max-sm:[&>button]:justify-self-start max-sm:[&>a]:justify-self-start [&>button]:justify-self-end [&>a]:justify-self-end";

export default function SettingsPage() {
  const { user, setUser, openAuth, loaded } = useOutletContext<{ user: User | null; setUser: (user: User) => void; openAuth: () => void; loaded: boolean }>();
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(false);
  const [modal, setModal] = useState(false);
  const [send, setSend] = useState(false);
  const [email, setEmail] = useState("");
  const [friend, setFriend] = useState("");
  const [amount, setAmount] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!wait) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  const closeModal = () => {
    setModal(false);
    setChallenge("");
    setCode("");
    setError("");
    setWait(0);
  };

  const saveEmail = () =>
    api.email({ email }).then((row) => {
      if (row.message) {
        setError(row.message);
        return;
      }
      setChallenge(row.challenge!);
      setCode("");
      setWait(30);
      setError("");
    });

  const verifyEmail = () =>
    api.confirm({ challenge, code }).then((row) => {
      if (row.message) {
        setError(row.message);
        return;
      }
      setUser(row);
      closeModal();
    });

  const closeSend = () => {
    setSend(false);
    setError("");
  };

  const transfer = () =>
    api.transfer({ email: friend, credits: Number(amount) }).then((row) => {
      if (row.message) {
        setError(row.message);
        return;
      }
      setUser(row);
      closeSend();
    });

  if (!loaded) return <SettingsSkeleton />;

  if (!user) {
    return (
      <main className="page-center text-center">
        <h2 className="m-0 text-xl font-bold tracking-tight">Login to manage settings</h2>
        <p className="m-0 mt-2 text-sm text-muted-foreground">Account and API key need an account.</p>
        <button type="button" className="btn-dark mt-5" onClick={() => openAuth()}>
          <LogIn size={15} strokeWidth={2.25} />
          Login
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
              <div className="text-xs font-semibold text-muted-foreground">Email</div>
              <div>{user.email}</div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setEmail(user.email);
                  setChallenge("");
                  setCode("");
                  setError("");
                  setModal(true);
                }}
              >
                <Pencil size={14} strokeWidth={2.25} />
                Edit
              </button>
            </div>
            <div className={row}>
              <div className="text-xs font-semibold text-muted-foreground">Credits</div>
              <div className="inline-flex items-center gap-1.5">
                <Coins size={14} strokeWidth={2.25} />
                {user.credits}
              </div>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setFriend("");
                  setAmount("");
                  setError("");
                  setSend(true);
                }}
              >
                <ArrowLeftRight size={14} strokeWidth={2.25} />
                Transfer
              </button>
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
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  navigator.clipboard.writeText(user.key);
                  setDone(true);
                  setTimeout(() => setDone(false), 1200);
                }}
              >
                <Copy size={14} strokeWidth={2.25} />
                {done ? "Copied" : "Copy"}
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
          {modal && (
            <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={closeModal}>
              <motion.div className="modal w-[min(440px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
                <div className="relative px-[18px] pb-5 pt-4">
                  <button type="button" aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-card-hover hover:text-foreground" onClick={closeModal}>
                    <X size={18} />
                  </button>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Settings</div>
                  <h2 className="mb-4 pr-8 text-[22px] font-bold tracking-[-0.03em]">{challenge ? "Enter code" : "Edit email"}</h2>
                  {challenge ? (
                    <>
                      <p className="mb-3.5 text-[13px] text-muted-foreground">We sent a code to {email}</p>
                      <label className="mb-1.5 block text-[13px] font-semibold">Login code</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        className={"field mb-3.5 h-9 w-full" + (error === "Incorrect code" ? " !border-[#ed4245]" : "")}
                        value={code}
                        onChange={(event) => {
                          setCode(event.target.value);
                          setError("");
                        }}
                        onKeyDown={(event) => event.key === "Enter" && verifyEmail()}
                      />
                      {error && <p className="mb-3.5 text-[13px] text-[#ed4245]">{error}</p>}
                      <button type="button" className="btn-dark h-9 w-full" disabled={code.trim().length < 6} onClick={verifyEmail}>
                        <Save size={15} strokeWidth={2.25} />
                        Verify
                      </button>
                      <button
                        type="button"
                        className="btn-ghost mt-2 h-9 w-full"
                        disabled={wait > 0}
                        onClick={() => {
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
                        }}
                      >
                        {wait ? "Resend in " + wait + "s" : "Resend code"}
                      </button>
                    </>
                  ) : (
                    <>
                      <label className="mb-1.5 block text-[13px] font-semibold">Email</label>
                      <input
                        type="email"
                        className={"field mb-3.5 h-9 w-full" + (error === "Email is already registered." ? " !border-[#ed4245]" : "")}
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setError("");
                        }}
                        onKeyDown={(event) => event.key === "Enter" && saveEmail()}
                      />
                      {error && <p className="mb-3.5 text-[13px] text-[#ed4245]">{error}</p>}
                      <button type="button" className="btn-dark h-9 w-full" disabled={!email.trim() || email === user.email} onClick={saveEmail}>
                        <Save size={15} strokeWidth={2.25} />
                        Send code
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {send && (
            <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={closeSend}>
              <motion.div className="modal w-[min(440px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
                <div className="relative px-[18px] pb-5 pt-4">
                  <button type="button" aria-label="Close" className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-card-hover hover:text-foreground" onClick={closeSend}>
                    <X size={18} />
                  </button>
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">Billing</div>
                  <h2 className="mb-4 pr-8 text-[22px] font-bold tracking-[-0.03em]">Transfer credits</h2>
                  <label className="mb-1.5 block text-[13px] font-semibold">Email</label>
                  <input
                    type="email"
                    className={"field mb-3.5 h-9 w-full" + (error === "Account not found" || error === "You cannot transfer credits to yourself" ? " !border-[#ed4245]" : "")}
                    value={friend}
                    onChange={(event) => {
                      setFriend(event.target.value);
                      setError("");
                    }}
                    onKeyDown={(event) => event.key === "Enter" && transfer()}
                  />
                  <label className="mb-1.5 block text-[13px] font-semibold">Amount</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className={"field mb-3.5 h-9 w-full" + (error === "402: Not enough credits" ? " !border-[#ed4245]" : "")}
                    value={amount}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setError("");
                    }}
                    onKeyDown={(event) => event.key === "Enter" && transfer()}
                  />
                  {error && <p className="mb-3.5 text-[13px] text-[#ed4245]">{error}</p>}
                  <button type="button" className="btn-dark h-9 w-full" disabled={!friend.trim() || !amount.trim()} onClick={transfer}>
                    <ArrowLeftRight size={15} strokeWidth={2.25} />
                    Transfer credits
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
  );
}
