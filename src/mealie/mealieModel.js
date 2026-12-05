/**
 * Plain functions behind the Mealie card: the days of its meal plan, recipe times and picture
 * addresses, so they can be tested without rendering the card.
 */

const DAY = 24 * 60 * 60 * 1000;

/** Words for Mealie's meal types. */
export const MEAL_LABELS = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
    side: 'Side',
    snack: 'Snack',
    drink: 'Drink',
    dessert: 'Dessert',
};

/**
 * Reads a YYYY-MM-DD day as local midnight.
 * @param {string} day - The day.
 * @returns {Date} Its start.
 */
export const parseDay = (day) => {
    const [y, m, d] = String(day).split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
};

/**
 * Formats a date as YYYY-MM-DD in local time.
 * @param {Date} d - The date.
 * @returns {string} The day.
 */
const isoDay = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/**
 * Names a day the way a TV guide does: Today, Tomorrow, then the weekday.
 * @param {string} day - The day, YYYY-MM-DD.
 * @param {Date} [now] - The current time.
 * @returns {{label: string, detail: string}} A name and the date, such as `Tomorrow` and `Dec 6`.
 */
export function dayLabel(day, now = new Date()) {
    const date = parseDay(day);
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const offset = Math.round((date.getTime() - today.getTime()) / DAY);
    const detail = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (offset === 0) return { label: 'Today', detail };
    if (offset === 1) return { label: 'Tomorrow', detail };
    return { label: date.toLocaleDateString(undefined, { weekday: 'long' }), detail };
}

/**
 * Every day of the plan with its entries, days without any included, so gaps in the plan show.
 * @param {{start: string, end: string, entries: Array<Object>}|undefined} plan - The plan.
 * @returns {Array<{date: string, entries: Array<Object>}>} The days in order.
 */
export function planDays(plan) {
    if (!plan?.start || !plan?.end) return [];
    const days = [];
    const last = parseDay(plan.end).getTime();
    for (let t = parseDay(plan.start); t.getTime() <= last && days.length < 62; t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
        const date = isoDay(t);
        days.push({ date, entries: (plan.entries || []).filter(e => e.date === date) });
    }
    return days;
}

/**
 * A recipe's time in a few characters. Mealie keeps times as text people typed or as ISO 8601
 * durations (`PT1H30M`); durations are shortened, anything else is shown as it is.
 * @param {string|null|undefined} time - The recipe's total time.
 * @returns {string|null} Such as `1 h 30 min` or `45 min`.
 */
export function formatRecipeTime(time) {
    if (!time) return null;
    const m = /^P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?$/i.exec(String(time).trim());
    if (!m) return String(time);
    const [hours, minutes] = [Number(m[1] || 0), Number(m[2] || 0)];
    if (!hours && !minutes) return null;
    if (!hours) return `${minutes} min`;
    return minutes ? `${hours} h ${minutes} min` : `${hours} h`;
}

/**
 * Where a recipe's picture is loaded from: the dashboard's server, which fetches it from Mealie.
 * @param {*} cardId - The card.
 * @param {{id: string, image: string|null}} recipe - The recipe; `image` changes when the picture does.
 * @param {'tiny'|'min'|'original'} [size] - Size of the picture.
 * @returns {string|null} The address, or `null` when the recipe has no picture.
 */
export function recipeImageUrl(cardId, recipe, size = 'min') {
    if (!recipe?.id || !recipe.image) return null;
    const query = new URLSearchParams({ card_id: String(cardId), recipe_id: recipe.id, size, v: recipe.image });
    return `/api/plugins/glassboard-cards/mealie/image?${query}`;
}

/**
 * The card's header line: how many recipes and categories Mealie has, and how many meals are planned.
 * @param {Object|undefined} stats - Mealie's counts.
 * @param {Object|undefined} plan - The meal plan, when shown.
 * @returns {Array<{key: string, icon: string, value: number, label: string}>} The stats that are known.
 */
export function headerStats(stats, plan) {
    const items = [
        { key: 'recipes', icon: 'lu-BookOpen', value: stats?.recipes, label: 'recipes' },
        { key: 'categories', icon: 'lu-LayoutGrid', value: stats?.categories, label: 'categories' },
        { key: 'tags', icon: 'lu-Tag', value: stats?.tags, label: 'tags' },
        { key: 'planned', icon: 'lu-CalendarDays', value: plan ? (plan.entries || []).length : null, label: 'planned' },
    ];
    return items.filter(i => Number.isFinite(i.value));
}
