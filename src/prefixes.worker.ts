import { find } from "./prefix";

const names: Record<string, string[]> = { username: [], guild: [], merchant: [] };

onmessage = (event) => {
  if (event.data.names) {
    names[event.data.tab] = event.data.names;
    postMessage({ tab: event.data.tab });
    return;
  }
  let match = find(event.data.value, names[event.data.tab]);
  if (match === event.data.value) match = names[event.data.tab].find((name) => name.toLowerCase().startsWith(event.data.value.toLowerCase()) && name !== event.data.value);
  postMessage({ id: event.data.id, match });
};
