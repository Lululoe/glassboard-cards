/**
 * The states a backup can be in, from best to worst, with the tone of their pill. `warn` is a
 * datastore filling up; the header shows the worst state of all rows.
 */
export const BACKUP_STATES = {
    ok: { rank: 0, label: 'OK', tone: 'green' },
    unknown: { rank: 1, label: 'Unknown', tone: 'gray' },
    stale: { rank: 2, label: 'Stale', tone: 'orange' },
    warn: { rank: 2, label: 'Filling up', tone: 'orange' },
    failed: { rank: 3, label: 'Failed', tone: 'red' },
};

const HOUR = 3600;
const DAY = 24 * HOUR;

/**
 * How long ago something happened, short: `12 min ago`, `6 h ago`, `3 d ago`.
 * @param {number} seconds - Seconds since then.
 * @returns {string} The age.
 */
export function formatAge(seconds) {
    if (seconds < 60) return 'just now';
    if (seconds < HOUR) return `${Math.round(seconds / 60)} min ago`;
    if (seconds < 2 * DAY) return `${Math.round(seconds / HOUR)} h ago`;
    return `${Math.round(seconds / DAY)} d ago`;
}

/**
 * How long until something happens, short: `in 40 min`, `in 9 h`, `in 2 d`.
 * @param {number} seconds - Seconds until then.
 * @returns {string} The time left.
 */
export function formatIn(seconds) {
    if (seconds < HOUR) return `in ${Math.max(1, Math.round(seconds / 60))} min`;
    if (seconds < 2 * DAY) return `in ${Math.round(seconds / HOUR)} h`;
    return `in ${Math.round(seconds / DAY)} d`;
}

/**
 * A size in bytes, in the largest decimal unit that keeps it at 1 or more.
 * @param {number} bytes - The size.
 * @returns {string} Such as `420 GB` or `1.2 TB`.
 */
export function formatBytes(bytes) {
    const units = ['B', 'kB', 'MB', 'GB', 'TB', 'PB'];
    let value = Math.max(0, bytes);
    let unit = 0;
    while (value >= 1000 && unit < units.length - 1) {
        value /= 1000;
        unit += 1;
    }
    return `${value >= 10 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

/**
 * @typedef {Object} BackupRow
 * @property {string} name
 * @property {'age'|'usage'} kind - A backup's age, or how full a datastore is.
 * @property {string|null} icon
 * @property {string|null} type - What kind of backup it is, such as Container or Export.
 * @property {'backups'|'maintenance'} section - A backup, or the storage and upkeep around them.
 * @property {'ok'|'unknown'|'stale'|'warn'|'failed'} state
 * @property {string} value - The age of the last good backup, or how full a datastore is.
 * @property {string} detail - Snapshots, size, next run, free space, or why the state is what it is.
 * @property {number|null} last - Unix seconds of the last good backup, for the tooltip.
 */

/**
 * Works out a row's state and what it shows. A backup without data is unknown, never failed:
 * it may not have run yet. A failed last run counts as failed whatever its age.
 * @param {Object} row - A row from the `backups` service.
 * @param {number} now - The current time in Unix seconds.
 * @returns {BackupRow} The row as the card shows it.
 */
export function backupRow(row, now) {
    const type = row.type || null;
    const base = { name: row.name, kind: row.kind === 'usage' ? 'usage' : 'age', icon: row.icon || null, type, section: row.section === 'maintenance' ? 'maintenance' : 'backups', last: null };
    const withType = (...parts) => [type, ...parts].filter(Boolean).join(' · ');
    if (row.error) return { ...base, state: 'unknown', value: '–', detail: withType(row.error) };

    if (row.kind === 'usage') {
        if (!(row.total > 0) || row.used == null) return { ...base, state: 'unknown', value: '–', detail: withType('No data yet') };
        const percent = (row.used / row.total) * 100;
        const state = percent > row.failAbove ? 'failed' : percent > row.warnAbove ? 'warn' : 'ok';
        return { ...base, state, percent, usage: `${formatBytes(row.used)} of ${formatBytes(row.total)} used`, value: `${Math.round(percent)} %`, detail: withType(`${formatBytes(row.total - row.used)} free of ${formatBytes(row.total)}`) };
    }

    const parts = [];
    if (row.count != null) parts.push(row.count === 1 ? '1 snapshot' : `${Math.round(row.count)} snapshots`);
    if (row.size != null) parts.push(formatBytes(row.size));
    if (row.next != null && row.next > now) parts.push(`next ${formatIn(row.next - now)}`);

    if (row.last == null) {
        return { ...base, state: row.failed ? 'failed' : 'unknown', value: '–', detail: withType(row.failed ? 'Last run failed' : 'No backup yet') };
    }
    const age = Math.max(0, now - row.last);
    const state = row.failed ? 'failed' : age > row.staleAfter * HOUR ? 'stale' : 'ok';
    const detail = row.failed ? ['Last run failed', ...parts] : parts;
    return { ...base, last: row.last, state, value: formatAge(age), detail: withType(...detail) };
}

/**
 * The card's rows, split into its backups and the maintenance rows around them (datastore,
 * garbage collection), and its overall state, the worst of all rows. With `problemsFirst`, rows
 * that aren't ok move to the top of their section, worst first; otherwise, and among rows in
 * the same state, they keep the card's order. The first datastore row also goes to the header.
 * @param {{rows: Array<Object>}|undefined} data - What the `backups` service answered.
 * @param {number} now - The current time in Unix seconds.
 * @param {boolean} [problemsFirst=false] - Whether rows that need a look come first.
 * @returns {{rows: BackupRow[], backups: BackupRow[], maintenance: BackupRow[],
 *   datastore: BackupRow|null, healthy: number, worst: string, counts: Object<string, number>}}
 *   All rows, each section, the datastore, how many backups are ok, the worst state
 *   (`unknown` without rows) and how many rows are in each state.
 */
export function backupsModel(data, now, problemsFirst = false) {
    const rows = (Array.isArray(data?.rows) ? data.rows : []).map(row => backupRow(row, now));
    const order = (list) => (problemsFirst ? [...list].sort((a, b) => BACKUP_STATES[b.state].rank - BACKUP_STATES[a.state].rank) : list);
    const backups = order(rows.filter(row => row.section === 'backups'));
    const maintenance = order(rows.filter(row => row.section === 'maintenance'));
    const datastore = rows.find(row => row.kind === 'usage') || null;
    const counts = Object.fromEntries(Object.keys(BACKUP_STATES).map(state => [state, 0]));
    rows.forEach(row => { counts[row.state] += 1; });
    const worst = rows.length
        ? rows.reduce((w, row) => (BACKUP_STATES[row.state].rank > BACKUP_STATES[w].rank ? row.state : w), 'ok')
        : 'unknown';
    const healthy = backups.filter(row => row.state === 'ok').length;
    return { rows: [...backups, ...maintenance], backups, maintenance, datastore, healthy, worst, counts };
}

/**
 * The header's summary: how many backups are healthy, such as `11/12 backups healthy`.
 * @param {ReturnType<typeof backupsModel>} model - From backupsModel.
 * @returns {string} The summary.
 */
export function summary(model) {
    const total = model.backups.length;
    if (!total) return 'No backups';
    return `${model.healthy}/${total} ${total === 1 ? 'backup' : 'backups'} healthy`;
}
