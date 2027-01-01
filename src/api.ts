const base = "https://api.binwoken.sh";

export type User = {
  id: number;
  email: string;
  credits: number;
  key: string;
  ip: string;
};

export type InstanceUser = {
  id: string;
  username: string;
  thumbnail: string;
};

export type Instance = {
  id: number;
  name: string;
  url: string;
  type: string;
  shape: string;
  slots: number;
  minutes: number;
  credits: number;
  users: InstanceUser[];
  guilds: string[];
  merchants: string[];
  state: string;
  created: number;
};

export type Usage = {
  description: string;
  amount: number;
  created: number;
};

async function request(method: string, path: string, body?: object) {
  const response = await fetch(base + path, {
    method,
    credentials: "include",
    headers: body && { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (response.status === 401 && path !== "/users/me") location.assign("/login");
  return response.json();
}

export const api = {
  login: (body: { email: string; turnstile: string }) =>
    request("POST", "/auth/login", body) as Promise<{ challenge?: string; message?: string }>,
  otp: (body: { challenge: string; code: string }) =>
    request("POST", "/auth/otp", body) as Promise<User & { message?: string }>,
  resend: (body: { challenge: string }) =>
    request("POST", "/auth/resend", body) as Promise<{ challenge?: string; message?: string }>,
  logout: () => request("POST", "/auth/logout", {}),
  me: () => request("GET", "/users/me") as Promise<User>,
  email: (body: { email: string }) =>
    request("POST", "/auth/email", body) as Promise<{ challenge?: string; message?: string }>,
  confirm: (body: { challenge: string; code: string }) =>
    request("POST", "/auth/confirm", body) as Promise<User & { message?: string }>,
  rotateKey: () => request("POST", "/users/me/keys", {}) as Promise<{ key: string }>,
  instances: () => request("GET", "/users/me/instances") as Promise<Instance[]>,
  createInstance: (body: {
    name: string;
    url: string;
    type: string;
    shape: string;
    slots: number;
    users: string[];
    guilds: string[];
    merchants: string[];
  }) => request("POST", "/users/me/instances", body) as Promise<Instance>,
  startInstance: (id: number) => request("POST", "/users/me/instances", { start: id }) as Promise<{ ok?: boolean; message?: string }>,
  stopInstance: (id: number) => request("POST", "/users/me/instances", { stop: id }),
  deleteInstance: (id: number) => request("POST", "/users/me/instances", { delete: id }),
  editInstance: (id: number, body: { url: string; users: string[]; guilds: string[]; merchants: string[] }) =>
    request("POST", "/users/me/instances", { edit: id, ...body }) as Promise<{ ok?: boolean; message?: string }>,
  usage: () => request("GET", "/users/me/history/usage") as Promise<Usage[]>,
  downloads: () => request("GET", "/v1/downloads") as Promise<Record<string, number>>,
  searches: () =>
    request("GET", "/v1/searches") as Promise<{
      users: { percent: number; found: number };
      guilds: { percent: number; found: number };
      merchants: { ships: number; found: number };
    }>,
  occupancy: () =>
    request("GET", "/v1/occupancy") as Promise<{
      users: { usernames: string[]; missing: number };
      guilds: { names: string[]; missing: number };
      merchants: { items: { name: string; seen: number }[]; ships: number };
    }>,
  users: () => request("GET", "/v1/users") as Promise<{ data: { username: string }[] }>,
  guilds: () => request("GET", "/v1/guilds") as Promise<{ data: { guild: string }[] }>,
  merchants: () => request("GET", "/v1/merchants") as Promise<{ items: { item: string }[] }>,
  trustpilot: () => request("GET", "/v1/trustpilot") as Promise<{ score: number; stars: number; reviews: number }>,
  stock: () => request("GET", "/v1/stock") as Promise<{ age: number; stock: string[] }>,
  statistics: () =>
    request("GET", "/v1/statistics") as Promise<{
      partners: { days: { day: number; statistics: number[] }[]; totals: number[] };
    }>,
  buy: (body: { credits: number }) =>
    request("POST", "/users/me/credits", body) as Promise<{ url?: string; message?: string }>,
  transfer: (body: { email: string; credits: number }) =>
    request("POST", "/users/me/transfer", body) as Promise<User & { message?: string }>,
  rewarble: (body: { code: string; turnstile: string }) =>
    request("POST", "/users/me/rewarble", body) as Promise<{ ok?: boolean; message?: string }>,
  unlock: () => request("POST", "/ad", {}) as Promise<{ url: string }>,
  link: (body: { file: string }) => request("POST", "/download", body) as Promise<{ url: string }>,
  file: (body: { file: string }) => request("POST", "/v1/download", body) as Promise<{ url?: string; message?: string }>,
  cooldown: () => request("GET", "/ad") as Promise<{ searches: boolean; cooldown: number }>,
  watched: () => request("GET", "/earn") as Promise<{ watched: number; cooldown: number }>,
  earn: () => request("POST", "/earn", {}) as Promise<{ url: string }>,
  reward: () => request("POST", "/earn/claim", {}) as Promise<{ ok: boolean }>,
  search: async (body: { userId?: string; username?: string; guild?: string; merchant?: string; turnstile: string }) => {
    const response = await fetch(base + "/v1/server", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  },
  shrine: async (body: { build: string; turnstile: string }) => {
    const response = await fetch(base + "/shrine", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return { status: response.status, body: await response.json() };
  },
};
