import { BACKGROUND_SLOW, callService, usePolling } from '@glassboard/sdk';

/** Prometheus scrapes every 15 seconds or more, so polling faster shows nothing new. */
const POLL_INTERVAL = 15 * 1000;

/**
 * Loads a server stats card's host from Prometheus, through the server.
 * @param {*} cardId - The card's id.
 * @param {string|undefined} instance - The card's `instance`; nothing loads without one.
 * @returns {{stats: Object|undefined, loading: boolean, error: string|null}} The stats (kept after a
 *   failed poll), whether the first load is pending and the last error.
 */
export function useServerStats(cardId, instance) {
    const enabled = Boolean(instance) && cardId !== undefined;
    const { data, loading, error } = usePolling(
        () => callService('promstats', { card_id: cardId }),
        { interval: POLL_INTERVAL, backgroundInterval: BACKGROUND_SLOW, enabled, key: `${cardId}|${instance}` },
    );
    return { stats: data, loading: enabled && loading && !data, error: enabled ? error : null };
}
