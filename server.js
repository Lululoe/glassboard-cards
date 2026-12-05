// server/glassboard.js
var ctx = null;
function bind(context) {
  ctx = context;
}
function host() {
  if (!ctx) throw new Error("glassboard-cards: setup() has not run");
  return ctx;
}
var findCard = (...args) => host().config.findCard(...args);
var getAllCards = (...args) => host().config.getAllCards(...args);
var getServiceConfig = (...args) => host().config.getServiceConfig(...args);
var prepareHaRequest = (...args) => host().homeassistant.prepare(...args);
var haRequest = (...args) => host().homeassistant.request(...args);
var getEntityState = (...args) => host().homeassistant.getEntityState(...args);
function HttpError(status, message) {
  return new (host()).errors.HttpError(status, message);
}
var upstreamError = (...args) => host().errors.upstreamError(...args);
var logger = {
  info: (...args) => host().logger.info(...args),
  warn: (...args) => host().logger.warn(...args),
  error: (...args) => host().logger.error(...args),
  debug: (...args) => host().logger.debug(...args)
};
var isDemoMode = () => host().isDemoMode();

// server/printer.js
var STEM = /^[a-z0-9_]+$/;
var ENTITY = /^[a-z_]+\.[\w-]+$/;
var COLOR = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
var AMS_TRAYS = [1, 2, 3, 4];
var EXTERNAL_SPOOL = "sensor.external_spool_external_spool";
var UNAVAILABLE = /* @__PURE__ */ new Set(["unavailable", "unknown", "none", ""]);
var BUTTONS = { pause: ["pause", "pause_printing"], resume: ["resume", "resume_printing"], stop: ["stop", "stop_printing"] };
var MINUTES_PER_UNIT = { h: 60, min: 1, s: 1 / 60 };
var stem = (value) => typeof value === "string" && STEM.test(value) ? value : null;
function printerSettings(card) {
  return {
    printer: stem(card?.printer),
    ams: card?.ams === void 0 ? "ams" : stem(card.ams),
    name: typeof card?.name === "string" ? card.name : null,
    trays: (Array.isArray(card?.trays) ? card.trays : []).map((t) => typeof t === "string" ? t : t?.entity_id).filter((id) => typeof id === "string" && ENTITY.test(id))
  };
}
function printerEntities({ printer, ams, trays }) {
  const sensor = (name) => `sensor.${printer}_${name}`;
  return {
    sensors: {
      status: sensor("print_status"),
      stage: sensor("current_stage"),
      job: sensor("task_name"),
      progress: sensor("print_progress"),
      layer: sensor("current_layer"),
      totalLayers: sensor("total_layer_count"),
      remaining: sensor("remaining_time"),
      endTime: sensor("end_time"),
      weight: sensor("print_weight"),
      length: sensor("print_length"),
      nozzle: sensor("nozzle_temperature"),
      nozzleTarget: sensor("nozzle_target_temperature"),
      bed: sensor("bed_temperature"),
      bedTarget: sensor("bed_target_temperature"),
      chamber: sensor("chamber_temperature"),
      printerName: sensor("printer_name"),
      online: `binary_sensor.${printer}_online`,
      printError: `binary_sensor.${printer}_print_error`,
      hms: `binary_sensor.${printer}_hms_errors`
    },
    buttons: Object.fromEntries(Object.entries(BUTTONS).map(([action, names]) => [action, names.map((n) => `button.${printer}_${n}`)])),
    light: `light.${printer}_chamber_light`,
    humidity: ams ? `sensor.${ams}_humidity` : null,
    spools: trays.length > 0 ? trays : ams ? AMS_TRAYS.map((n) => `sensor.${ams}_tray_${n}`) : [],
    external: trays.length > 0 ? null : EXTERNAL_SPOOL
  };
}
function getPrinterEntityIds() {
  const ids = /* @__PURE__ */ new Set();
  getAllCards().filter((card) => card.type === "printer").forEach((card) => {
    const settings = printerSettings(card);
    if (!settings.printer) return;
    const e = printerEntities(settings);
    [...Object.values(e.sensors), ...Object.values(e.buttons).flat(), e.light, e.humidity, ...e.spools, e.external].forEach((id) => id && ids.add(id));
  });
  return ids;
}
function printerOf(cardId) {
  const card = findCard(cardId);
  const settings = card?.type === "printer" ? printerSettings(card) : null;
  if (!settings?.printer) throw new HttpError(403, `Not a printer card: ${cardId}`);
  return settings;
}
var available = (state) => Boolean(state) && !UNAVAILABLE.has(String(state.state).toLowerCase());
var pressable = (state) => Boolean(state) && state.state !== "unavailable";
var numberOf = (state) => {
  if (!available(state)) return null;
  const n = Number(state.state);
  return Number.isFinite(n) ? n : null;
};
var textOf = (state) => available(state) ? String(state.state) : null;
function minutesLeft(state) {
  const n = numberOf(state);
  if (n === null) return null;
  return Math.round(n * (MINUTES_PER_UNIT[state.attributes?.unit_of_measurement] ?? 1));
}
function errorMessage(printError, hms) {
  if (printError?.state === "on" && printError.attributes?.error) return String(printError.attributes.error);
  if (hms?.state !== "on") return null;
  const key = Object.keys(hms.attributes || {}).find((k) => /-Error$/.test(k));
  return key ? String(hms.attributes[key]) : null;
}
function spoolOf(state, entityId) {
  const a = state?.attributes || {};
  return {
    entity_id: entityId,
    slot: a.friendly_name || entityId,
    name: textOf(state),
    color: COLOR.test(a.color) ? a.color : null,
    active: a.active === true,
    empty: !available(state) || a.empty === true
  };
}
async function printerData(params) {
  const settings = printerOf(params.card_id);
  const e = printerEntities(settings);
  const ids = [...new Set([...Object.values(e.sensors), ...Object.values(e.buttons).flat(), e.light, e.humidity, ...e.spools, e.external].filter(Boolean))];
  const loaded = await Promise.all(ids.map((id) => getEntityState(id).catch(() => null)));
  const states = Object.fromEntries(ids.map((id, i) => [id, loaded[i]]));
  const s = Object.fromEntries(Object.entries(e.sensors).map(([key, id]) => [key, states[id]]));
  const online = s.online?.state !== "off";
  const external = e.external ? spoolOf(states[e.external], e.external) : null;
  const light = states[e.light];
  return {
    name: settings.name || textOf(s.printerName) || settings.printer.toUpperCase(),
    status: online ? textOf(s.status) || "offline" : "offline",
    stage: textOf(s.stage),
    job: textOf(s.job),
    progress: numberOf(s.progress),
    layer: numberOf(s.layer),
    totalLayers: numberOf(s.totalLayers),
    remaining: minutesLeft(s.remaining),
    endTime: textOf(s.endTime),
    changedAt: s.status?.last_changed || null,
    weight: numberOf(s.weight),
    length: numberOf(s.length),
    error: errorMessage(s.printError, s.hms),
    nozzle: { value: numberOf(s.nozzle), target: numberOf(s.nozzleTarget) },
    bed: { value: numberOf(s.bed), target: numberOf(s.bedTarget) },
    chamber: numberOf(s.chamber),
    humidity: e.humidity ? numberOf(states[e.humidity]) : null,
    spools: [
      ...e.spools.map((id) => spoolOf(states[id], id)),
      // Only worth a place on the card while something is loaded there
      ...external && !external.empty ? [external] : []
    ],
    controls: Object.fromEntries(Object.entries(e.buttons).map(([action, names]) => [action, names.some((id) => pressable(states[id]))])),
    light: available(light) ? light.state : null
  };
}
async function printerAction(params) {
  const e = printerEntities(printerOf(params.card_id));
  const { action } = params;
  if (action === "light_on" || action === "light_off") {
    return haRequest(`/services/light/${action === "light_on" ? "turn_on" : "turn_off"}`, {
      method: "POST",
      body: JSON.stringify({ entity_id: e.light })
    });
  }
  if (!Object.hasOwn(e.buttons, String(action))) throw new HttpError(400, `Unknown printer action: ${action}`);
  const states = await Promise.all(e.buttons[action].map((id) => getEntityState(id).catch(() => null)));
  const entityId = e.buttons[action].find((_, i) => pressable(states[i]));
  if (!entityId) throw new HttpError(409, `The printer has no ${action} button`);
  return haRequest("/services/button/press", { method: "POST", body: JSON.stringify({ entity_id: entityId }) });
}
async function handlePrinterRequest(params) {
  prepareHaRequest();
  if (params.endpoint === "printer") return printerData(params);
  if (params.endpoint === "action") return printerAction(params);
  throw new HttpError(400, `Unknown printer endpoint: ${params.endpoint}`);
}

