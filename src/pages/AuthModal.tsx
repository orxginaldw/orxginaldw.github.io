import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { LogIn, UserPlus, X } from "lucide-react";
import { api } from "../api";
import Turnstile from "../Turnstile";
import { enter, fade, leave, modalSpring, rest } from "../motion";

export default function AuthModal({ signup, onClose, onSwitch }: { signup: boolean; onClose: () => void; onSwitch: (signup: boolean) => void }) {
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);

  const submit = () => {
    if (!token) return;
    (signup
      ? api.signup({ first_name: firstName, last_name: lastName, email, password, turnstile: token })
      : api.signin({ email, password, turnstile: token })
    ).then((row) => {
      if (row.message) {
        setError(row.message);
        setReset((count) => count + 1);
        return;
      }
      onClose();
      navigate("/dashboard");
      window.dispatchEvent(new Event("user-changed"));
    });
  };

  return (
    <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={onClose}>
      <motion.div className="modal w-[min(420px,100%)]" initial={enter} animate={rest} exit={leave} transition={modalSpring} onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <button type="button" aria-label="Close" className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
          <div className="eyebrow mb-2">Account</div>
          <h2 className="m-0 pr-8 text-[24px] font-bold tracking-[-0.04em]">{signup ? "Sign up" : "Sign in"}</h2>
          <p className="m-0 mt-1 text-[13px] text-muted-foreground">
            {signup ? "Already have an account? " : "No account? "}
            <button type="button" className="border-0 bg-transparent p-0 font-semibold text-primary" onClick={() => onSwitch(!signup)}>
              {signup ? "Sign in" : "Sign up"}
            </button>
          </p>
        </div>
        <div className="modal-body">
          {signup && (
            <div className="mb-4 grid grid-cols-2 gap-3 max-sm:grid-cols-1">
              <div>
                <label htmlFor="first-name" className="label">
                  First name
                </label>
                <input id="first-name" type="text" placeholder="First name" autoComplete="given-name" className="field" value={firstName} onChange={(event) => setFirstName(event.target.value)} />
              </div>
              <div>
                <label htmlFor="last-name" className="label">
                  Last name
                </label>
                <input id="last-name" type="text" placeholder="Last name" autoComplete="family-name" className="field" value={lastName} onChange={(event) => setLastName(event.target.value)} />
              </div>
            </div>
          )}
          <div className="mb-4">
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className={"field" + (signup && error === "Email is already registered." ? " !border-[#ed4245]" : "")}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
            />
            {error === "Email is already registered." && <div className="mt-1.5 text-[13px] text-[#ed4245]">{error}</div>}
          </div>
          <div className="mb-4">
            <label htmlFor="password" className="label">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder={signup ? "Create password" : "Enter password"}
              autoComplete={signup ? "new-password" : "current-password"}
              className={"field" + (error === "Incorrect password" ? " !border-[#ed4245]" : "")}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => event.key === "Enter" && submit()}
            />
            {error === "Incorrect password" && <div className="mt-1.5 text-[13px] text-[#ed4245]">{error}</div>}
          </div>
          <Turnstile onToken={setToken} reset={reset} />
          {error === "Verification failed. Please try again." && <div className="mb-3 text-[13px] text-[#ed4245]">{error}</div>}
          <button type="button" className="btn-dark mt-1 h-10 w-full" disabled={!token} onClick={submit}>
            {signup ? <UserPlus size={15} strokeWidth={2.25} /> : <LogIn size={15} strokeWidth={2.25} />}
            {signup ? "Create account" : "Sign in"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
