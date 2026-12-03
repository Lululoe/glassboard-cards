import { callService, BACKGROUND_SLOW, usePolling } from '@glassboard/sdk';

/** Backups run hourly at most and their metrics update every few minutes, so once a minute is plenty. */
const POLL_INTERVAL = 60 * 1000;

/**
 * Loads a backups card's rows through the server.
 * @param {*} cardId - The card's id; nothing loads without one.
 * @param {string} key - Changes when the card's rows do, so a changed card loads again.
 * @param {boolean} hasItems - Whether the card has any backups to show; nothing loads without them.
 * @returns {{data: {rows: Array<Object>}|undefined, loading: boolean, error: string|null}} The rows
 *   (kept after a failed poll), whether the first load is pending and the last error.
 */
export function useBackups(cardId, key, hasItems) {
    const enabled = cardId !== undefined && hasItems;
    const { data, loading, error } = usePolling(
        () => callService('backups', { card_id: cardId }),
        { interval: POLL_INTERVAL, backgroundInterval: BACKGROUND_SLOW, enabled, key: `${cardId}|${key}` },
    );
    return { data, loading: enabled && loading && !data, error: enabled ? error : null };
}
