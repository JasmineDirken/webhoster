// Shared helpers: API client (with demo fallback), DOM helper, toasts.
// Point this at your Python API (FastAPI/Flask). Override with window.WEBHOSTER_API if needed.
const API_BASE = window.WEBHOSTER_API || "http://localhost:8000/api";
let demoMode = false;

/* ---------- DOM helpers ---------- */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c);
  return node;
}

function toast(message, isError = false) {
  let area = document.querySelector(".toast-area");
  if (!area) { area = el("div", { class: "toast-area", "aria-live": "polite" }); document.body.append(area); }
  const t = el("div", { class: "toast" + (isError ? " error" : "") }, message);
  area.append(t);
  setTimeout(() => t.remove(), 3500);
}

function siteUrl(site) { return `http://${location.hostname || "localhost"}:${site.port}`; }
function formatDate(iso) { return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }

/* ---------- API client ---------- */
async function api(path, options = {}) {
  if (!demoMode) {
    try {
      const res = await fetch(API_BASE + path, options);
      if (!res.ok) throw new Error((await res.text()) || `Request failed (${res.status})`);
      return res.status === 204 ? null : await res.json();
    } catch (err) {
      if (!(err instanceof TypeError)) throw err;   // real API error: surface it
      demoMode = true;                               // network error: API not running yet
      const banner = el("div", { class: "banner" }, "API not reachable – showing demo data. Start the Python API to see real websites.");
      document.body.prepend(banner);
    }
  }
  return demoApi(path, options);
}

/* ---------- Demo data (used until the backend exists) ---------- */
const demoSites = [
  { id: 1, name: "portfolio", port: 8001, status: "online", created_at: "2026-11-02" },
  { id: 2, name: "bakery-shop", port: 8002, status: "online", created_at: "2026-11-18" },
  { id: 3, name: "school-project", port: 8003, status: "offline", created_at: "2026-12-01" },
];
const demoMetrics = { cpu: 22, ram: { used: 3.1, total: 8 }, disk: { used: 41, total: 100 } };

function demoApi(path, options) {
  const method = (options.method || "GET").toUpperCase();
  if (path === "/metrics") {
    demoMetrics.cpu = Math.min(95, Math.max(3, demoMetrics.cpu + (Math.random() * 14 - 7)));
    return Promise.resolve({ ...demoMetrics, cpu: Math.round(demoMetrics.cpu) });
  }
  if (path === "/websites" && method === "GET") return Promise.resolve(demoSites.map(s => ({ ...s })));
  if (path === "/websites" && method === "POST") {
    const name = options.body.get("name");
    const site = { id: Date.now(), name, port: 8001 + demoSites.length, status: "online", created_at: new Date().toISOString() };
    demoSites.push(site);
    return Promise.resolve(site);
  }
  const m = path.match(/^\/websites\/(\d+)(?:\/(start|stop|restart))?$/);
  if (m) {
    const site = demoSites.find(s => s.id === Number(m[1]));
    if (!site) return Promise.reject(new Error("Website not found"));
    if (method === "GET") return Promise.resolve({ ...site });
    if (method === "DELETE") { demoSites.splice(demoSites.indexOf(site), 1); return Promise.resolve(null); }
    if (m[2]) { site.status = m[2] === "stop" ? "offline" : "online"; return Promise.resolve({ ...site }); }
  }
  return Promise.reject(new Error("Unknown demo route: " + path));
}
