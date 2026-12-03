import { HttpError, findCard, getAllCards, getEntityState, getServiceConfig, prepareHaRequest, upstreamError } from './glassboard.js';

const TIMEOUT = 10000;
const ENTITY = /^[a-z_]+\.[\w-]+$/;
const UNAVAILABLE = new Set(['unavailable', 'unknown', 'none', '']);
/** Hours after which a backup counts as stale when its row doesn't say. */
export const STALE_AFTER = 30;
/** Percent of a datastore in use above which it warns, and above which it counts as failed. */
export const WARN_ABOVE = 80;
export const FAIL_ABOVE = 95;
/**
 * How long a newer attempt than the last success may run, in seconds, before the backup counts
 * as failed: Home Assistant's backups take minutes, so an hour leaves room.
 */
const ATTEMPT_GRACE = 3600;

const text = (value) => (typeof value === 'string' && value.trim() ? value.trim() : null);
const entity = (value) => (typeof value === 'string' && ENTITY.test(value.trim()) ? value.trim() : null);
const positive = (value, fallback) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : fallback);

/**
 * The rows of a backups card, with what each reads and its thresholds: its backups from `items`,
 * then the storage and upkeep around them from `maintenance` (section `maintenance`).
 * A row reads the time of the last good backup from a PromQL `query` or a Home Assistant
 * timestamp `entity_id`, or a datastore's `used` and `total` bytes from PromQL. Its optional
 * `type` says what kind of backup it is, such as Container, File system or Export.
 * @param {Object} card - A `backups` card.
 * @returns {Array<Object>} The rows; ones without a name or anything to read are left out.
 */
export function backupRows(card) {
    const list = (value) => (Array.isArray(value) ? value : []);
    const items = [
        ...list(card?.items).map(item => [item, 'backups']),
        ...list(card?.maintenance).map(item => [item, 'maintenance']),
    ];
    return items.map(([item, section], index) => {
        const name = text(item?.name);
        const base = { index, name, icon: text(item?.icon), type: text(item?.type), section };
        if (text(item?.used) && text(item?.total)) {
            return {
                ...base, kind: 'usage', used: item.used.trim(), total: item.total.trim(),
                warnAbove: positive(item.warnAbove, WARN_ABOVE), failAbove: positive(item.failAbove, FAIL_ABOVE),
            };
        }
        const query = text(item?.query);
        const entityId = query ? null : entity(item?.entity_id);
        if (!query && !entityId) return null;
        return {
            ...base,
            kind: 'age',
            source: query ? 'prometheus' : 'homeassistant',
            query,
            entityId,
            failed: query ? text(item?.failed) : null,
            attempted: entityId ? entity(item?.attempted) : null,
            next: entityId ? entity(item?.next) : null,
            count: text(item?.count),
            size: text(item?.size),
            staleAfter: positive(item?.staleAfter, STALE_AFTER),
        };
    }).filter(row => row && row.name);
}

/**
 * Every Home Assistant entity the backups cards read, for the live connection.
 * @returns {Set<string>} Entity ids.
 */
export function getBackupEntityIds() {
    const ids = new Set();
    getAllCards().filter(card => card.type === 'backups').forEach(card => {
        backupRows(card).forEach(row => [row.entityId, row.attempted, row.next].forEach(id => id && ids.add(id)));
    });
    return ids;
}

/**
 * Runs an instant query against Prometheus.
 * @param {string} url - Prometheus base URL.
 * @param {string} query - The PromQL query.
 * @returns {Promise<number[]>} The values of its series; empty when there are none yet.
 */
async function promQuery(url, query) {
    const endpoint = `${url.replace(/\/+$/, '')}/api/v1/query?query=${encodeURIComponent(query)}`;
    let response;
    try {
        response = await fetch(endpoint, { signal: AbortSignal.timeout(TIMEOUT) });
    } catch (err) {
        throw new HttpError(502, `Prometheus is unreachable: ${err.message}`);
    }
    if (!response.ok) throw await upstreamError('Prometheus', response);
    const body = await response.json();
    if (body?.status !== 'success') throw new HttpError(502, `Prometheus: ${body?.error || 'query failed'}`);
    return (body.data?.result || []).map(r => Number(r.value?.[1])).filter(Number.isFinite);
}

