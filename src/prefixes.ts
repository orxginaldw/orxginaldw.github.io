export const worker = new Worker(new URL("./prefixes.worker.ts", import.meta.url), { type: "module" });

export function index(tab: string, names: string[]) {
  worker.postMessage({ tab, names });
}
