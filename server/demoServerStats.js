import { HttpError, findCard } from './glassboard.js';
import { SERVER_STATS_TYPE } from './serverstats.js';

const MB = 1024 * 1024;

/** A value that drifts smoothly between `low` and `high`, so the demo looks alive. */
const drift = (low, high, period, phase = 0) => low + ((Math.sin(Date.now() / 1000 / period + phase) + 1) / 2) * (high - low);
const round = (value, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits;

/**
 * Simulates a server stats card's host.
 * @param {Object} params - Request parameters; `card_id` is the card.
 * @returns {Object} Stats shaped like the real service's.
 */
export function demoServerStatsRequest(params) {
    const card = findCard(params.card_id);
    if (card?.type !== SERVER_STATS_TYPE) throw new HttpError(403, `Not a server stats card: ${params.card_id}`);
    const now = Date.now() / 1000;
    const temp = Array.from({ length: 11 }, (_, i) => Math.round(52 + 6 * Math.sin((now - (10 - i) * 60) / 300)));
    return {
        info: { hostname: card.name || card.instance || 'homelab' },
        uptime: 34 * 86400 + 5 * 3600,
        cpu: round(drift(12, 46, 90)),
        ram: { used: round(drift(21, 29, 300, 1)), total: 62.6 },
        storage: { used: 1204, free: 659, total: 1863 },
        network: { in: Math.round(drift(2, 38, 45, 2) * MB), out: Math.round(drift(0.5, 6, 60, 3) * MB) },
        temp,
    };
}
