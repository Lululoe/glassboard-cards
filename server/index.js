import { bind, HttpError, prepareHaRequest } from './glassboard.js';
import { getPrinterEntityIds, handlePrinterRequest } from './printer.js';
import { handleStorageRequest } from './storage.js';
import { handleServerStatsRequest } from './serverstats.js';
import { getBackupEntityIds, handleBackupsRequest } from './backups.js';
import { getLitterEntityIds, litterAction, litterData, litterHistory } from './litter.js';
import { demoPrinterRequest } from './demoPrinter.js';
import { demoStorageRequest } from './demoStorage.js';
import { demoServerStatsRequest } from './demoServerStats.js';
import { demoBackupsRequest } from './demoBackups.js';
import { demoLitterAction, demoLitterbox, demoLitterHistory } from './demoLitter.js';

/**
 * Handles the litter box card's requests, through Home Assistant.
 * - `endpoint: 'litterbox'` with `card_id` returns the robot and its cats (see litterData),
 * - `litterbox_history` with `card_id` and `range` their history (see litterHistory),
 * - `litterbox_action` controls the robot (see litterAction).
 * @param {Object} params - Request parameters.
 * @returns {Promise<Object>} The response data.
 */
export async function handleLitterRequest(params) {
    prepareHaRequest();
    if (params.endpoint === 'litterbox') return litterData(params);
    if (params.endpoint === 'litterbox_history') return litterHistory(params);
    if (params.endpoint === 'litterbox_action') return litterAction(params);
    throw new HttpError(400, `Unknown litter box endpoint: ${params.endpoint}`);
}

/**
 * The litter box card's requests in demo mode.
 * @param {Object} params - Request parameters.
 * @returns {Promise<Object>|Object} The simulated response.
 */
function demoLitterRequest(params) {
    if (params.endpoint === 'litterbox') return demoLitterbox(params);
    if (params.endpoint === 'litterbox_history') return demoLitterHistory(params);
    if (params.endpoint === 'litterbox_action') return demoLitterAction(params);
    throw new HttpError(400, `Unknown litter box endpoint: ${params.endpoint}`);
}

/**
 * Sets up the plugin's services: `printer`, `storage`, `promstats`, `litterbox` and `backups`, and their
 * demo versions. The entities of printer, litter box and backups cards are watched over the live connection.
 * @param {Object} ctx - The plugin context Glassboard passes.
 * @returns {{services: Object, demo: Object}} The services.
 */
export function setup(ctx) {
    bind(ctx);
    ctx.homeassistant.registerEntityIds(getPrinterEntityIds);
    ctx.homeassistant.registerEntityIds(getLitterEntityIds);
    ctx.homeassistant.registerEntityIds(getBackupEntityIds);
    return {
        services: {
            printer: handlePrinterRequest, storage: handleStorageRequest, promstats: handleServerStatsRequest,
            litterbox: handleLitterRequest, backups: handleBackupsRequest,
        },
        demo: {
            printer: demoPrinterRequest, storage: demoStorageRequest, promstats: demoServerStatsRequest,
            litterbox: demoLitterRequest, backups: demoBackupsRequest,
        },
    };
}