// server/storage.js
var TIMEOUT = 1e4;
var ENTITY2 = /^[a-z_]+\.[\w-]+$/;
var UNAVAILABLE2 = /* @__PURE__ */ new Set(["unavailable", "unknown", "none", ""]);
var GB = 1e9;
var SMALLEST = 0.01;
var UNITS = {
  b: 1 / GB,
  bit: 1 / 8 / GB,
  kb: 1e-6,
  mb: 1e-3,
  gb: 1,
  tb: 1e3,
  pb: 1e6,
  kib: 1024 / GB,
  mib: 1024 ** 2 / GB,
  gib: 1024 ** 3 / GB,
  tib: 1024 ** 4 / GB,
  pib: 1024 ** 5 / GB
};
var CATEGORY_NAMES = {
  system: "System",
  app_data: "Apps",
  docker_images: "Docker images",
  docker_volumes: "Docker volumes",
  docker_build_cache: "Build cache",
  downloads: "Downloads",
  downloads_incomplete: "Downloads (incomplete)",
  journal: "Journal",
  logs: "Logs",
  cache: "Cache",
  temp: "Temp",
  home: "Home",
  pve_backups: "Proxmox backups",
  pve_templates: "Templates",
  pve_import: "Import",
  zfs_media: "Media",
  zfs_photos: "Photos",
  zfs_proxmox: "VM disks & dumps",
  zfs_datashare: "Data share",
  zfs_backups: "Backups",
  zfs_paperless: "Paperless"
};
var text = (value) => typeof value === "string" && value.trim() ? value.trim() : null;
var quote = (value) => `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
function categoryName(label, names = {}) {
  if (text(names[label])) return names[label].trim();
  if (CATEGORY_NAMES[label]) return CATEGORY_NAMES[label];
  const words = String(label || "other").replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
function prometheusQueries(card) {
  const own = card?.queries && typeof card.queries === "object" ? card.queries : {};
  const pool = text(card?.pool);
  const target = text(card?.target);
  const mount = text(card?.mount) || "/";
  let preset = {};
  if (pool) {
    preset = {
      total: `storage_zpool_size_bytes{pool=${quote(pool)}}`,
      used: `storage_zpool_allocated_bytes{pool=${quote(pool)}}`,
      categories: `sum by (category) (storage_content_bytes{target="proxmox", category=~"zfs_.*"})`,
      updated: 'storage_scan_last_success_timestamp_seconds{mode="content"}',
      rest: "Snapshots & other"
    };
  } else if (target) {
    const where = `target=${quote(target)}, mount=${quote(mount)}`;
    preset = {
      total: `storage_fs_size_bytes{${where}}`,
      used: `storage_fs_used_bytes{${where}}`,
      categories: `sum by (category) (storage_content_bytes{${where}})`,
      updated: 'storage_scan_last_success_timestamp_seconds{mode="content"}'
    };
  }
  return {
    total: text(own.total) || preset.total || null,
    used: text(own.used) || preset.used || null,
    categories: text(own.categories) || preset.categories || null,
    updated: text(own.updated) || preset.updated || null,
    label: text(own.label) || "category",
    rest: text(card?.rest) || preset.rest || "Other"
  };
}
async function promQuery(url, query) {
  const endpoint = `${url.replace(/\/+$/, "")}/api/v1/query?query=${encodeURIComponent(query)}`;
  let response;
  try {
    response = await fetch(endpoint, { signal: AbortSignal.timeout(TIMEOUT) });
  } catch (err) {
    throw new HttpError(502, `Prometheus is unreachable: ${err.message}`);
  }
  if (!response.ok) throw await upstreamError("Prometheus", response);
  const body = await response.json();
  if (body?.status !== "success") throw new HttpError(502, `Prometheus: ${body?.error || "query failed"}`);
  return (body.data?.result || []).map((r) => ({ metric: r.metric || {}, value: Number(r.value?.[1]) })).filter((r) => Number.isFinite(r.value));
}
var sumOf = (series) => series.reduce((sum, s) => sum + s.value, 0);
function withRest(categories, used, total, name) {
  if (used == null) return categories;
  const rest = used - categories.reduce((sum, c) => sum + c.size, 0);
  return rest > total * 5e-3 ? [...categories, { name, size: rest, color: "gray" }] : categories;
}
async function prometheusVolume(card) {
  const { url } = getServiceConfig("prometheus", { url: { env: ["PROMETHEUS_URL"], aliases: ["host"] } });
  const base = text(card.url) || text(url);
  if (!base) throw new HttpError(503, "Prometheus URL is not configured (services.prometheus.url or PROMETHEUS_URL)");
  const q = prometheusQueries(card);
  if (!q.total || !q.categories) throw new HttpError(400, "Storage card needs pool, target or queries.total and queries.categories");
  const run = (query) => query ? promQuery(base, query) : Promise.resolve(null);
  const [total, used, categories, updated] = await Promise.all([run(q.total), run(q.used), run(q.categories), run(q.updated)]);
  if (!total.length) throw new HttpError(502, `Prometheus has no data for ${q.total}`);
  const names = card.names && typeof card.names === "object" ? card.names : {};
  const totalGb = sumOf(total) / GB;
  const list = categories.map((s) => ({ name: categoryName(s.metric[q.label], names), size: s.value / GB })).filter((c) => c.size >= SMALLEST).sort((a, b) => b.size - a.size);
  return {
    total: totalGb,
    categories: withRest(list, used?.length ? sumOf(used) / GB : null, totalGb, q.rest),
    ...updated?.length ? { updated: Math.min(...updated.map((s) => s.value)) } : {}
  };
}
async function prometheusOptions() {
  const { url } = getServiceConfig("prometheus", { url: { env: ["PROMETHEUS_URL"], aliases: ["host"] } });
  const base = text(url);
  if (!base) throw new HttpError(503, "Prometheus URL is not configured (services.prometheus.url or PROMETHEUS_URL)");
  const [pools, filesystems] = await Promise.all([
    promQuery(base, "storage_zpool_size_bytes"),
    promQuery(base, "storage_fs_size_bytes")
  ]);
  const byName = (a, b) => a.localeCompare(b);
  const mounts = /* @__PURE__ */ new Map();
  filesystems.forEach(({ metric }) => {
    if (!text(metric.target)) return;
    if (!mounts.has(metric.target)) mounts.set(metric.target, /* @__PURE__ */ new Set());
    if (text(metric.mount)) mounts.get(metric.target).add(metric.mount);
  });
  return {
    pools: [...new Set(pools.map((s) => s.metric.pool).filter(text))].sort(byName),
    targets: [...mounts.keys()].sort(byName).map((target) => ({ target, mounts: [...mounts.get(target)].sort(byName) }))
  };
}
function stateToGb(state, unit) {
  if (!state || UNAVAILABLE2.has(String(state.state).toLowerCase())) return null;
  const value = Number(state.state);
  if (!Number.isFinite(value)) return null;
  const key = String(unit || state.attributes?.unit_of_measurement || "GB").toLowerCase();
  return value * (UNITS[key] ?? 1);
}
var entityList = (value) => (Array.isArray(value) ? value : [value]).flatMap((e) => typeof e === "string" ? e.split(",") : [e?.entity_id]).map((id) => typeof id === "string" ? id.trim() : id).filter((id) => typeof id === "string" && ENTITY2.test(id));
function storageEntityIds(card) {
  if (card?.source !== "homeassistant") return [];
  const categories = Array.isArray(card.categories) ? card.categories : [];
  return [.../* @__PURE__ */ new Set([
    ...entityList(card.total),
    ...entityList(card.used),
    ...categories.flatMap((c) => entityList(c?.entities ?? c?.entity))
  ])];
}
async function homeAssistantVolume(card) {
  const states = /* @__PURE__ */ new Map();
  await Promise.all(storageEntityIds(card).map(async (id) => {
    states.set(id, await getEntityState(id).catch(() => null));
  }));
  const unit = text(card.unit) || void 0;
  const sum = (ids, own) => {
    const values = ids.map((id) => stateToGb(states.get(id), own || unit)).filter((v) => v != null);
    return values.length ? values.reduce((a, b) => a + b, 0) : null;
  };
  const categories = (Array.isArray(card.categories) ? card.categories : []).map((c, i) => {
    const size2 = sum(entityList(c?.entities ?? c?.entity), text(c?.unit));
    return size2 == null ? null : {
      name: text(c?.name) || `Category ${i + 1}`,
      size: size2,
      ...text(c?.color) ? { color: c.color.trim() } : {},
      ...text(c?.description) ? { description: c.description.trim() } : {}
    };
  }).filter((c) => c && c.size >= SMALLEST);
  const totalIds = entityList(card.total);
  const total = totalIds.length ? sum(totalIds) : Number(card.total) || null;
  if (totalIds.length && total == null) throw new HttpError(502, `Home Assistant has no size for ${totalIds.join(", ")}`);
  const used = entityList(card.used).length ? sum(entityList(card.used)) : null;
  const size = total ?? categories.reduce((s, c) => s + c.size, 0);
  return { total: size, categories: withRest(categories, used, size, text(card.rest) || "Other") };
}
async function handleStorageRequest(params) {
  if (params.endpoint === "options") return prometheusOptions();
  const card = findCard(params.card_id);
  if (card?.type !== "storage") throw new HttpError(403, `Not a storage card: ${params.card_id}`);
  if (card.source === "prometheus") return prometheusVolume(card);
  if (card.source === "homeassistant") return homeAssistantVolume(card);
  throw new HttpError(400, "Storage card has no source: set source to prometheus or homeassistant");
}

// server/serverstats.js
var TIMEOUT2 = 1e4;
var GIB = 1024 ** 3;
var SERVER_STATS_TYPE = "promstats";
var DEFAULT_INTERFACES_EXCLUDED = "lo|veth.*|docker.*|br-.*|vmbr.*|virbr.*|fwbr.*|fwpr.*|fwln.*|tap.*|cni.*|flannel.*|cali.*|hassio";
var RATE = "2m";
var HISTORY_SPAN = 10 * 60;
var HISTORY_STEP = 60;
var text2 = (value) => typeof value === "string" && value.trim() ? value.trim() : null;
var quote2 = (value) => `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
var toGb = (bytes) => Math.round((bytes || 0) / GIB * 10) / 10;
function serverStatsQueries(card) {
  const instance = text2(card?.instance);
  if (!instance) throw new HttpError(400, "Server stats card needs instance: the host's instance label in Prometheus");
  const host2 = `instance=${quote2(instance)}`;
  const fs = `${host2}, mountpoint=${quote2(text2(card.mount) || "/")}`;
  const own = text2(card.interfaces);
  const nic = own ? `${host2}, device=~${quote2(own)}` : `${host2}, device!~${quote2(DEFAULT_INTERFACES_EXCLUDED)}`;
  return {
    cpu: `100 * (1 - avg(rate(node_cpu_seconds_total{${host2}, mode="idle"}[${RATE}])))`,
    ramTotal: `node_memory_MemTotal_bytes{${host2}}`,
    ramAvailable: `node_memory_MemAvailable_bytes{${host2}}`,
    fsSize: `max(node_filesystem_size_bytes{${fs}})`,
    fsAvailable: `max(node_filesystem_avail_bytes{${fs}})`,
    netIn: `sum(rate(node_network_receive_bytes_total{${nic}}[${RATE}]))`,
    netOut: `sum(rate(node_network_transmit_bytes_total{${nic}}[${RATE}]))`,
    boot: `node_boot_time_seconds{${host2}}`,
    hwmon: `node_hwmon_temp_celsius{${host2}} * on(instance, chip, sensor) group_left(label) node_hwmon_sensor_label{${host2}}`,
    zones: `node_thermal_zone_temp{${host2}}`
  };
}
async function promApi(base, path, params) {
  const search = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  let response;
  try {
    response = await fetch(`${base.replace(/\/+$/, "")}/api/v1/${path}?${search}`, { signal: AbortSignal.timeout(TIMEOUT2) });
  } catch (err) {
    throw new HttpError(502, `Prometheus is unreachable: ${err.message}`);
  }
  if (!response.ok) throw await upstreamError("Prometheus", response);
  const body = await response.json();
  if (body?.status !== "success") throw new HttpError(502, `Prometheus: ${body?.error || "query failed"}`);
  return body.data?.result || [];
}
var first = (series) => {
  const value = Number(series?.[0]?.value?.[1]);
  return Number.isFinite(value) ? value : null;
};
function pickTemperature(hwmon, zones) {
  const label = (s) => String(s.metric?.label || "").toLowerCase();
  const last = (s) => Number(s.values?.[s.values.length - 1]?.[1]) || 0;
  const hottest = (list) => [...list].sort((a, b) => last(b) - last(a))[0];
  const zone = (needle) => zones.find((s) => String(s.metric?.type || "").toLowerCase().includes(needle));
  return hwmon.find((s) => label(s).startsWith("package id")) || hottest(hwmon.filter((s) => label(s).startsWith("core"))) || zone("x86_pkg") || zone("cpu") || hottest(hwmon.filter((s) => /cpu|tctl|tdie/.test(label(s)))) || zones[0] || hwmon[0];
}
async function serverStats(card, now = Math.floor(Date.now() / 1e3)) {
  const { url } = getServiceConfig("prometheus", { url: { env: ["PROMETHEUS_URL"], aliases: ["host"] } });
  const base = text2(card.url) || text2(url);
  if (!base) throw new HttpError(503, "Prometheus URL is not configured (services.prometheus.url or PROMETHEUS_URL)");
  const q = serverStatsQueries(card);
  const instant = (query) => promApi(base, "query", { query, time: now });
  const range = (query) => promApi(base, "query_range", { query, start: now - HISTORY_SPAN, end: now, step: HISTORY_STEP });
  const [cpu, ramTotal, ramAvailable, fsSize, fsAvailable, netIn, netOut, boot, hwmon, zones] = await Promise.all([
    instant(q.cpu),
    instant(q.ramTotal),
    instant(q.ramAvailable),
    instant(q.fsSize),
    instant(q.fsAvailable),
    instant(q.netIn),
    instant(q.netOut),
    instant(q.boot),
    range(q.hwmon),
    range(q.zones)
  ]);
  if (!ramTotal.length && !cpu.length) throw new HttpError(502, `Prometheus has no node exporter data for instance ${card.instance}`);
  const memTotal = first(ramTotal);
  const size = first(fsSize);
  const avail = first(fsAvailable);
  const bootTime = first(boot);
  const temperature = pickTemperature(hwmon, zones);
  const cpuValue = first(cpu);
  return {
    info: { hostname: text2(card.name) || String(card.instance).replace(/:\d+$/, "") },
    uptime: bootTime != null ? Math.max(0, now - bootTime) : null,
    cpu: cpuValue != null ? Math.round(Math.min(100, Math.max(0, cpuValue)) * 10) / 10 : null,
    ram: memTotal != null ? { used: toGb(memTotal - (first(ramAvailable) ?? memTotal)), total: toGb(memTotal) } : null,
    storage: size != null ? { used: toGb(size - (avail ?? 0)), free: toGb(avail), total: toGb(size) } : null,
    network: { in: Math.round(first(netIn) ?? 0), out: Math.round(first(netOut) ?? 0) },
    temp: (temperature?.values || []).map(([, v]) => Math.round(Number(v))).filter(Number.isFinite)
  };
}
async function handleServerStatsRequest(params) {
  const card = findCard(params.card_id);
  if (card?.type !== SERVER_STATS_TYPE) throw new HttpError(403, `Not a server stats card: ${params.card_id}`);
  return serverStats(card);
}

