import { HttpError, findCard } from './glassboard.js';
import { backupRows } from './backups.js';

const HOUR = 3600;
const TB = 1e12;

/**
 * Simulates a backups card's sources: most rows backed up a few hours ago with a handful of
 * snapshots, one stale, one that has never run, and a datastore a little over half full.
 * @param {Object} params - Request parameters; `card_id` is the card.
 * @returns {{rows: Array<Object>}} The made-up rows.
 */
export function demoBackupsRequest(params) {
    const card = findCard(params.card_id);
    if (card?.type !== 'backups') throw new HttpError(403, `Not a backups card: ${params.card_id}`);
    const now = Date.now() / 1000;
    return {
        rows: backupRows(card).map((row, i) => {
            const base = { index: row.index, name: row.name, icon: row.icon, kind: row.kind, type: row.type, section: row.section };
            if (row.kind === 'usage') return { ...base, used: 0.58 * TB, total: TB, warnAbove: row.warnAbove, failAbove: row.failAbove };
            const age = i === 3 ? row.staleAfter * 1.5 * HOUR : i === 5 ? null : (4 + i * 1.7) * HOUR;
            return {
                ...base,
                last: age == null ? null : now - age,
                failed: age == null ? null : false,
                count: row.count ? 14 - (i % 4) : null,
                size: row.size ? (12 + i * 7) * 1e9 : null,
                next: row.next ? now + 9 * HOUR : null,
                staleAfter: row.staleAfter,
            };
        }),
    };
}
