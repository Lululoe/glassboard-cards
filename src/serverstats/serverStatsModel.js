/**
 * What the server stats card shows, as plain functions of the data it loads, so they can be
 * tested without rendering it.
 */
import { usageLevel } from '@glassboard/sdk';

/** The rows a card can show, in order. */
export const SENSORS = ['cpu', 'ram', 'storage', 'network', 'temp'];

/** Temperatures from which the reading warns, then signals a problem, in °C. */
export const TEMP_WARN = 70;
export const TEMP_HIGH = 85;

/**
 * The rows a card shows: `sensors`, else `data.sensors` as the built-in card had it, else all.
 * @param {Object} config - The card's settings.
 * @returns {string[]} Known row names.
 */
export function cardSensors(config) {
    const list = Array.isArray(config?.sensors) ? config.sensors : Array.isArray(config?.data?.sensors) ? config.data.sensors : SENSORS;
    return SENSORS.filter(s => list.includes(s));
}

/**
 * How long a host has been up, short: `5 min`, `7 h`, `34 days`.
 * @param {number|null|undefined} seconds - The uptime.
 * @returns {string|null} The text, or null when unknown.
 */
export function formatUptime(seconds) {
    if (!Number.isFinite(seconds)) return null;
    if (seconds < 3600) return `Up ${Math.max(1, Math.round(seconds / 60))} min`;
    if (seconds < 2 * 86400) return `Up ${Math.round(seconds / 3600)} h`;
    return `Up ${Math.floor(seconds / 86400)} days`;
}

/**
 * Bytes per second in the unit that fits: `840 B/s`, `72 KB/s`, `1.5 MB/s`, `12 MB/s`.
 * @param {number} bytes - Bytes per second.
 * @returns {string} The speed with its unit.
 */
export function formatSpeed(bytes) {
    const value = Number.isFinite(bytes) && bytes > 0 ? bytes : 0;
    const [amount, unit] = value >= 1024 ** 2 ? [value / 1024 ** 2, 'MB/s'] : value >= 1024 ? [value / 1024, 'KB/s'] : [value, 'B/s'];
    return `${amount < 10 && unit === 'MB/s' ? amount.toFixed(1) : Math.round(amount)} ${unit}`;
}

/**
 * Server stats: a host that runs hot or is running out of storage, for the sidebar.
 * @param {Object|undefined} stats - The stats, as the card loads them.
 * @param {string[]} sensors - The rows the card shows; only those are reported.
 * @returns {Array<Object>} The notices.
 */
export function serverStatsNotices(stats, sensors) {
    if (!stats) return [];
    const host = stats.info?.hostname || 'Server';
    const notices = [];
    const temp = stats.temp?.[stats.temp.length - 1];
    if (sensors.includes('temp') && Number.isFinite(temp) && temp >= TEMP_HIGH) {
        notices.push({ level: 'alert', title: `${host} is running hot (${Math.round(temp)} °C)` });
    }
    const { used, total } = stats.storage || {};
    if (sensors.includes('storage') && total > 0 && usageLevel((used / total) * 100) === 'high') {
        notices.push({ level: 'alert', title: `${host} storage is ${Math.round((used / total) * 100)} % full` });
    }
    return notices;
}
