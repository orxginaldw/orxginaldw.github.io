import { ReactNode, useEffect, useState } from "react";
import { Copy } from "lucide-react";

function Snippet({ label, copy, children }: { label: string; copy: string; children: ReactNode }) {
  const [done, setDone] = useState(false);
  return (
    <div className="docs-code">
      <div className="docs-code-head">
        <div className="docs-code-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true">
            {label}
          </button>
        </div>
        <button
          type="button"
          className={"docs-code-copy" + (done ? " done" : "")}
          onClick={() => {
            navigator.clipboard.writeText(copy);
            setDone(true);
            setTimeout(() => setDone(false), 1200);
          }}
        >
          <Copy size={13} strokeWidth={2} />
          <span>{done ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="docs-code-pre">
        <code>{children}</code>
      </pre>
    </div>
  );
}

export default function DocsPage() {
  const [active, setActive] = useState(window.location.hash.slice(1) || "overview");

  useEffect(() => {
    const sync = () => setActive(window.location.hash.slice(1) || "overview");
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <main className="docs-content">
      <div className="docs-content-inner">
        {active === "overview" && (
          <section>
            <h2>Getting started</h2>
            <p>
              Base URL is <code className="docs-inline">https://api.binwoken.sh</code>. Grab an API key from Settings and send it as a Bearer token.
            </p>
            <ol>
              <li>Open Settings and copy your API key.</li>
              <li>
                Put it in <code className="docs-inline">Authorization: Bearer YOUR_API_KEY</code>.
              </li>
              <li>Hit an endpoint below.</li>
            </ol>
          </section>
        )}

        {active === "webhooks" && (
          <section>
            <h2>External webhooks</h2>
            <Snippet
              label="User"
              copy={`curl -X POST \\\n  -H "Content-Type: application/json" \\\n  -d '{"user_id":"123456789","server_name":"Runic Auburn Hound","realm_name":"East Luminant","job_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}' \\\n  https://YOUR_WEBHOOK_URL`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"user_id":"123456789","server_name":"Runic Auburn Hound","realm_name":"East Luminant","job_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}`}</span>' \<br />
              {"  "}https://YOUR_WEBHOOK_URL
            </Snippet>
            <Snippet
              label="Guild"
              copy={`curl -X POST \\\n  -H "Content-Type: application/json" \\\n  -d '{"guild_name":"Example Guild","server_name":"Runic Auburn Hound","realm_name":"East Luminant","job_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}' \\\n  https://YOUR_WEBHOOK_URL`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"guild_name":"Example Guild","server_name":"Runic Auburn Hound","realm_name":"East Luminant","job_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}`}</span>' \<br />
              {"  "}https://YOUR_WEBHOOK_URL
            </Snippet>
            <Snippet
              label="Merchant ship"
              copy={`curl -X POST \\\n  -H "Content-Type: application/json" \\\n  -d '{"item_name":"Example Item","server_name":"Runic Auburn Hound","realm_name":"East Luminant","job_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}' \\\n  https://YOUR_WEBHOOK_URL`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"item_name":"Example Item","server_name":"Runic Auburn Hound","realm_name":"East Luminant","job_id":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}`}</span>' \<br />
              {"  "}https://YOUR_WEBHOOK_URL
            </Snippet>
            <p>This is what the webhook instance posts to your URL.</p>
          </section>
        )}

        {active === "servers" && (
          <section>
            <h2>Server list</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/servers</span>
            </div>
            <Snippet label="Example" copy={`curl -H "Authorization: Bearer YOUR_API_KEY" \\\n  https://api.binwoken.sh/v1/servers`}>
              <span className="docs-kw">curl</span> -H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}https://api.binwoken.sh/v1/servers
            </Snippet>
            <Snippet
              label="Response"
              copy={`[\n  {\n    "job_id": ["xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"],\n    "server_name": "Runic Auburn Hound",\n    "realm_name": "East Luminant",\n    "players": {\n      "123456789": { "seen": 1710000000, "x": null, "z": null }\n    },\n    "guilds": { "Example Guild": 1710000000 }\n  }\n]`}
            >
              [<br />
              {"  "}
              {"{"}
              <br />
              {"    "}
              "<span className="docs-str">job_id</span>": ["<span className="docs-str">xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</span>"],
              <br />
              {"    "}
              "<span className="docs-str">server_name</span>": "<span className="docs-str">Runic Auburn Hound</span>",
              <br />
              {"    "}
              "<span className="docs-str">realm_name</span>": "<span className="docs-str">East Luminant</span>",
              <br />
              {"    "}
              "<span className="docs-str">players</span>": {"{"}
              <br />
              {"      "}
              "<span className="docs-str">123456789</span>": {"{"} "<span className="docs-str">seen</span>": 1710000000, "<span className="docs-str">x</span>": null, "<span className="docs-str">z</span>": null {"}"}
              <br />
              {"    "}
              {"}"},
              <br />
              {"    "}
              "<span className="docs-str">guilds</span>": {"{"} "<span className="docs-str">Example Guild</span>": 1710000000 {"}"}
              <br />
              {"  "}
              {"}"}
              <br />]
            </Snippet>
            <p>50 credits</p>
          </section>
        )}

        {active === "search" && (
          <section>
            <h2>Search</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/search</span>
            </div>
            <Snippet
              label="User"
              copy={`curl -X POST \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"userId":"123456789"}' \\\n  https://api.binwoken.sh/v1/search`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"userId":"123456789"}`}</span>' \<br />
              {"  "}https://api.binwoken.sh/v1/search
            </Snippet>
            <Snippet
              label="Guild"
              copy={`curl -X POST \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"guild":"Example Guild"}' \\\n  https://api.binwoken.sh/v1/search`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"guild":"Example Guild"}`}</span>' \<br />
              {"  "}https://api.binwoken.sh/v1/search
            </Snippet>
            <Snippet
              label="Merchant"
              copy={`curl -X POST \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"merchant":"Example Item"}' \\\n  https://api.binwoken.sh/v1/search`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"merchant":"Example Item"}`}</span>' \<br />
              {"  "}https://api.binwoken.sh/v1/search
            </Snippet>
            <Snippet
              label="Job"
              copy={`curl -X POST \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"jobId":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}' \\\n  https://api.binwoken.sh/v1/search`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"jobId":"xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"}`}</span>' \<br />
              {"  "}https://api.binwoken.sh/v1/search
            </Snippet>
            <Snippet
              label="Headshot"
              copy={`curl -X POST \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"headshot":"https://tr.rbxcdn.com/30DAY-AvatarHeadshot-00000000000000000000000000000000-Png/150/150/AvatarHeadshot/Png/noFilter"}' \\\n  https://api.binwoken.sh/v1/search`}
            >
              <span className="docs-kw">curl</span> -X POST \<br />
              {"  "}-H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"headshot":"https://tr.rbxcdn.com/30DAY-AvatarHeadshot-00000000000000000000000000000000-Png/150/150/AvatarHeadshot/Png/noFilter"}`}</span>' \<br />
              {"  "}https://api.binwoken.sh/v1/search
            </Snippet>
            <Snippet
              label="User response"
              copy={`{\n  "server_name": "Runic Auburn Hound",\n  "realm_name": "East Luminant",\n  "job_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",\n  "x": null,\n  "z": null,\n  "map": null\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">server_name</span>": "<span className="docs-str">Runic Auburn Hound</span>",
              <br />
              {"  "}
              "<span className="docs-str">realm_name</span>": "<span className="docs-str">East Luminant</span>",
              <br />
              {"  "}
              "<span className="docs-str">job_id</span>": "<span className="docs-str">xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</span>",
              <br />
              {"  "}
              "<span className="docs-str">x</span>": null,
              <br />
              {"  "}
              "<span className="docs-str">z</span>": null,
              <br />
              {"  "}
              "<span className="docs-str">map</span>": null
              <br />
              {"}"}
            </Snippet>
            <Snippet
              label="Guild response"
              copy={`[\n  {\n    "server_name": "Runic Auburn Hound",\n    "realm_name": "East Luminant",\n    "job_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"\n  }\n]`}
            >
              [<br />
              {"  "}
              {"{"}
              <br />
              {"    "}
              "<span className="docs-str">server_name</span>": "<span className="docs-str">Runic Auburn Hound</span>",
              <br />
              {"    "}
              "<span className="docs-str">realm_name</span>": "<span className="docs-str">East Luminant</span>",
              <br />
              {"    "}
              "<span className="docs-str">job_id</span>": "<span className="docs-str">xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</span>"
              <br />
              {"  "}
              {"}"}
              <br />]
            </Snippet>
            <Snippet
              label="Merchant response"
              copy={`[\n  {\n    "server_name": "Runic Auburn Hound",\n    "realm_name": "Etrean Luminant",\n    "job_id": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",\n    "x": 0,\n    "z": 0,\n    "map": "A1",\n    "items": [["Example Item", 0]]\n  }\n]`}
            >
              [<br />
              {"  "}
              {"{"}
              <br />
              {"    "}
              "<span className="docs-str">server_name</span>": "<span className="docs-str">Runic Auburn Hound</span>",
              <br />
              {"    "}
              "<span className="docs-str">realm_name</span>": "<span className="docs-str">Etrean Luminant</span>",
              <br />
              {"    "}
              "<span className="docs-str">job_id</span>": "<span className="docs-str">xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</span>",
              <br />
              {"    "}
              "<span className="docs-str">x</span>": 0,
              <br />
              {"    "}
              "<span className="docs-str">z</span>": 0,
              <br />
              {"    "}
              "<span className="docs-str">map</span>": "<span className="docs-str">A1</span>",
              <br />
              {"    "}
              "<span className="docs-str">items</span>": [["<span className="docs-str">Example Item</span>", 0]]
              <br />
              {"  "}
              {"}"}
              <br />]
            </Snippet>
            <Snippet
              label="Job response"
              copy={`{\n  "server_name": "Runic Auburn Hound",\n  "realm_name": "East Luminant"\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">server_name</span>": "<span className="docs-str">Runic Auburn Hound</span>",
              <br />
              {"  "}
              "<span className="docs-str">realm_name</span>": "<span className="docs-str">East Luminant</span>"
              <br />
              {"}"}
            </Snippet>
            <Snippet label="Headshot response" copy={`{\n  "user_id": 123456789\n}`}>
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">user_id</span>": 123456789
              <br />
              {"}"}
            </Snippet>
            <p>3 credits</p>
          </section>
        )}

        {active === "doogle" && (
          <section>
            <h2>Alt lookup</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/doogle</span>
            </div>
            <p>
              <a href="https://doogle.gg/" target="_blank" rel="noreferrer">
                503 Service Unavailable
              </a>
            </p>
          </section>
        )}

        {active === "stock" && (
          <section>
            <h2>Traan stock</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/stock</span>
            </div>
            <Snippet label="Example" copy={`curl https://api.binwoken.sh/v1/stock`}>
              <span className="docs-kw">curl</span> https://api.binwoken.sh/v1/stock
            </Snippet>
            <Snippet
              label="Response"
              copy={`{\n  "age": 1710000000,\n  "stock": [\n    "Example Item"\n  ]\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">age</span>": 1710000000,
              <br />
              {"  "}
              "<span className="docs-str">stock</span>": [
              <br />
              {"    "}"<span className="docs-str">Example Item</span>"
              <br />
              {"  "}]
              <br />
              {"}"}
            </Snippet>
          </section>
        )}

        {active === "update" && (
          <section>
            <h2>Update</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/update</span>
            </div>
            <Snippet label="Example" copy={`curl https://api.binwoken.sh/v1/update`}>
              <span className="docs-kw">curl</span> https://api.binwoken.sh/v1/update
            </Snippet>
            <Snippet label="Response" copy={`{\n  "age": 1710000000,\n  "content": "Example"\n}`}>
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">age</span>": 1710000000,
              <br />
              {"  "}
              "<span className="docs-str">content</span>": "<span className="docs-str">Example</span>"
              <br />
              {"}"}
            </Snippet>
            <p>latest Deepwoken patch notes from #update.</p>
          </section>
        )}

        {active === "chime" && (
          <section>
            <h2>Chime</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/chime</span>
            </div>
            <Snippet label="Example" copy={`curl https://api.binwoken.sh/v1/chime`}>
              <span className="docs-kw">curl</span> https://api.binwoken.sh/v1/chime
            </Snippet>
            <Snippet
              label="Response"
              copy={`{\n  "age": 1710000000,\n  "data": [\n    {\n      "username": "Example",\n      "wins": 0,\n      "losses": 0,\n      "elo_current": 1000,\n      "elo_highest": 1000,\n      "rank_current": 1,\n      "last_played": 1710000000\n    }\n  ]\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">age</span>": 1710000000,
              <br />
              {"  "}
              "<span className="docs-str">data</span>": [
              <br />
              {"    "}
              {"{"}
              <br />
              {"      "}
              "<span className="docs-str">username</span>": "<span className="docs-str">Example</span>",
              <br />
              {"      "}
              "<span className="docs-str">wins</span>": 0,
              <br />
              {"      "}
              "<span className="docs-str">losses</span>": 0,
              <br />
              {"      "}
              "<span className="docs-str">elo_current</span>": 1000,
              <br />
              {"      "}
              "<span className="docs-str">elo_highest</span>": 1000,
              <br />
              {"      "}
              "<span className="docs-str">rank_current</span>": 1,
              <br />
              {"      "}
              "<span className="docs-str">last_played</span>": 1710000000
              <br />
              {"    "}
              {"}"}
              <br />
              {"  "}]
              <br />
              {"}"}
            </Snippet>
            <p>#chime-matches data.</p>
          </section>
        )}

        {active === "users" && (
          <section>
            <h2>Users</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/users</span>
            </div>
            <Snippet label="Example" copy={`curl https://api.binwoken.sh/v1/users`}>
              <span className="docs-kw">curl</span> https://api.binwoken.sh/v1/users
            </Snippet>
            <Snippet
              label="Response"
              copy={`{\n  "data": [\n    {\n      "user_id": 123456789,\n      "username": "Example",\n      "created": 1710000000,\n      "seen": 1710000000\n    }\n  ]\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">data</span>": [
              <br />
              {"    "}
              {"{"}
              <br />
              {"      "}
              "<span className="docs-str">user_id</span>": 123456789,
              <br />
              {"      "}
              "<span className="docs-str">username</span>": "<span className="docs-str">Example</span>",
              <br />
              {"      "}
              "<span className="docs-str">created</span>": 1710000000,
              <br />
              {"      "}
              "<span className="docs-str">seen</span>": 1710000000
              <br />
              {"    "}
              {"}"}
              <br />
              {"  "}]
              <br />
              {"}"}
            </Snippet>
            <p>returns every Deepwoken player we captured so far.</p>
          </section>
        )}

        {active === "guilds" && (
          <section>
            <h2>Guilds</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/guilds</span>
            </div>
            <Snippet label="Example" copy={`curl https://api.binwoken.sh/v1/guilds`}>
              <span className="docs-kw">curl</span> https://api.binwoken.sh/v1/guilds
            </Snippet>
            <Snippet
              label="Response"
              copy={`{\n  "data": [\n    {\n      "guild": "Example",\n      "seen": 1710000000\n    }\n  ]\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">data</span>": [
              <br />
              {"    "}
              {"{"}
              <br />
              {"      "}
              "<span className="docs-str">guild</span>": "<span className="docs-str">Example</span>",
              <br />
              {"      "}
              "<span className="docs-str">seen</span>": 1710000000
              <br />
              {"    "}
              {"}"}
              <br />
              {"  "}]
              <br />
              {"}"}
            </Snippet>
            <p>returns every Deepwoken guild we captured so far.</p>
          </section>
        )}

        {active === "statistics" && (
          <section>
            <h2>Statistics</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/statistics</span>
            </div>
            <Snippet label="Example" copy={`curl https://api.binwoken.sh/v1/statistics`}>
              <span className="docs-kw">curl</span> https://api.binwoken.sh/v1/statistics
            </Snippet>
            <Snippet
              label="Response"
              copy={`{\n  "deepwoken": {\n    "days": [\n      {\n        "day": 1710000000,\n        "playing": 0\n      }\n    ],\n    "thumbnail": "https://tr.rbxcdn.com/..."\n  }\n}`}
            >
              {"{"}
              <br />
              {"  "}
              "<span className="docs-str">deepwoken</span>": {"{"}
              <br />
              {"    "}
              "<span className="docs-str">days</span>": [
              <br />
              {"      "}
              {"{"}
              <br />
              {"        "}
              "<span className="docs-str">day</span>": 1710000000,
              <br />
              {"        "}
              "<span className="docs-str">playing</span>": 0
              <br />
              {"      "}
              {"}"}
              <br />
              {"    "}],
              <br />
              {"    "}
              "<span className="docs-str">thumbnail</span>": "<span className="docs-str">https://tr.rbxcdn.com/...</span>"
              <br />
              {"  "}
              {"}"}
              <br />
              {"}"}
            </Snippet>
            <p>last 7 days of Deepwoken peak active count.</p>
          </section>
        )}

        {active === "chat" && (
          <section>
            <h2>Chat</h2>
            <div className="docs-method">
              <span className="docs-method-path">/v1/chat</span>
            </div>
            <Snippet
              label="Example"
              copy={`curl -N -X POST \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"messages":[{"role":"user","content":"what is deepwoken?"}]}' \\\n  https://api.binwoken.sh/v1/chat`}
            >
              <span className="docs-kw">curl</span> -N -X POST \<br />
              {"  "}-H "<span className="docs-str">Authorization: Bearer YOUR_API_KEY</span>" \<br />
              {"  "}-H "<span className="docs-str">Content-Type: application/json</span>" \<br />
              {"  "}-d '<span className="docs-str">{`{"messages":[{"role":"user","content":"what is deepwoken?"}]}`}</span>' \<br />
              {"  "}https://api.binwoken.sh/v1/chat
            </Snippet>
            <Snippet
              label="Response"
              copy={`data: {"content": "Deep", "tokens": -1}\n\ndata: {"content": "woken is ...", "tokens": -1}\n\ndata: {"tokens": 300}`}
            >
              data: {"{"}"<span className="docs-str">content</span>": "<span className="docs-str">Deep</span>", "<span className="docs-str">tokens</span>": -1{"}"}
              <br />
              <br />
              data: {"{"}"<span className="docs-str">content</span>": "<span className="docs-str">woken is ...</span>", "<span className="docs-str">tokens</span>": -1{"}"}
              <br />
              <br />
              data: {"{"}"<span className="docs-str">tokens</span>": 300{"}"}
            </Snippet>
            <p>SSE stream. 300 tokens = 1 credit. tokens is -1 until done generating.</p>
            <p>503 Service Unavailable</p>
          </section>
        )}
      </div>
    </main>
  );
}
