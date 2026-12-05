import { findCard, getServiceConfig, HttpError, logger, upstreamError } from './glassboard.js';

const DAY = 24 * 60 * 60 * 1000;
/** Mealie ids are UUIDs, with or without dashes. */
const RECIPE_ID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
/** Image sizes Mealie keeps of every recipe picture. */
const IMAGE_SIZES = { tiny: 'tiny-original.webp', min: 'min-original.webp', original: 'original.webp' };
/** How each `order` option of the card sorts recipes in Mealie's API. */
const ORDERS = {
    random: { orderBy: 'random' },
    name: { orderBy: 'name', orderDirection: 'asc' },
    rating: { orderBy: 'rating', orderDirection: 'desc' },
    recent: { orderBy: 'created_at', orderDirection: 'desc' },
    made: { orderBy: 'last_made', orderDirection: 'desc' },
};
/** Most days of meal plan one card may ask for. */
export const MAX_DAYS = 31;
/** Most recipes shown of one category. */
const MAX_RECIPES = 30;
/** How long stats and the group's slug are kept before Mealie is asked again. */
const CACHE_MS = 5 * 60 * 1000;

const cache = new Map();

/**
 * Clears what was kept of Mealie's answers. Intended for tests.
 */
export function resetMealieCache() {
    cache.clear();
}

/**
 * The Mealie instance a card reads: its own `url`, else `services.mealie` or the environment.
 * The API key is never taken from the card, so it stays out of the layout.
 * @param {Object} card - The card's config.
 * @returns {{url: string, apiKey: string, publicUrl: string}} Where Mealie is, and the address
 *   links open (`publicUrl`, when the browser reaches Mealie under another name).
 */
export function getMealieConfig(card) {
    const { url, apiKey, publicUrl } = getServiceConfig('mealie', {
        url: { env: ['MEALIE_URL'] },
        apiKey: { env: ['MEALIE_API_KEY', 'MEALIE_TOKEN'], aliases: ['api_key', 'token'] },
        publicUrl: { env: ['MEALIE_PUBLIC_URL'], aliases: ['public_url'] },
    });
    const base = String(card?.url || url || '').replace(/\/+$/, '');
    if (!base || !apiKey) throw new HttpError(503, 'Mealie is not configured: set services.mealie.url and apiKey');
    return { url: base, apiKey, publicUrl: String(card?.publicUrl || publicUrl || base).replace(/\/+$/, '') };
}

/**
 * Reads a card of type `mealie`.
 * @param {*} cardId - The card's id.
 * @returns {Object} The card's config.
 */
function mealieCard(cardId) {
    const card = cardId !== undefined ? findCard(cardId) : undefined;
    if (!card || card.type !== 'mealie') throw new HttpError(404, `Mealie card not found: ${cardId}`);
    return card;
}

/**
 * Calls Mealie's API.
 * @param {{url: string, apiKey: string}} mealie - The instance.
 * @param {string} path - Path under the instance, starting with `/api/`.
 * @param {Object<string, *>} [query] - Query parameters; lists are repeated.
 * @returns {Promise<*>} The JSON answer, or `null` when Mealie has no such endpoint (404).
 */