// server/backups.js
var TIMEOUT3 = 1e4;
var ENTITY3 = /^[a-z_]+\.[\w-]+$/;
var UNAVAILABLE3 = /* @__PURE__ */ new Set(["unavailable", "unknown", "none", ""]);
var STALE_AFTER = 30;
var WARN_ABOVE = 80;
var FAIL_ABOVE = 95;
var ATTEMPT_GRACE = 3600;
var text3 = (value) => typeof value === "string" && value.trim() ? value.trim() : null;
var entity = (value) => typeof value === "string" && ENTITY3.test(value.trim()) ? value.trim() : null;
var positive = (value, fallback) => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : fallback;
function backupRows(card) {
  const list = (value) => Array.isArray(value) ? value : [];
  const items = [
    ...list(card?.items).map((item) => [item, "backups"]),
    ...list(card?.maintenance).map((item) => [item, "maintenance"])
  ];
  return items.map(([item, section], index) => {
    const name = text3(item?.name);
    const base = { index, name, icon: text3(item?.icon), type: text3(item?.type), section };
    if (text3(item?.used) && text3(item?.total)) {
      return {
        ...base,
        kind: "usage",
        used: item.used.trim(),
        total: item.total.trim(),
        warnAbove: positive(item.warnAbove, WARN_ABOVE),
        failAbove: positive(item.failAbove, FAIL_ABOVE)
      };
    }
    const query = text3(item?.query);
    const entityId = query ? null : entity(item?.entity_id);
    if (!query && !entityId) return null;
    return {
      ...base,
      kind: "age",
      source: query ? "prometheus" : "homeassistant",
      query,
      entityId,
      failed: query ? text3(item?.failed) : null,
      attempted: entityId ? entity(item?.attempted) : null,
      next: entityId ? entity(item?.next) : null,
      count: text3(item?.count),
      size: text3(item?.size),
      staleAfter: positive(item?.staleAfter, STALE_AFTER)
    };
  }).filter((row) => row && row.name);
}
function getBackupEntityIds() {
  const ids = /* @__PURE__ */ new Set();
  getAllCards().filter((card) => card.type === "backups").forEach((card) => {
    backupRows(card).forEach((row) => [row.entityId, row.attempted, row.next].forEach((id) => id && ids.add(id)));
  });
  return ids;
}
async function promQuery2(url, query) {
  const endpoint = `${url.replace(/\/+$/, "")}/api/v1/query?query=${encodeURIComponent(query)}`;
  let response;
  try {
    response = await fetch(endpoint, { signal: AbortSignal.timeout(TIMEOUT3) });
  } catch (err) {
    throw new HttpError(502, `Prometheus is unreachable: ${err.message}`);
  }
  if (!response.ok) throw await upstreamError("Prometheus", response);
  const body = await response.json();
  if (body?.status !== "success") throw new HttpError(502, `Prometheus: ${body?.error || "query failed"}`);
  return (body.data?.result || []).map((r) => Number(r.value?.[1])).filter(Number.isFinite);
}
async function entityTime(entityId) {
  if (!entityId) return null;
  const state = await getEntityState(entityId).catch(() => null);
  if (!state || UNAVAILABLE3.has(String(state.state).toLowerCase())) return null;
  const ms = Date.parse(state.state);
  return Number.isFinite(ms) ? ms / 1e3 : null;
}
async function readRow(row, prom) {
  const { index, name, icon, kind, type, section } = row;
  const out = { index, name, icon, kind, type, section };
  const optional = async (query, pick) => query ? pick(await prom(query)) : null;
  const oldest = (values) => values.length ? Math.min(...values) : null;
  const sum = (values) => values.length ? values.reduce((a, b) => a + b, 0) : null;
  if (kind === "usage") {
    const [used, total] = await Promise.all([optional(row.used, sum), optional(row.total, sum)]);
    return { ...out, used, total, warnAbove: row.warnAbove, failAbove: row.failAbove };
  }
  const extras = () => Promise.all([optional(row.count, sum), optional(row.size, sum)]);
  if (row.source === "prometheus") {
    const [last2, failed2, [count2, size2]] = await Promise.all([
      optional(row.query, oldest),
      optional(row.failed, (values) => values.length ? values.some((v) => v !== 0) : null),
      extras()
    ]);
    return { ...out, last: last2, failed: failed2, count: count2, size: size2, next: null, staleAfter: row.staleAfter };
  }
  prepareHaRequest();
  const [last, attempted, next, [count, size]] = await Promise.all([
    entityTime(row.entityId),
    entityTime(row.attempted),
    entityTime(row.next),
    extras()
  ]);
  const failed = attempted == null ? null : attempted > (last ?? 0) && Date.now() / 1e3 - attempted > ATTEMPT_GRACE;
  return { ...out, last, failed, count, size, next, staleAfter: row.staleAfter };
}
async function handleBackupsRequest(params) {
  const card = findCard(params.card_id);
  if (card?.type !== "backups") throw new HttpError(403, `Not a backups card: ${params.card_id}`);
  const rows = backupRows(card);
  const { url } = getServiceConfig("prometheus", { url: { env: ["PROMETHEUS_URL"], aliases: ["host"] } });
  const base = text3(url);
  const cache2 = /* @__PURE__ */ new Map();
  const prom = (query) => {
    if (!base) return Promise.reject(new HttpError(503, "Prometheus URL is not configured (services.prometheus.url or PROMETHEUS_URL)"));
    if (!cache2.has(query)) cache2.set(query, promQuery2(base, query));
    return cache2.get(query);
  };
  const results = await Promise.all(rows.map((row) => readRow(row, prom).catch((err) => ({
    index: row.index,
    name: row.name,
    icon: row.icon,
    kind: row.kind,
    type: row.type,
    section: row.section,
    error: err?.message || String(err)
  }))));
  return { rows: results };
}

