// Website list, add form, start/stop/restart/delete, and the detail page.
const SITES_REFRESH_MS = 5000;

function statusBadge(status) { return el("span", { class: `badge ${status}` }, status); }

async function runAction(id, action) {
  try {
    if (action === "delete") {
      if (!confirm("Delete this website and its container?")) return;
      await api(`/websites/${id}`, { method: "DELETE" });
      toast("Website deleted");
      if (document.getElementById("detail")) { location.href = "../index.html"; return; }
    } else {
      await api(`/websites/${id}/${action}`, { method: "POST" });
      toast(action === "stop" ? "Website stopped" : action === "start" ? "Website started" : "Website restarted");
    }
    refreshPage();
  } catch (err) { toast(err.message, true); }
}

function actionButtons(site) {
  const btn = (label, action, cls = "") => el("button", { class: `btn btn-sm ${cls}`, onclick: () => runAction(site.id, action) }, label);
  return [
    site.status === "online" ? btn("Stop", "stop") : btn("Start", "start"),
    btn("Restart", "restart"),
    btn("Delete", "delete", "btn-danger"),
  ];
}

/* ---------- Dashboard list ---------- */
function renderSites(sites) {
  const body = document.getElementById("sites-body");
  const empty = document.getElementById("sites-empty");
  body.replaceChildren();
  empty.classList.toggle("hidden", sites.length > 0);
  document.getElementById("sites-table").classList.toggle("hidden", sites.length === 0);

  for (const s of sites) {
    body.append(el("tr", {},
      el("td", {}, el("a", { href: `pages/website.html?id=${s.id}` }, s.name)),
      el("td", {}, statusBadge(s.status)),
      el("td", {}, el("a", { href: siteUrl(s), target: "_blank", rel: "noopener", class: "mono" }, `:${s.port}`)),
      el("td", {}, el("div", { class: "actions" }, ...actionButtons(s)))
    ));
  }
  const online = sites.filter(s => s.status === "online").length;
  document.getElementById("count-total").textContent = sites.length;
  document.getElementById("count-online").textContent = online;
  document.getElementById("count-offline").textContent = sites.length - online;
}

/* ---------- Detail page ---------- */
function renderDetail(site) {
  document.title = `${site.name} – Webhoster`;
  document.getElementById("site-name").textContent = site.name;
  const dl = document.getElementById("detail-list");
  dl.replaceChildren(
    el("dt", {}, "Status"), el("dd", {}, statusBadge(site.status)),
    el("dt", {}, "Address"), el("dd", {}, el("a", { href: siteUrl(site), target: "_blank", rel: "noopener", class: "mono" }, siteUrl(site))),
    el("dt", {}, "Port"), el("dd", { class: "mono" }, String(site.port)),
    el("dt", {}, "Created"), el("dd", {}, formatDate(site.created_at))
  );
  document.getElementById("detail-actions").replaceChildren(...actionButtons(site));
}

async function refreshPage() {
  try {
    const detail = document.getElementById("detail");
    if (detail) {
      const id = new URLSearchParams(location.search).get("id");
      renderDetail(await api(`/websites/${id}`));
    } else if (document.getElementById("sites-body")) {
      renderSites(await api("/websites"));
    }
  } catch (err) { toast("Could not load websites: " + err.message, true); }
}

/* ---------- Add website dialog ---------- */
const dialog = document.getElementById("add-dialog");
if (dialog) {
  document.getElementById("add-open").addEventListener("click", () => dialog.showModal());
  document.getElementById("add-cancel").addEventListener("click", () => dialog.close());
  document.getElementById("add-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const submit = form.querySelector("[type=submit]");
    submit.disabled = true;
    try {
      // Sends multipart/form-data: name + files[] (html, css, js)
      await api("/websites", { method: "POST", body: new FormData(form) });
      toast("Website deployed");
      form.reset();
      dialog.close();
      refreshPage();
    } catch (err) { toast(err.message, true); }
    submit.disabled = false;
  });
}

refreshPage();
if (document.getElementById("sites-body")) setInterval(refreshPage, SITES_REFRESH_MS);
