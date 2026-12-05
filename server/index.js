import { bind, HttpError, isDemoMode, prepareHaRequest } from './glassboard.js';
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
import { fetchRecipeImage, handleMealieRequest } from './mealie.js';
import { demoMealie, demoRecipeImage } from './demoMealie.js';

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
 * Adds `GET /api/plugins/glassboard-cards/mealie/image?card_id=&recipe_id=&size=`: a recipe's
 * picture, fetched by the server so the browser needn't reach Mealie.
 * @param {import('express').Router} router - The plugin's router.
 */
export function mealieRoutes(router) {
    router.get('/mealie/image', async (req, res, next) => {
        try {
            const cardId = String(req.query.card_id || '');
            const recipeId = String(req.query.recipe_id || '');
            if (!cardId || !recipeId) throw new HttpError(400, 'card_id and recipe_id are required');
            const image = isDemoMode()
                ? demoRecipeImage(recipeId)
                : await fetchRecipeImage(cardId, recipeId, String(req.query.size || 'min'));
            res.set({ 'Content-Type': image.contentType, 'Cache-Control': 'private, max-age=86400' }).send(image.body);
        } catch (err) {
            next(err);
        }
    });
}

/**
 * Sets up the plugin's services: `printer`, `storage`, `promstats`, `litterbox`, `backups` and `mealie`,
 * and their demo versions, and the route of recipe pictures. The entities of printer, litter box and
 * backups cards are watched over the live connection.
 * @param {Object} ctx - The plugin context Glassboard passes.
 * @returns {{services: Object, demo: Object, routes: Function}} The services and routes.
 */
export function setup(ctx) {
    bind(ctx);
    ctx.homeassistant.registerEntityIds(getPrinterEntityIds);
    ctx.homeassistant.registerEntityIds(getLitterEntityIds);
    ctx.homeassistant.registerEntityIds(getBackupEntityIds);
    return {
        services: {
            printer: handlePrinterRequest, storage: handleStorageRequest, promstats: handleServerStatsRequest,
            litterbox: handleLitterRequest, backups: handleBackupsRequest, mealie: handleMealieRequest,
        },
        demo: {
            printer: demoPrinterRequest, storage: demoStorageRequest, promstats: demoServerStatsRequest,
            litterbox: demoLitterRequest, backups: demoBackupsRequest, mealie: demoMealie,
        },
        routes: mealieRoutes,
    };
}