// server/litter.js
var MAX_CATS = 6;
var HISTORY_RANGES = ["today", "week", "weight"];
var ENTITY4 = /^[a-z_]+\.[\w-]+$/;
var validId = (id) => typeof id === "string" && ENTITY4.test(id);
var DAY_MS = 24 * 60 * 60 * 1e3;
var WEEK_DAYS = 7;
var WEIGHT_DAYS = 30;
var MAX_WEIGHT_POINTS = 120;
var HISTORY_CACHE_MS = { today: 3e4, week: 5 * 6e4, weight: 10 * 6e4 };
var LITTER_KEYS = ["status", "waste", "litter", "last_seen", "hopper", "reset", "clean_delay", "globe_light", "panel_lock", "sleep_start", "sleep_end", "firmware"];
function litterSettings(card) {
  const optional = (id) => validId(id) ? id : null;
  const settings = {
    entity_id: optional(card?.entity_id),
    name: typeof card?.name === "string" ? card.name : null
  };
  LITTER_KEYS.forEach((key) => {
    settings[key] = optional(card?.[key]);
  });
  settings.cats = (Array.isArray(card?.cats) ? card.cats : []).filter((c) => c && (validId(c.weight) || validId(c.visits))).slice(0, MAX_CATS).map((c, i) => ({
    name: typeof c.name === "string" && c.name ? c.name : `Cat ${i + 1}`,
    weight: optional(c.weight),
    visits: optional(c.visits),
    color: typeof c.color === "string" && c.color ? c.color : null
  }));
  return settings;
}
var entitiesOf = (box) => [box.entity_id, ...LITTER_KEYS.map((k) => box[k]), ...box.cats.flatMap((c) => [c.weight, c.visits])].filter(Boolean);
function getLitterEntityIds() {
  const ids = /* @__PURE__ */ new Set();
  getAllCards().forEach((card) => {
    if (card?.type !== "litterbox") return;
    const box = litterSettings(card);
    if (box.entity_id) entitiesOf(box).forEach((id) => ids.add(id));
  });
  return ids;
}
function lookUp(cardId) {
  const card = findCard(cardId);
  const box = card?.type === "litterbox" ? litterSettings(card) : null;
  if (!box?.entity_id) throw new HttpError(403, `Not a litter box card: ${cardId}`);
  return box;
}
var toNumber = (v) => {
  const n = typeof v === "string" && v.trim() === "" ? NaN : Number(v);
  return v === null || v === void 0 || !Number.isFinite(n) ? null : n;
};
var known = (state) => state && state.state !== "unavailable" && state.state !== "unknown" ? state.state : null;
async function litterData(params, readState = getEntityState) {
  const box = lookUp(params.card_id);
  const list = [...new Set(entitiesOf(box))];
  const loaded = await Promise.all(list.map((id) => readState(id).catch(() => null)));
  const states = Object.fromEntries(list.map((id, i) => [id, loaded[i]]));
  const of = (key) => box[key] ? states[box[key]] : null;
  const percent = (key) => {
    const n = toNumber(known(of(key)));
    return n === null ? null : Math.min(100, Math.max(0, n));
  };
  const select = (key) => {
    const s = of(key);
    if (!s) return null;
    return { value: known(s), options: Array.isArray(s.attributes?.options) ? s.attributes.options.map(String) : [] };
  };
  const main = states[box.entity_id];
  const lock = known(of("panel_lock"));
  const firmware = of("firmware");
  return {
    entity_id: box.entity_id,
    name: box.name || main?.attributes?.friendly_name || box.entity_id,
    state: main?.state ?? "unavailable",
    status: known(of("status")),
    waste: percent("waste"),
    litter: percent("litter"),
    last_seen: known(of("last_seen")),
    hopper: known(of("hopper")),
    resettable: Boolean(box.reset),
    clean_delay: select("clean_delay"),
    globe_light: select("globe_light"),
    panel_lock: lock === null ? null : lock === "on",
    sleep: box.sleep_start || box.sleep_end ? { start: known(of("sleep_start")), end: known(of("sleep_end")) } : null,
    firmware: firmware ? {
      update: known(firmware) === "on",
      installed: firmware.attributes?.installed_version ?? null,
      latest: firmware.attributes?.latest_version ?? null
    } : null,
    cats: box.cats.map((c, index) => {
      const weight = c.weight ? states[c.weight] : null;
      const visits = c.visits ? states[c.visits] : null;
      return {
        index,
        name: c.name,
        color: c.color,
        weight: toNumber(known(weight)),
        weight_unit: weight?.attributes?.unit_of_measurement || "",
        weighed_at: known(weight) !== null ? weight.last_changed || null : null,
        visits: toNumber(known(visits))
      };
    })
  };
}
async function loadHistory(ids, start, end) {
  if (ids.length === 0) return {};
  const query = `filter_entity_id=${ids.map(encodeURIComponent).join(",")}&end_time=${encodeURIComponent(new Date(end).toISOString())}&minimal_response&no_attributes`;
  const result = await haRequest(`/history/period/${encodeURIComponent(new Date(start).toISOString())}?${query}`);
  const byId2 = {};
  (Array.isArray(result) ? result : []).forEach((list) => {
    if (!Array.isArray(list) || !list[0]?.entity_id) return;
    byId2[list[0].entity_id] = list.map((s) => ({ t: Date.parse(s.last_changed || s.last_updated), v: toNumber(s.state) })).filter((s) => Number.isFinite(s.t) && s.v !== null).sort((a, b) => a.t - b.t);
  });
  return byId2;
}
function dayStart(t) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function visitTimes(samples, since) {
  const times = [];
  let prev = null;
  samples.forEach(({ t, v }) => {
    if (prev !== null && v > prev && t >= since) {
      for (let i = 0; i < Math.min(v - prev, 20); i++) times.push(t);
    }
    prev = v;
  });
  return times;
}
function visitsPerDay(samples, now, days = WEEK_DAYS) {
  const today = dayStart(now);
  return Array.from({ length: days }, (_, i) => {
    const start = dayStart(today - (days - 1 - i) * DAY_MS + DAY_MS / 2);
    const end = i === days - 1 ? now + 1 : dayStart(start + DAY_MS + DAY_MS / 2);
    const inDay = samples.filter((s) => s.t >= start && s.t < end).map((s) => s.v);
    return inDay.length ? Math.max(0, ...inDay) : 0;
  });
}
function thin(samples, max = MAX_WEIGHT_POINTS) {
  if (samples.length <= max) return samples;
  const step = (samples.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => samples[Math.round(i * step)]);
}
var historyCache = /* @__PURE__ */ new Map();
async function litterHistory(params, now = Date.now()) {
  const box = lookUp(params.card_id);
  const range = String(params.range || "today");
  if (!HISTORY_RANGES.includes(range)) throw new HttpError(400, `Unknown range: ${range}`);
  const key = `${params.card_id}|${range}`;
  const hit = historyCache.get(key);
  if (hit && now - hit.at < HISTORY_CACHE_MS[range] && hit.at <= now) return hit.promise;
  const load = async () => {
    if (range === "weight") {
      const ids2 = box.cats.map((c) => c.weight).filter(Boolean);
      const history2 = await loadHistory(ids2, now - WEIGHT_DAYS * DAY_MS, now);
      return { range, cats: box.cats.map((c, index) => ({ index, points: c.weight ? thin(history2[c.weight] || []) : [] })) };
    }
    const ids = box.cats.map((c) => c.visits).filter(Boolean);
    const start = range === "today" ? dayStart(now) : dayStart(dayStart(now) - (WEEK_DAYS - 1) * DAY_MS + DAY_MS / 2);
    const history = await loadHistory(ids, start - 60 * 60 * 1e3, now);
    if (range === "today") {
      return { range, cats: box.cats.map((c, index) => ({ index, visits: c.visits ? visitTimes(history[c.visits] || [], start) : [] })) };
    }
    return { range, start, cats: box.cats.map((c, index) => ({ index, days: c.visits ? visitsPerDay(history[c.visits] || [], now) : Array(WEEK_DAYS).fill(0) })) };
  };
  const entry = { at: now, promise: load() };
  historyCache.set(key, entry);
  entry.promise.catch(() => historyCache.delete(key));
  return entry.promise;
}
async function litterCall(params, readState = getEntityState) {
  const box = lookUp(params.card_id);
  const { action } = params;
  if (action === "clean") return { domain: "vacuum", service: "start", body: { entity_id: box.entity_id } };
  if (action === "reset") {
    if (!box.reset) throw new HttpError(403, "This litter box has no reset button");
    return { domain: "button", service: "press", body: { entity_id: box.reset } };
  }
  if (action === "set_clean_delay" || action === "set_globe_light") {
    const id = box[action === "set_clean_delay" ? "clean_delay" : "globe_light"];
    if (!id) throw new HttpError(403, `This litter box has no ${action === "set_clean_delay" ? "clean delay" : "globe light"} setting`);
    const state = await readState(id);
    const options = (state?.attributes?.options || []).map(String);
    if (!options.includes(String(params.value))) throw new HttpError(400, `Unknown option: ${params.value}`);
    return { domain: id.split(".")[0] === "input_select" ? "input_select" : "select", service: "select_option", body: { entity_id: id, option: String(params.value) } };
  }
  if (action === "set_panel_lock") {
    if (!box.panel_lock) throw new HttpError(403, "This litter box has no panel lock");
    if (typeof params.value !== "boolean") throw new HttpError(400, "value must be true or false");
    return { domain: "homeassistant", service: params.value ? "turn_on" : "turn_off", body: { entity_id: box.panel_lock } };
  }
  throw new HttpError(400, `Unknown litter box action: ${action}`);
}
async function litterAction(params) {
  const { domain, service, body } = await litterCall(params);
  return haRequest(`/services/${domain}/${service}`, { method: "POST", body: JSON.stringify(body) });
}

