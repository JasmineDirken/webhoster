// Server metrics: CPU, RAM, disk. Polls the API every 5 seconds.
const METER_REFRESH_MS = 5000;

function setMeter(id, percent, detail) {
  const fill = document.getElementById(`${id}-fill`);
  fill.style.width = percent + "%";
  fill.className = "meter-fill" + (percent >= 90 ? " bad" : percent >= 75 ? " warn" : "");
  document.getElementById(`${id}-value`).textContent = percent + "%";
  document.getElementById(`${id}-detail`).textContent = detail;
}

async function refreshMetrics() {
  try {
    const m = await api("/metrics");
    setMeter("cpu", Math.round(m.cpu), "Processor load");
    setMeter("ram", Math.round(m.ram.used / m.ram.total * 100), `${m.ram.used} of ${m.ram.total} GB used`);
    setMeter("disk", Math.round(m.disk.used / m.disk.total * 100), `${m.disk.used} of ${m.disk.total} GB used`);
  } catch (err) {
    toast("Could not load server metrics: " + err.message, true);
  }
}

if (document.getElementById("cpu-fill")) {
  refreshMetrics();
  setInterval(refreshMetrics, METER_REFRESH_MS);
}