async function mealieGet({ url, apiKey }, path, query = {}) {
    const target = new URL(`${url}${path}`);
    for (const [key, value] of Object.entries(query)) {
        for (const v of [value].flat()) if (v !== undefined && v !== null) target.searchParams.append(key, String(v));
    }
    const res = await fetch(target, { headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' } });
    if (res.status === 404) return null;
    if (!res.ok) throw await upstreamError('Mealie', res);
    return res.json();
}

/**
 * Calls the first of several paths Mealie answers: version 2 moved meal plans and statistics
 * from groups to households, and older servers only know the group paths.
 * @param {{url: string, apiKey: string}} mealie - The instance.
 * @param {string[]} paths - Paths to try, newest first.
 * @param {Object<string, *>} [query] - Query parameters.
 * @returns {Promise<*>} The first answer that is not a 404, or `null`.
 */
async function firstOf(mealie, paths, query) {
    for (const path of paths) {
        const data = await mealieGet(mealie, path, query);
        if (data !== null) return data;
    }
    return null;
}

/**
 * Keeps an answer for a while, per Mealie instance.
 * @template T
 * @param {string} key - What is kept.
 * @param {() => Promise<T>} load - Asks Mealie.
 * @returns {Promise<T>} The kept or new answer.
 */
async function cached(key, load) {
    const hit = cache.get(key);
    if (hit && hit.until > Date.now()) return hit.value;
    const value = await load();
    cache.set(key, { value, until: Date.now() + CACHE_MS });
    return value;
}

/**
 * The slug of the user's group, which links to recipes contain since Mealie 2
 * (`/g/<group>/r/<recipe>`). A card's `group` setting wins; `home` is Mealie's default group.
 * @param {{url: string, apiKey: string}} mealie - The instance.
 * @param {Object} card - The card's config.
 * @returns {Promise<string>} The group's slug.
 */
async function groupSlug(mealie, card) {
    if (card.group) return String(card.group);
    try {
        return await cached(`${mealie.url}|group`, async () => {
            const self = await mealieGet(mealie, '/api/users/self');
            return self?.groupSlug || 'home';
        });
    } catch (err) {
        logger.warn(`[mealie] Could not read the group: ${err.message}`);
        return 'home';
    }
}

/**
 * Counts of what is in Mealie, for the card's header.
 * @param {{url: string, apiKey: string}} mealie - The instance.
 * @returns {Promise<{recipes: number|null, categories: number|null, tags: number|null, tools: number|null, users: number|null}>}
 *   The counts; one Mealie cannot tell is `null`.
 */
export async function mealieStats(mealie) {
    return cached(`${mealie.url}|stats`, async () => {
        const s = await firstOf(mealie, ['/api/households/statistics', '/api/groups/statistics']);
        const pick = (key) => (Number.isFinite(s?.[key]) ? s[key] : null);
        return {
            recipes: pick('totalRecipes'),
            categories: pick('totalCategories'),
            tags: pick('totalTags'),
            tools: pick('totalTools'),
            users: pick('totalUsers'),
        };
    });
}

/**
 * Formats a date as YYYY-MM-DD in the server's local time.
 * @param {Date} d - The date.
 * @returns {string} The day.
 */
const isoDay = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/**
 * A recipe as the card shows it.
 * @param {Object} recipe - Mealie's recipe summary.
 * @param {string} publicUrl - Address links open.
 * @param {string} group - The group's slug.
 * @returns {Object} The recipe: id, name, link, whether it has a picture and a version of it,
 *   total time, rating and categories.
 */
export function normalizeRecipe(recipe, publicUrl, group) {
    return {
        id: recipe.id,
        slug: recipe.slug,
        name: recipe.name || 'Untitled recipe',
        url: recipe.slug ? `${publicUrl}/g/${encodeURIComponent(group)}/r/${encodeURIComponent(recipe.slug)}` : null,
        image: recipe.image ? String(recipe.image) : null,
        totalTime: recipe.totalTime || null,
        rating: Number.isFinite(recipe.rating) ? recipe.rating : null,
        categories: (recipe.recipeCategory || []).map(c => c.name).filter(Boolean),
    };
}

/**
 * A meal plan entry as the card shows it. Entries can be a recipe or only a title and a note.
 * @param {Object} entry - Mealie's plan entry.
 * @param {string} publicUrl - Address links open.
 * @param {string} group - The group's slug.
 * @returns {Object} The entry: id, day, meal (breakfast, lunch, dinner, side …), title, note and recipe.
 */
export function normalizePlanEntry(entry, publicUrl, group) {
    const recipe = entry.recipe ? normalizeRecipe(entry.recipe, publicUrl, group) : null;
    return {
        id: entry.id,
        date: String(entry.date || '').slice(0, 10),
        meal: entry.entryType || 'dinner',
        title: recipe?.name || entry.title || 'Note',
        note: entry.text || null,
        recipe,
    };
}

/** Order of meals on one day. */
const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'side', 'snack', 'drink', 'dessert'];

/**
 * Sorts plan entries by day, then by when in the day the meal is eaten.
 * @param {Object} a - An entry.
 * @param {Object} b - Another entry.
 * @returns {number} Their order.
 */
const byDayAndMeal = (a, b) => a.date.localeCompare(b.date)
    || (MEAL_ORDER.indexOf(a.meal) + 1 || 99) - (MEAL_ORDER.indexOf(b.meal) + 1 || 99);

/**
 * Reads the meal plan from today for `days` days.
 * @param {{url: string, apiKey: string, publicUrl: string}} mealie - The instance.
 * @param {Object} card - The card's config.
 * @param {string} group - The group's slug.
 * @returns {Promise<{start: string, end: string, entries: Array<Object>}>} The plan.
 */
async function mealPlan(mealie, card, group) {
    const days = Math.min(MAX_DAYS, Math.max(1, Math.round(Number(card.days) || 7)));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = isoDay(today);
    const end = isoDay(new Date(today.getTime() + (days - 1) * DAY));
    const data = await firstOf(mealie, ['/api/households/mealplans', '/api/groups/mealplans'], {
        start_date: start, end_date: end, perPage: -1, orderBy: 'date', orderDirection: 'asc',
    });
    const meals = [card.meals || []].flat().map(m => String(m).toLowerCase());
    const entries = (data?.items || [])
        .map(e => normalizePlanEntry(e, mealie.publicUrl, group))
        .filter(e => meals.length === 0 || meals.includes(e.meal))
        .sort(byDayAndMeal);
    return { start, end, entries };
}

/**
 * The categories the card offers: those named in its `categories` setting, in that order (by
 * slug or name), or all of Mealie's.
 * @param {{url: string, apiKey: string}} mealie - The instance.
 * @param {Object} card - The card's config.
 * @returns {Promise<Array<{id: string, name: string, slug: string}>>} The categories.
 */
async function categoriesOf(mealie, card) {
    const all = await cached(`${mealie.url}|categories`, async () => {
        const data = await mealieGet(mealie, '/api/organizers/categories', { perPage: -1, orderBy: 'name', orderDirection: 'asc' });
        return (data?.items || []).map(c => ({ id: c.id, name: c.name, slug: c.slug }));
    });
    const wanted = [card.categories || []].flat().map(c => String(c).toLowerCase()).filter(Boolean);
    if (wanted.length === 0) return all;
    return wanted
        .map(w => all.find(c => c.slug?.toLowerCase() === w || c.name?.toLowerCase() === w))
        .filter(Boolean);
}

/**
 * Reads recipes of one category.
 * @param {{url: string, apiKey: string, publicUrl: string}} mealie - The instance.
 * @param {Object} card - The card's config.
 * @param {{id: string}} category - The category.
 * @param {string} group - The group's slug.
 * @returns {Promise<{total: number, recipes: Array<Object>}>} How many recipes the category has,
 *   and up to `limit` of them.
 */
async function recipesOf(mealie, card, category, group) {
    const order = ORDERS[card.order] || ORDERS.random;
    const limit = Math.min(MAX_RECIPES, Math.max(1, Math.round(Number(card.limit) || 12)));
    const data = await mealieGet(mealie, '/api/recipes', {
        categories: category.id,
        page: 1,
        perPage: limit,
        // The same random order all day, so the card doesn't reshuffle on every poll
        paginationSeed: order.orderBy === 'random' ? isoDay(new Date()) : undefined,
        ...order,
    });
    return {
        total: Number.isFinite(data?.total) ? data.total : (data?.items || []).length,
        recipes: (data?.items || []).map(r => normalizeRecipe(r, mealie.publicUrl, group)),
    };
}

/**
 * The Mealie service: the card's header stats, and either the meal plan (`view: 'plan'`) or the
 * recipes of a category (`view: 'recipes'`, with `category` as its slug; the card's first
 * category when not given).
 * @param {Object} params
 * @param {*} params.cardId - The card.
 * @param {string} [params.view] - `plan` or `recipes`.
 * @param {string} [params.category] - Slug of the category to show.
 * @returns {Promise<Object>} `{ stats, link, view, plan? , categories?, category?, recipes?, total? }`;
 *   `link` is the address the card's header opens: the group's recipes in Mealie.
 */
export async function handleMealieRequest({ cardId, view, category }) {
    const card = mealieCard(cardId);
    const mealie = getMealieConfig(card);
    const group = await groupSlug(mealie, card);
    const stats = await mealieStats(mealie);
    const link = `${mealie.publicUrl}/g/${encodeURIComponent(group)}`;

    if (view === 'recipes') {
        const categories = await categoriesOf(mealie, card);
        const selected = categories.find(c => c.slug === category) || categories[0];
        const { total, recipes } = selected ? await recipesOf(mealie, card, selected, group) : { total: 0, recipes: [] };
        return { stats, link, view: 'recipes', categories, category: selected?.slug ?? null, total, recipes };
    }
    return { stats, link, view: 'plan', plan: await mealPlan(mealie, card, group) };
}

/**
 * Fetches a recipe's picture from Mealie, so the browser needn't reach Mealie itself.
 * @param {*} cardId - The card that shows the recipe.
 * @param {string} recipeId - The recipe's id.
 * @param {string} [size] - `tiny`, `min` (the default) or `original`.
 * @returns {Promise<{contentType: string, body: Buffer}>} The picture.
 */
export async function fetchRecipeImage(cardId, recipeId, size = 'min') {
    if (!RECIPE_ID.test(String(recipeId))) throw new HttpError(400, 'Invalid recipe id');
    const mealie = getMealieConfig(mealieCard(cardId));
    const file = IMAGE_SIZES[size] || IMAGE_SIZES.min;
    const res = await fetch(`${mealie.url}/api/media/recipes/${recipeId}/images/${file}`);
    if (!res.ok) throw new HttpError(res.status === 404 ? 404 : 502, `Mealie returned ${res.status} for the picture`);
    return { contentType: res.headers.get('content-type') || 'image/webp', body: Buffer.from(await res.arrayBuffer()) };
}