// server/demoPrinter.js
var DEMO_PRINT_MINUTES = 516;
var DEMO_SPOOLS = [["#AF7933FF", "Generic PLA"], ["#2850E0FF", "Generic PLA Silk"], ["#FFFFFFFF", "Generic PLA"], ["#161616FF", "Generic PLA"]];
var printerStore = /* @__PURE__ */ new Map();
function printerState(cardId) {
  if (!printerStore.has(cardId)) {
    printerStore.set(cardId, { status: "running", light: "on", startedAt: Date.now() - DEMO_PRINT_MINUTES * 0.51 * 6e4 });
  }
  const p = printerStore.get(cardId);
  if (p.status === "running" && Date.now() - p.startedAt >= DEMO_PRINT_MINUTES * 6e4) p.status = "finish";
  return p;
}
function demoPrinter(params) {
  const settings = printerOf(params.card_id);
  const p = printerState(params.card_id);
  const printing = p.status === "running" || p.status === "pause";
  const progress = Math.min(100, (Date.now() - p.startedAt) / (DEMO_PRINT_MINUTES * 6e4) * 100);
  const left = DEMO_PRINT_MINUTES * (1 - progress / 100);
  return {
    name: settings.name || settings.printer.toUpperCase(),
    status: p.status,
    stage: p.status === "running" ? "printing" : "idle",
    job: "Omega Headphone Holder - Wood Look",
    progress: Math.round(progress),
    layer: Math.round(progress / 100 * 451),
    totalLayers: 451,
    remaining: Math.round(left),
    endTime: new Date(Date.now() + left * 6e4).toISOString(),
    changedAt: (/* @__PURE__ */ new Date()).toISOString(),
    weight: 186.42,
    length: 62.5,
    error: null,
    nozzle: { value: printing ? 220 : 26, target: printing ? 220 : 0 },
    bed: { value: printing ? 55 : 20, target: printing ? 55 : 0 },
    chamber: printing ? 38 : 24,
    humidity: 43,
    spools: DEMO_SPOOLS.map(([color, name], i) => ({
      entity_id: `sensor.${settings.ams || "ams"}_tray_${i + 1}`,
      slot: `AMS Tray ${i + 1}`,
      name,
      color,
      active: printing && i === 0,
      empty: false
    })),
    controls: { pause: true, resume: true, stop: true },
    light: p.light
  };
}
function demoPrinterAction(params) {
  printerOf(params.card_id);
  const p = printerState(params.card_id);
  const changes = {
    pause: { status: "pause" },
    resume: { status: "running" },
    stop: { status: "idle" },
    light_on: { light: "on" },
    light_off: { light: "off" }
  };
  if (!Object.hasOwn(changes, String(params.action))) throw new HttpError(400, `Unknown printer action: ${params.action}`);
  Object.assign(p, changes[params.action]);
  return [];
}
function demoPrinterRequest(params) {
  if (params.endpoint === "printer") return demoPrinter(params);
  if (params.endpoint === "action") return demoPrinterAction(params);
  throw new HttpError(400, `Unknown printer endpoint: ${params.endpoint}`);
}

// server/demoStorage.js
var DEMO_POOL = {
  total: 3720,
  categories: [
    { name: "Media", size: 1480 },
    { name: "Photos", size: 410 },
    { name: "VM disks & dumps", size: 380 },
    { name: "Backups", size: 290 },
    { name: "Data share", size: 120 },
    { name: "Paperless", size: 12 },
    { name: "Snapshots & other", size: 140, color: "gray" }
  ]
};
var DEMO_DISK = {
  total: 64,
  categories: [
    { name: "Docker images", size: 11.4 },
    { name: "Docker volumes", size: 6.2 },
    { name: "System", size: 4.1 },
    { name: "Apps", size: 3.6 },
    { name: "Build cache", size: 2.3 },
    { name: "Logs", size: 0.9 },
    { name: "Journal", size: 0.5 }
  ]
};
var DEMO_OPTIONS = {
  pools: ["tank"],
  targets: [
    { target: "docker-node-01", mounts: ["/", "/var/lib/docker"] },
    { target: "media-server", mounts: ["/"] }
  ]
};
function demoStorageRequest(params) {
  if (params.endpoint === "options") return DEMO_OPTIONS;
  const card = findCard(params.card_id);
  if (card?.type !== "storage") throw new HttpError(403, `Not a storage card: ${params.card_id}`);
  const updated = Math.floor(Date.now() / 1e3) - 5 * 3600;
  if (card.source === "homeassistant" && Array.isArray(card.categories) && card.categories.length) {
    const categories = card.categories.map((c, i) => ({
      name: c?.name || `Category ${i + 1}`,
      size: Math.round(900 / (i + 1.5)),
      color: c?.color,
      description: c?.description
    }));
    return { total: Number(card.total) || 2e3, categories };
  }
  return { ...card.pool || card.source !== "prometheus" ? DEMO_POOL : DEMO_DISK, updated };
}