/**
 * A Home Assistant timestamp entity as Unix seconds.
 * @param {string|null} entityId - The entity.
 * @returns {Promise<number|null>} The time, or null while the entity has none.
 */
async function entityTime(entityId) {
    if (!entityId) return null;
    const state = await getEntityState(entityId).catch(() => null);
    if (!state || UNAVAILABLE.has(String(state.state).toLowerCase())) return null;
    const ms = Date.parse(state.state);
    return Number.isFinite(ms) ? ms / 1000 : null;
}

/**
 * Reads one row of a backups card. A missing value is null, never an error: a backup that
 * hasn't run yet is unknown, not failed.
 * @param {Object} row - A row from backupRows.
 * @param {(query: string) => Promise<number[]>} prom - Runs a PromQL query.
 * @returns {Promise<Object>} The row with its values.
 */
async function readRow(row, prom) {
    const { index, name, icon, kind, type, section } = row;
    const out = { index, name, icon, kind, type, section };
    const optional = async (query, pick) => (query ? pick(await prom(query)) : null);
    const oldest = (values) => (values.length ? Math.min(...values) : null);
    const sum = (values) => (values.length ? values.reduce((a, b) => a + b, 0) : null);

    if (kind === 'usage') {
        const [used, total] = await Promise.all([optional(row.used, sum), optional(row.total, sum)]);
        return { ...out, used, total, warnAbove: row.warnAbove, failAbove: row.failAbove };
    }
    const extras = () => Promise.all([optional(row.count, sum), optional(row.size, sum)]);
    if (row.source === 'prometheus') {
        const [last, failed, [count, size]] = await Promise.all([
            optional(row.query, oldest),
            optional(row.failed, values => (values.length ? values.some(v => v !== 0) : null)),
            extras(),
        ]);
        return { ...out, last, failed, count, size, next: null, staleAfter: row.staleAfter };
    }
    prepareHaRequest();
    const [last, attempted, next, [count, size]] = await Promise.all([
        entityTime(row.entityId), entityTime(row.attempted), entityTime(row.next), extras(),
    ]);
    const failed = attempted == null ? null
        : attempted > (last ?? 0) && Date.now() / 1000 - attempted > ATTEMPT_GRACE;
    return { ...out, last, failed, count, size, next, staleAfter: row.staleAfter };
}

/**
 * Handles `backups` service requests: every row of a backups card with the time of its last
 * good backup (Unix seconds), whether its last run failed, its optional snapshot count, size
 * and next run, or a datastore's used and total bytes. A row that can't be read carries its
 * `error` instead, so one unreachable source doesn't hide the others.
 * @param {Object} params - Request parameters; `card_id` is the card.
 * @returns {Promise<{rows: Array<Object>}>} The rows, in the card's order.
 */
export async function handleBackupsRequest(params) {
    const card = findCard(params.card_id);
    if (card?.type !== 'backups') throw new HttpError(403, `Not a backups card: ${params.card_id}`);
    const rows = backupRows(card);
    const { url } = getServiceConfig('prometheus', { url: { env: ['PROMETHEUS_URL'], aliases: ['host'] } });
    const base = text(url);
    // Rows often share queries (the datastore's total, a task's exit code), so each runs once
    const cache = new Map();
    const prom = (query) => {
        if (!base) return Promise.reject(new HttpError(503, 'Prometheus URL is not configured (services.prometheus.url or PROMETHEUS_URL)'));
        if (!cache.has(query)) cache.set(query, promQuery(base, query));
        return cache.get(query);
    };
    const results = await Promise.all(rows.map(row => readRow(row, prom).catch(err => ({
        index: row.index, name: row.name, icon: row.icon, kind: row.kind, type: row.type, section: row.section,
        error: err?.message || String(err),
    }))));
    return { rows: results };
}
