import { useEffect, useRef, useState } from "react";
import { worker } from "./prefixes";
import { find } from "./prefix";

let id = 0;

export default function Suggestion({
  value,
  tab,
  names,
  onChange,
  onFill,
  onEnter,
  className,
  wrapClassName,
  placeholder,
  autoComplete,
  spellCheck,
}: {
  value: string;
  tab?: string;
  names: string[];
  onChange: (value: string) => void;
  onFill: (name: string) => void;
  onEnter?: () => void;
  className: string;
  wrapClassName: string;
  placeholder: string;
  autoComplete?: string;
  spellCheck?: boolean;
}) {
  const current = useRef(0);
  const [focus, setFocus] = useState(false);
  const [found, setFound] = useState<string | undefined>("");
  const [escape, setEscape] = useState("");
  const match = tab ? found : find(value, names);
  const exact = names.some((name) => name.toLowerCase() === value.toLowerCase());
  const suggest = !value.trim() || escape === value || exact || !match ? "" : match;

  useEffect(() => {
    if (!tab) return;
    const fill = (event: MessageEvent) => {
      if (event.data.tab) {
        if (tab === "userid" || !value.trim()) return;
        id += 1;
        current.current = id;
        worker.postMessage({ tab, value, id });
        return;
      }
      if (event.data.id !== current.current) return;
      setFound(event.data.match);
    };
    worker.addEventListener("message", fill);
    if (tab === "userid" || !value.trim()) setFound("");
    else {
      id += 1;
      current.current = id;
      worker.postMessage({ tab, value, id });
    }
    return () => worker.removeEventListener("message", fill);
  }, [tab, value]);

  return (
    <div className={"relative " + wrapClassName}>
      <input
        type="text"
        placeholder={placeholder}
        autoComplete={autoComplete}
        spellCheck={spellCheck}
        className={className}
        value={value}
        onChange={(event) => {
          setEscape("");
          onChange(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && suggest) {
            setEscape(value);
            return;
          }
          if (event.key === "Tab" && suggest && suggest.toLowerCase().startsWith(value.toLowerCase()) && suggest.length > value.length) {
            event.preventDefault();
            onFill(suggest);
            return;
          }
          if (event.key === "Enter" && onEnter) onEnter();
        }}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
      />
      {focus && suggest && suggest.toLowerCase().startsWith(value.toLowerCase()) && suggest.length > value.length && (
        <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre px-3.5">
          <span className="text-transparent">{value}</span>
          <span style={{ color: "oklch(var(--placeholder))" }}>{suggest.slice(value.length)}</span>
          <kbd className="ml-1.5 inline-flex h-[15px] shrink-0 items-center justify-center rounded-[3px] border border-current px-1 font-sans text-[8px] font-semibold leading-none" style={{ color: "oklch(var(--placeholder))" }}>
            Tab
          </kbd>
        </div>
      )}
      {focus && suggest && !suggest.toLowerCase().startsWith(value.toLowerCase()) && (
        <p className="m-0 mt-1.5 text-[13px] text-muted-foreground">
          Did you mean{" "}
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 text-primary underline"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => onFill(suggest)}
          >
            {suggest}
          </button>
          ?
        </p>
      )}
    </div>
  );
}