// server/demoServerStats.js
var MB = 1024 * 1024;
var drift = (low, high, period, phase = 0) => low + (Math.sin(Date.now() / 1e3 / period + phase) + 1) / 2 * (high - low);
var round = (value, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits;
function demoServerStatsRequest(params) {
  const card = findCard(params.card_id);
  if (card?.type !== SERVER_STATS_TYPE) throw new HttpError(403, `Not a server stats card: ${params.card_id}`);
  const now = Date.now() / 1e3;
  const temp = Array.from({ length: 11 }, (_, i) => Math.round(52 + 6 * Math.sin((now - (10 - i) * 60) / 300)));
  return {
    info: { hostname: card.name || card.instance || "homelab" },
    uptime: 34 * 86400 + 5 * 3600,
    cpu: round(drift(12, 46, 90)),
    ram: { used: round(drift(21, 29, 300, 1)), total: 62.6 },
    storage: { used: 1204, free: 659, total: 1863 },
    network: { in: Math.round(drift(2, 38, 45, 2) * MB), out: Math.round(drift(0.5, 6, 60, 3) * MB) },
    temp
  };
}

// server/demoBackups.js
var HOUR = 3600;
var TB = 1e12;
function demoBackupsRequest(params) {
  const card = findCard(params.card_id);
  if (card?.type !== "backups") throw new HttpError(403, `Not a backups card: ${params.card_id}`);
  const now = Date.now() / 1e3;
  return {
    rows: backupRows(card).map((row, i) => {
      const base = { index: row.index, name: row.name, icon: row.icon, kind: row.kind, type: row.type, section: row.section };
      if (row.kind === "usage") return { ...base, used: 0.58 * TB, total: TB, warnAbove: row.warnAbove, failAbove: row.failAbove };
      const age = i === 3 ? row.staleAfter * 1.5 * HOUR : i === 5 ? null : (4 + i * 1.7) * HOUR;
      return {
        ...base,
        last: age == null ? null : now - age,
        failed: age == null ? null : false,
        count: row.count ? 14 - i % 4 : null,
        size: row.size ? (12 + i * 7) * 1e9 : null,
        next: row.next ? now + 9 * HOUR : null,
        staleAfter: row.staleAfter
      };
    })
  };
}

// server/demoLitter.js
var DAY_MS2 = 24 * 60 * 60 * 1e3;
var CYCLE_MS = 25 * 1e3;
var CAT_SEEDS = [[3.32, 4, 1.5], [5.06, 3, 3], [4.4, 3, 2], [3.9, 4, 4]];
var store = {
  waste: 46,
  cycleUntil: 0,
  clean_delay: "7",
  globe_light: "on",
  panel_lock: false
};
function roles() {
  const map = /* @__PURE__ */ new Map();
  getAllCards().forEach((card) => {
    if (card?.type !== "litterbox") return;
    const box = litterSettings(card);
    if (!box.entity_id) return;
    map.set(box.entity_id, { key: "vacuum" });
    LITTER_KEYS.forEach((key) => {
      if (box[key]) map.set(box[key], { key });
    });
    box.cats.forEach((c, cat) => {
      if (c.weight) map.set(c.weight, { key: "weight", cat });
      if (c.visits) map.set(c.visits, { key: "visits", cat });
    });
  });
  return map;
}
function demoVisits(cat, day, now) {
  const [, perDay, first2] = CAT_SEEDS[cat % CAT_SEEDS.length];
  const dayIndex = Math.round(day / DAY_MS2);
  const count = perDay + ((dayIndex + cat) % 3 === 0 ? 1 : 0);
  const gap = (22 - first2) / count;
  return Array.from({ length: count }, (_, i) => {
    const jitter = ((dayIndex * 7 + cat * 13 + i * 29) % 17 / 17 - 0.5) * gap * 0.6;
    return Math.round(day + (first2 + i * gap + jitter) * 60 * 60 * 1e3);
  }).filter((t) => t <= now);
}
var weightAt = (cat, t) => {
  const [base] = CAT_SEEDS[cat % CAT_SEEDS.length];
  const days = t / DAY_MS2;
  return Math.round((base + Math.sin(days / 9 + cat) * 0.06 + Math.sin(days * 1.7 + cat * 2) * 0.015) * 100) / 100;
};
var statusCode = (now) => now < store.cycleUntil ? "ccp" : store.waste >= 100 ? "dfs" : "rdy";
function demoLitterState(entityId, now = Date.now()) {
  const role = roles().get(entityId);
  if (!role) return null;
  const state = (value, attributes = {}, extra = {}) => ({ entity_id: entityId, state: String(value), attributes, ...extra });
  const today = dayStart(now);
  switch (role.key) {
    case "vacuum":
      return state(now < store.cycleUntil ? "cleaning" : "docked", { friendly_name: "Litter-Robot 4" });
    case "status":
      return state(statusCode(now));
    case "waste":
      return state(store.waste, { unit_of_measurement: "%" });
    case "litter":
      return state(82, { unit_of_measurement: "%" });
    case "last_seen":
      return state(new Date(now - 4 * 60 * 1e3).toISOString(), { device_class: "timestamp" });
    case "hopper":
      return state("enabled");
    case "reset":
      return state(new Date(now - 3 * DAY_MS2).toISOString());
    case "clean_delay":
      return state(store.clean_delay, { options: ["3", "7", "15"] });
    case "globe_light":
      return state(store.globe_light, { options: ["off", "on", "auto"] });
    case "panel_lock":
      return state(store.panel_lock ? "on" : "off");
    case "sleep_start":
      return state(new Date(today + 23 * 60 * 60 * 1e3).toISOString(), { device_class: "timestamp" });
    case "sleep_end":
      return state(new Date(today + 31 * 60 * 60 * 1e3).toISOString(), { device_class: "timestamp" });
    case "firmware":
      return state("off", { installed_version: "ESP: 1.1.75 / PIC: 10512.3", latest_version: "ESP: 1.1.75 / PIC: 10512.3" });
    case "weight": {
      const visits = [...demoVisits(role.cat, today - DAY_MS2, now), ...demoVisits(role.cat, today, now)];
      const last = visits[visits.length - 1] ?? now - DAY_MS2;
      return state(weightAt(role.cat, last).toFixed(2), { unit_of_measurement: "kg" }, { last_changed: new Date(last).toISOString() });
    }
    case "visits":
      return state(demoVisits(role.cat, today, now).length);
    default:
      return null;
  }
}
var demoLitterbox = (params) => litterData(params, async (id) => demoLitterState(id));
function demoLitterHistory(params, now = Date.now()) {
  const card = findCard(params.card_id);
  if (card?.type !== "litterbox") throw new HttpError(403, `Not a litter box card: ${params.card_id}`);
  const box = litterSettings(card);
  const range = String(params.range || "today");
  if (!HISTORY_RANGES.includes(range)) throw new HttpError(400, `Unknown range: ${range}`);
  const today = dayStart(now);
  if (range === "today") {
    return { range, cats: box.cats.map((c, index) => ({ index, visits: c.visits ? demoVisits(index, today, now) : [] })) };
  }
  if (range === "week") {
    const start = dayStart(today - 6 * DAY_MS2 + DAY_MS2 / 2);
    const days = Array.from({ length: 7 }, (_, d) => dayStart(start + d * DAY_MS2 + DAY_MS2 / 2));
    return { range, start, cats: box.cats.map((c, index) => ({ index, days: days.map((day) => c.visits ? demoVisits(index, day, now).length : 0) })) };
  }
  return {
    range,
    cats: box.cats.map((c, index) => ({
      index,
      points: c.weight ? Array.from({ length: 30 }, (_, d) => {
        const t = today - (29 - d) * DAY_MS2 + 9 * 60 * 60 * 1e3;
        return { t, v: weightAt(index, t) };
      }).filter((p) => p.t <= now) : []
    }))
  };
}
async function demoLitterAction(params, now = Date.now()) {
  const { domain, body } = await litterCall(params, async (id) => demoLitterState(id, now));
  if (params.action === "clean") {
    store.cycleUntil = now + CYCLE_MS;
    store.waste = Math.min(100, store.waste + 2);
  } else if (params.action === "reset") {
    store.waste = 0;
  } else if (domain === "select" || domain === "input_select") {
    store[params.action === "set_clean_delay" ? "clean_delay" : "globe_light"] = body.option;
  } else if (params.action === "set_panel_lock") {
    store.panel_lock = params.value;
  }
  return [];
}

// server/mealie.js
var DAY = 24 * 60 * 60 * 1e3;
var RECIPE_ID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
var IMAGE_SIZES = { tiny: "tiny-original.webp", min: "min-original.webp", original: "original.webp" };
var ORDERS = {
  random: { orderBy: "random" },
  name: { orderBy: "name", orderDirection: "asc" },
  rating: { orderBy: "rating", orderDirection: "desc" },
  recent: { orderBy: "created_at", orderDirection: "desc" },
  made: { orderBy: "last_made", orderDirection: "desc" }
};
var MAX_DAYS = 31;
var MAX_RECIPES = 30;
var CACHE_MS = 5 * 60 * 1e3;
var cache = /* @__PURE__ */ new Map();
function getMealieConfig(card) {
  const { url, apiKey, publicUrl } = getServiceConfig("mealie", {
    url: { env: ["MEALIE_URL"] },
    apiKey: { env: ["MEALIE_API_KEY", "MEALIE_TOKEN"], aliases: ["api_key", "token"] },
    publicUrl: { env: ["MEALIE_PUBLIC_URL"], aliases: ["public_url"] }
  });
  const base = String(card?.url || url || "").replace(/\/+$/, "");
  if (!base || !apiKey) throw new HttpError(503, "Mealie is not configured: set services.mealie.url and apiKey");
  return { url: base, apiKey, publicUrl: String(card?.publicUrl || publicUrl || base).replace(/\/+$/, "") };
}
function mealieCard(cardId) {
  const card = cardId !== void 0 ? findCard(cardId) : void 0;
  if (!card || card.type !== "mealie") throw new HttpError(404, `Mealie card not found: ${cardId}`);
  return card;
}
async function mealieGet({ url, apiKey }, path, query = {}) {
  const target = new URL(`${url}${path}`);
  for (const [key, value] of Object.entries(query)) {
    for (const v of [value].flat()) if (v !== void 0 && v !== null) target.searchParams.append(key, String(v));
  }
  const res = await fetch(target, { headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw await upstreamError("Mealie", res);
  return res.json();
}
async function firstOf(mealie, paths, query) {
  for (const path of paths) {
    const data = await mealieGet(mealie, path, query);
    if (data !== null) return data;
  }
  return null;
}
async function cached(key, load) {
  const hit = cache.get(key);
  if (hit && hit.until > Date.now()) return hit.value;
  const value = await load();
  cache.set(key, { value, until: Date.now() + CACHE_MS });
  return value;
}
async function groupSlug(mealie, card) {
  if (card.group) return String(card.group);
  try {
    return await cached(`${mealie.url}|group`, async () => {
      const self = await mealieGet(mealie, "/api/users/self");
      return self?.groupSlug || "home";
    });
  } catch (err) {
    logger.warn(`[mealie] Could not read the group: ${err.message}`);
    return "home";
  }
}
async function mealieStats(mealie) {
  return cached(`${mealie.url}|stats`, async () => {
    const s = await firstOf(mealie, ["/api/households/statistics", "/api/groups/statistics"]);
    const pick = (key) => Number.isFinite(s?.[key]) ? s[key] : null;
    return {
      recipes: pick("totalRecipes"),
      categories: pick("totalCategories"),
      tags: pick("totalTags"),
      tools: pick("totalTools"),
      users: pick("totalUsers")
    };
  });
}
var isoDay = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
function normalizeRecipe(recipe, publicUrl, group) {
  return {
    id: recipe.id,
    slug: recipe.slug,
    name: recipe.name || "Untitled recipe",
    url: recipe.slug ? `${publicUrl}/g/${encodeURIComponent(group)}/r/${encodeURIComponent(recipe.slug)}` : null,
    image: recipe.image ? String(recipe.image) : null,
    totalTime: recipe.totalTime || null,
    rating: Number.isFinite(recipe.rating) ? recipe.rating : null,
    categories: (recipe.recipeCategory || []).map((c) => c.name).filter(Boolean)
  };
}
function normalizePlanEntry(entry, publicUrl, group) {
  const recipe = entry.recipe ? normalizeRecipe(entry.recipe, publicUrl, group) : null;
  return {
    id: entry.id,
    date: String(entry.date || "").slice(0, 10),
    meal: entry.entryType || "dinner",
    title: recipe?.name || entry.title || "Note",
    note: entry.text || null,
    recipe
  };
}
var MEAL_ORDER = ["breakfast", "lunch", "dinner", "side", "snack", "drink", "dessert"];
var byDayAndMeal = (a, b) => a.date.localeCompare(b.date) || (MEAL_ORDER.indexOf(a.meal) + 1 || 99) - (MEAL_ORDER.indexOf(b.meal) + 1 || 99);
async function mealPlan(mealie, card, group) {
  const days = Math.min(MAX_DAYS, Math.max(1, Math.round(Number(card.days) || 7)));
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const start = isoDay(today);
  const end = isoDay(new Date(today.getTime() + (days - 1) * DAY));
  const data = await firstOf(mealie, ["/api/households/mealplans", "/api/groups/mealplans"], {
    start_date: start,
    end_date: end,
    perPage: -1,
    orderBy: "date",
    orderDirection: "asc"
  });
  const meals = [card.meals || []].flat().map((m) => String(m).toLowerCase());
  const entries = (data?.items || []).map((e) => normalizePlanEntry(e, mealie.publicUrl, group)).filter((e) => meals.length === 0 || meals.includes(e.meal)).sort(byDayAndMeal);
  return { start, end, entries };
}
async function categoriesOf(mealie, card) {
  const all = await cached(`${mealie.url}|categories`, async () => {
    const data = await mealieGet(mealie, "/api/organizers/categories", { perPage: -1, orderBy: "name", orderDirection: "asc" });
    return (data?.items || []).map((c) => ({ id: c.id, name: c.name, slug: c.slug }));
  });
  const wanted = [card.categories || []].flat().map((c) => String(c).toLowerCase()).filter(Boolean);
  if (wanted.length === 0) return all;
  return wanted.map((w) => all.find((c) => c.slug?.toLowerCase() === w || c.name?.toLowerCase() === w)).filter(Boolean);
}
async function recipesOf(mealie, card, category, group) {
  const order = ORDERS[card.order] || ORDERS.random;
  const limit = Math.min(MAX_RECIPES, Math.max(1, Math.round(Number(card.limit) || 12)));
  const data = await mealieGet(mealie, "/api/recipes", {
    categories: category.id,
    page: 1,
    perPage: limit,
    // The same random order all day, so the card doesn't reshuffle on every poll
    paginationSeed: order.orderBy === "random" ? isoDay(/* @__PURE__ */ new Date()) : void 0,
    ...order
  });
  return {
    total: Number.isFinite(data?.total) ? data.total : (data?.items || []).length,
    recipes: (data?.items || []).map((r) => normalizeRecipe(r, mealie.publicUrl, group))
  };
}
async function handleMealieRequest({ cardId, view, category }) {
  const card = mealieCard(cardId);
  const mealie = getMealieConfig(card);
  const group = await groupSlug(mealie, card);
  const stats = await mealieStats(mealie);
  const link = `${mealie.publicUrl}/g/${encodeURIComponent(group)}`;
  if (view === "recipes") {
    const categories = await categoriesOf(mealie, card);
    const selected = categories.find((c) => c.slug === category) || categories[0];
    const { total, recipes } = selected ? await recipesOf(mealie, card, selected, group) : { total: 0, recipes: [] };
    return { stats, link, view: "recipes", categories, category: selected?.slug ?? null, total, recipes };
  }
  return { stats, link, view: "plan", plan: await mealPlan(mealie, card, group) };
}
async function fetchRecipeImage(cardId, recipeId, size = "min") {
  if (!RECIPE_ID.test(String(recipeId))) throw new HttpError(400, "Invalid recipe id");
  const mealie = getMealieConfig(mealieCard(cardId));
  const file = IMAGE_SIZES[size] || IMAGE_SIZES.min;
  const res = await fetch(`${mealie.url}/api/media/recipes/${recipeId}/images/${file}`);
  if (!res.ok) throw new HttpError(res.status === 404 ? 404 : 502, `Mealie returned ${res.status} for the picture`);
  return { contentType: res.headers.get("content-type") || "image/webp", body: Buffer.from(await res.arrayBuffer()) };
}

// server/demoMealie.js
var DAY2 = 24 * 60 * 60 * 1e3;
var RECIPES = (
  /** @type {Array<[string, string, string[], string, number, string, string, string]>} */
  [
    ["Shakshuka", "shakshuka", ["breakfast", "vegetarian"], "PT30M", 5, "\u{1F373}", "#f2994a", "#b23a1e"],
    ["Overnight Oats", "overnight-oats", ["breakfast", "vegetarian"], "PT10M", 4, "\u{1F963}", "#f6e7c1", "#c99a5b"],
    ["Buttermilk Pancakes", "buttermilk-pancakes", ["breakfast", "baking"], "PT25M", 5, "\u{1F95E}", "#f7c873", "#b86b25"],
    ["Thai Green Curry", "thai-green-curry", ["dinner", "asian"], "PT40M", 5, "\u{1F35B}", "#8bc34a", "#2e6b30"],
    ["Spaghetti Carbonara", "spaghetti-carbonara", ["dinner", "pasta"], "PT25M", 5, "\u{1F35D}", "#f9d976", "#c4741b"],
    ["Lemon Herb Salmon", "lemon-herb-salmon", ["dinner", "fish"], "PT30M", 4, "\u{1F41F}", "#ffb199", "#d15a40"],
    ["Mushroom Risotto", "mushroom-risotto", ["dinner", "vegetarian"], "PT45M", 4, "\u{1F344}", "#d7c4a3", "#7b5e3b"],
    ["Chicken Tikka Masala", "chicken-tikka-masala", ["dinner", "asian"], "PT1H", 5, "\u{1F357}", "#ff9a5a", "#a8361a"],
    ["Margherita Pizza", "margherita-pizza", ["dinner", "baking", "vegetarian"], "PT1H30M", 5, "\u{1F355}", "#ff6b6b", "#a52a2a"],
    ["Beef Tacos", "beef-tacos", ["dinner"], "PT30M", 4, "\u{1F32E}", "#ffd166", "#c0632b"],
    ["Ramen Bowl", "ramen-bowl", ["dinner", "asian"], "PT50M", 4, "\u{1F35C}", "#ffcf9f", "#8a4b2a"],
    ["Greek Salad", "greek-salad", ["lunch", "vegetarian"], "PT15M", 4, "\u{1F957}", "#a8e063", "#3f7d20"],
    ["Tomato Soup", "tomato-soup", ["lunch", "vegetarian"], "PT35M", 3, "\u{1F345}", "#ff7e5f", "#b0302a"],
    ["Club Sandwich", "club-sandwich", ["lunch"], "PT15M", 3, "\u{1F96A}", "#f3d9a4", "#a87a3d"],
    ["Banana Bread", "banana-bread", ["baking", "dessert"], "PT1H10M", 5, "\u{1F34C}", "#ffe58f", "#b8862b"],
    ["Chocolate Lava Cake", "chocolate-lava-cake", ["dessert", "baking"], "PT25M", 5, "\u{1F36B}", "#a8735a", "#3e1f14"],
    ["Apple Crumble", "apple-crumble", ["dessert", "baking"], "PT50M", 4, "\u{1F34E}", "#f7b267", "#9c3d1f"],
    ["Sushi Rolls", "sushi-rolls", ["dinner", "asian", "fish"], "PT1H", 4, "\u{1F363}", "#ffb4a2", "#3d405b"]
  ].map(([name, slug, categories, totalTime, rating, emoji, from, to], i) => ({
    id: `0d3a${String(i).padStart(4, "0")}-5e1c-4b7a-9f20-6c1e0b${String(1e3 + i).padStart(6, "0")}`,
    name,
    slug,
    categories,
    totalTime,
    rating,
    emoji,
    from,
    to
  }))
);
var CATEGORIES = {
  dinner: "Dinner",
  breakfast: "Breakfast",
  lunch: "Lunch",
  vegetarian: "Vegetarian",
  asian: "Asian",
  pasta: "Pasta",
  fish: "Fish",
  baking: "Baking",
  dessert: "Dessert"
};
var PLAN = [
  [0, "breakfast", "overnight-oats"],
  [0, "dinner", "thai-green-curry"],
  [1, "dinner", "spaghetti-carbonara"],
  [2, "lunch", "greek-salad"],
  [2, "dinner", "lemon-herb-salmon"],
  [3, "dinner", null, "Leftovers", "Use up the curry"],
  [4, "dinner", "margherita-pizza"],
  [5, "breakfast", "buttermilk-pancakes"],
  [5, "dinner", "ramen-bowl"],
  [6, "dinner", "chicken-tikka-masala"],
  [8, "dinner", "mushroom-risotto"],
  [9, "dinner", "beef-tacos"]
];
var bySlug = new Map(RECIPES.map((r) => [r.slug, r]));
var byId = new Map(RECIPES.map((r) => [r.id, r]));
var isoDay2 = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
var recipeOut = (r) => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  url: null,
  image: "demo",
  totalTime: r.totalTime,
  rating: r.rating,
  categories: r.categories.map((c) => CATEGORIES[c])
});
function demoMealie({ cardId, view, category }) {
  const card = cardId !== void 0 ? findCard(cardId) : void 0;
  if (!card || card.type !== "mealie") throw new HttpError(404, `Mealie card not found: ${cardId}`);
  const link = null;
  const stats = { recipes: 214, categories: Object.keys(CATEGORIES).length, tags: 37, tools: 12, users: 3 };
  if (view === "recipes") {
    const wanted = [card.categories || []].flat().map((c) => String(c).toLowerCase());
    const slugs = wanted.length > 0 ? wanted.filter((s) => CATEGORIES[s]) : Object.keys(CATEGORIES);
    const categories = slugs.map((slug) => ({ id: `cat-${slug}`, slug, name: CATEGORIES[slug] }));
    const selected = categories.find((c) => c.slug === category) || categories[0];
    const recipes = selected ? RECIPES.filter((r) => r.categories.includes(selected.slug)) : [];
    return { stats, link, view: "recipes", categories, category: selected?.slug ?? null, total: recipes.length * 7, recipes: recipes.map(recipeOut) };
  }
  const days = Math.min(MAX_DAYS, Math.max(1, Math.round(Number(card.days) || 7)));
  const today = /* @__PURE__ */ new Date();
  today.setHours(0, 0, 0, 0);
  const meals = [card.meals || []].flat().map((m) => String(m).toLowerCase());
  const entries = PLAN.filter(([offset, meal]) => offset < days && (meals.length === 0 || meals.includes(meal))).map(([offset, meal, slug, title, note], i) => {
    const recipe = slug ? recipeOut(bySlug.get(slug)) : null;
    return {
      id: `plan-${i}`,
      date: isoDay2(new Date(today.getTime() + offset * DAY2)),
      meal,
      title: recipe?.name || title,
      note: note || null,
      recipe
    };
  });
  return {
    stats,
    link,
    view: "plan",
    plan: { start: isoDay2(today), end: isoDay2(new Date(today.getTime() + (days - 1) * DAY2)), entries }
  };
}
function demoRecipeImage(recipeId) {
  const r = byId.get(String(recipeId));
  if (!r) throw new HttpError(404, "No such demo recipe");
  const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
<defs><radialGradient id="g" cx="35%" cy="30%" r="90%"><stop offset="0" stop-color="${r.from}"/><stop offset="1" stop-color="${r.to}"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#g)"/>
<circle cx="200" cy="150" r="96" fill="#fff" fill-opacity=".18"/>
<text x="200" y="152" font-size="120" text-anchor="middle" dominant-baseline="central">${r.emoji}</text>
</svg>`;
  return { contentType: "image/svg+xml", body };
}

// server/index.js
async function handleLitterRequest(params) {
  prepareHaRequest();
  if (params.endpoint === "litterbox") return litterData(params);
  if (params.endpoint === "litterbox_history") return litterHistory(params);
  if (params.endpoint === "litterbox_action") return litterAction(params);
  throw new HttpError(400, `Unknown litter box endpoint: ${params.endpoint}`);
}
function demoLitterRequest(params) {
  if (params.endpoint === "litterbox") return demoLitterbox(params);
  if (params.endpoint === "litterbox_history") return demoLitterHistory(params);
  if (params.endpoint === "litterbox_action") return demoLitterAction(params);
  throw new HttpError(400, `Unknown litter box endpoint: ${params.endpoint}`);
}
function mealieRoutes(router) {
  router.get("/mealie/image", async (req, res, next) => {
    try {
      const cardId = String(req.query.card_id || "");
      const recipeId = String(req.query.recipe_id || "");
      if (!cardId || !recipeId) throw new HttpError(400, "card_id and recipe_id are required");
      const image = isDemoMode() ? demoRecipeImage(recipeId) : await fetchRecipeImage(cardId, recipeId, String(req.query.size || "min"));
      res.set({ "Content-Type": image.contentType, "Cache-Control": "private, max-age=86400" }).send(image.body);
    } catch (err) {
      next(err);
    }
  });
}
function setup(ctx2) {
  bind(ctx2);
  ctx2.homeassistant.registerEntityIds(getPrinterEntityIds);
  ctx2.homeassistant.registerEntityIds(getLitterEntityIds);
  ctx2.homeassistant.registerEntityIds(getBackupEntityIds);
  return {
    services: {
      printer: handlePrinterRequest,
      storage: handleStorageRequest,
      promstats: handleServerStatsRequest,
      litterbox: handleLitterRequest,
      backups: handleBackupsRequest,
      mealie: handleMealieRequest
    },
    demo: {
      printer: demoPrinterRequest,
      storage: demoStorageRequest,
      promstats: demoServerStatsRequest,
      litterbox: demoLitterRequest,
      backups: demoBackupsRequest,
      mealie: demoMealie
    },
    routes: mealieRoutes
  };
}
export {
  handleLitterRequest,
  mealieRoutes,
  setup
};
