/**
 * What the plugin uses from Glassboard on the server, from the context its `setup` gets. The
 * services import these instead of Glassboard's own modules; `bind` is called once in `setup`
 * (and by tests, with a stand-in).
 */

/** @type {any} */
let ctx = null;

/**
 * Keeps the context the services use.
 * @param {Object} context - The plugin context from `setup`, or a stand-in in tests.
 */
export function bind(context) {
    ctx = context;
}

/**
 * The context; fails clearly when the plugin wasn't set up.
 * @returns {any} The context.
 */
function host() {
    if (!ctx) throw new Error('glassboard-cards: setup() has not run');
    return ctx;
}

// The dashboard config
export const findCard = (...args) => host().config.findCard(...args);
export const getAllCards = (...args) => host().config.getAllCards(...args);
export const getServiceConfig = (...args) => host().config.getServiceConfig(...args);

// Home Assistant, through the dashboard's connection
export const prepareHaRequest = (...args) => host().homeassistant.prepare(...args);
export const haRequest = (...args) => host().homeassistant.request(...args);
export const getEntityState = (...args) => host().homeassistant.getEntityState(...args);

/**
 * An error whose status and message the browser sees: Glassboard's HttpError. Use it with
 * `new`, like the class.
 * @param {number} status - HTTP status.
 * @param {string} message - The message.
 * @returns {Error} Glassboard's HttpError.
 */
export function HttpError(status, message) {
    return new (host().errors.HttpError)(status, message);
}

/**
 * Glassboard's error for a failed request to another service.
 * @param {...*} args - As for Glassboard's upstreamError.
 * @returns {Error} The error.
 */
export const upstreamError = (...args) => host().errors.upstreamError(...args);

/** The server log, with the plugin's id in front of each line. */
export const logger = {
    info: (...args) => host().logger.info(...args),
    warn: (...args) => host().logger.warn(...args),
    error: (...args) => host().logger.error(...args),
    debug: (...args) => host().logger.debug(...args),
};

/**
 * Whether the dashboard runs on simulated data.
 * @returns {boolean} True in demo mode.
 */
export const isDemoMode = () => host().isDemoMode();
