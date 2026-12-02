import { HttpError, findCard, getServiceConfig, upstreamError } from './glassboard.js';

const TIMEOUT = 10000;
const GIB = 1024 ** 3;

/** The card type, and its service. */
export const SERVER_STATS_TYPE = 'promstats';

/** Interfaces left out of the network traffic: loopback, bridges and the virtual ends of containers and guests. */
export const DEFAULT_INTERFACES_EXCLUDED = 'lo|veth.*|docker.*|br-.*|vmbr.*|virbr.*|fwbr.*|fwpr.*|fwln.*|tap.*|cni.*|flannel.*|cali.*|hassio';

/** Window of the rates, wide enough for two samples of a target scraped once a minute. */
const RATE = '2m';

/** How far back the temperature history goes, and its step, in seconds. */
const HISTORY_SPAN = 10 * 60;
const HISTORY_STEP = 60;

const text = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);

/**
 * Quotes a value for a PromQL label matcher.
 * @param {string} value - The value.
 * @returns {string} The value in double quotes, escaped.
 */
const quote = (value) => `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

/** Gibibytes rounded to one decimal, as the built-in card showed them. */
const toGb = (bytes) => Math.round(((bytes || 0) / GIB) * 10) / 10;

/**
 * The node exporter queries of a card, for one host (`instance`).
 * @param {Object} card - A server stats card.
 * @returns {Object<string, string>} PromQL by what it measures.
 */
export function serverStatsQueries(card) {
    const instance = text(card?.instance);
    if (!instance) throw new HttpError(400, 'Server stats card needs instance: the host\'s instance label in Prometheus');
    const host = `instance=${quote(instance)}`;
    const fs = `${host}, mountpoint=${quote(text(card.mount) || '/')}`;
    const own = text(card.interfaces);
    const nic = own ? `${host}, device=~${quote(own)}` : `${host}, device!~${quote(DEFAULT_INTERFACES_EXCLUDED)}`;
    return {
        cpu: `100 * (1 - avg(rate(node_cpu_seconds_total{${host}, mode="idle"}[${RATE}])))`,
        ramTotal: `node_memory_MemTotal_bytes{${host}}`,
        ramAvailable: `node_memory_MemAvailable_bytes{${host}}`,
        fsSize: `max(node_filesystem_size_bytes{${fs}})`,
        fsAvailable: `max(node_filesystem_avail_bytes{${fs}})`,
        netIn: `sum(rate(node_network_receive_bytes_total{${nic}}[${RATE}]))`,
        netOut: `sum(rate(node_network_transmit_bytes_total{${nic}}[${RATE}]))`,
        boot: `node_boot_time_seconds{${host}}`,
        hwmon: `node_hwmon_temp_celsius{${host}} * on(instance, chip, sensor) group_left(label) node_hwmon_sensor_label{${host}}`,
        zones: `node_thermal_zone_temp{${host}}`,
    };
}

/**
 * Calls the Prometheus API.
 * @param {string} base - Prometheus base URL.
 * @param {string} path - `query` or `query_range`.
 * @param {Object<string, string|number>} params - The query parameters.
 * @returns {Promise<Array<Object>>} The result's series.
 */
async function promApi(base, path, params) {
    const search = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
    let response;
    try {
        response = await fetch(`${base.replace(/\/+$/, '')}/api/v1/${path}?${search}`, { signal: AbortSignal.timeout(TIMEOUT) });
    } catch (err) {
        throw new HttpError(502, `Prometheus is unreachable: ${err.message}`);
    }
    if (!response.ok) throw await upstreamError('Prometheus', response);
    const body = await response.json();
    if (body?.status !== 'success') throw new HttpError(502, `Prometheus: ${body?.error || 'query failed'}`);
    return body.data?.result || [];
}

/** The first value of an instant query, or null. */
const first = (series) => {
    const value = Number(series?.[0]?.value?.[1]);
    return Number.isFinite(value) ? value : null;
};

/**
 * Picks the series that stands for the CPU temperature: the package sensor, else the hottest
 * core, else a CPU thermal zone, else the first sensor there is.
 * @param {Array<Object>} hwmon - Labelled hardware sensors (range series).
 * @param {Array<Object>} zones - Thermal zones (range series).
 * @returns {Object|undefined} The chosen series.
 */
export function pickTemperature(hwmon, zones) {
    const label = (s) => String(s.metric?.label || '').toLowerCase();
    const last = (s) => Number(s.values?.[s.values.length - 1]?.[1]) || 0;
    const hottest = (list) => [...list].sort((a, b) => last(b) - last(a))[0];
    const zone = (needle) => zones.find(s => String(s.metric?.type || '').toLowerCase().includes(needle));
    return hwmon.find(s => label(s).startsWith('package id'))
        || hottest(hwmon.filter(s => label(s).startsWith('core')))
        || zone('x86_pkg') || zone('cpu')
        || hottest(hwmon.filter(s => /cpu|tctl|tdie/.test(label(s))))
        || zones[0] || hwmon[0];
}

/**
 * Reads a server stats card's host from Prometheus' node exporter metrics.
 * @param {Object} card - The card.
 * @param {number} [now] - The current time in Unix seconds.
 * @returns {Promise<Object>} Name, uptime, CPU %, RAM and storage in GB, network in bytes per
 *   second and the temperature's recent readings in °C, oldest first; a metric without data is null.
 */
export async function serverStats(card, now = Math.floor(Date.now() / 1000)) {
    const { url } = getServiceConfig('prometheus', { url: { env: ['PROMETHEUS_URL'], aliases: ['host'] } });
    const base = text(card.url) || text(url);
    if (!base) throw new HttpError(503, 'Prometheus URL is not configured (services.prometheus.url or PROMETHEUS_URL)');
    const q = serverStatsQueries(card);

    const instant = (query) => promApi(base, 'query', { query, time: now });
    const range = (query) => promApi(base, 'query_range', { query, start: now - HISTORY_SPAN, end: now, step: HISTORY_STEP });
    const [cpu, ramTotal, ramAvailable, fsSize, fsAvailable, netIn, netOut, boot, hwmon, zones] = await Promise.all([
        instant(q.cpu), instant(q.ramTotal), instant(q.ramAvailable), instant(q.fsSize), instant(q.fsAvailable),
        instant(q.netIn), instant(q.netOut), instant(q.boot), range(q.hwmon), range(q.zones),
    ]);
    if (!ramTotal.length && !cpu.length) throw new HttpError(502, `Prometheus has no node exporter data for instance ${card.instance}`);

    const memTotal = first(ramTotal);
    const size = first(fsSize);
    const avail = first(fsAvailable);
    const bootTime = first(boot);
    const temperature = pickTemperature(hwmon, zones);
    const cpuValue = first(cpu);

    return {
        info: { hostname: text(card.name) || String(card.instance).replace(/:\d+$/, '') },
        uptime: bootTime != null ? Math.max(0, now - bootTime) : null,
        cpu: cpuValue != null ? Math.round(Math.min(100, Math.max(0, cpuValue)) * 10) / 10 : null,
        ram: memTotal != null ? { used: toGb(memTotal - (first(ramAvailable) ?? memTotal)), total: toGb(memTotal) } : null,
        storage: size != null ? { used: toGb(size - (avail ?? 0)), free: toGb(avail), total: toGb(size) } : null,
        network: { in: Math.round(first(netIn) ?? 0), out: Math.round(first(netOut) ?? 0) },
        temp: (temperature?.values || []).map(([, v]) => Math.round(Number(v))).filter(Number.isFinite),
    };
}

/**
 * Handles `promstats` service requests: the host of a server stats card.
 * @param {Object} params - Request parameters; `card_id` is the card.
 * @returns {Promise<Object>} See serverStats.
 */
export async function handleServerStatsRequest(params) {
    const card = findCard(params.card_id);
    if (card?.type !== SERVER_STATS_TYPE) throw new HttpError(403, `Not a server stats card: ${params.card_id}`);
    return serverStats(card);
}
