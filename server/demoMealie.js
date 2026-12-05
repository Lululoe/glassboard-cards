import { findCard, HttpError } from './glassboard.js';
import { MAX_DAYS } from './mealie.js';

/**
 * Demo mode's Mealie: a small cookbook, a meal plan that starts today, and a drawn picture for
 * every recipe, so the Mealie card can be shown without a Mealie server.
 */

const DAY = 24 * 60 * 60 * 1000;

/**
 * The demo cookbook: name, slug, categories, time, rating, and a dish emoji and two colors for its picture.
 * @type {Array<{id: string, name: string, slug: string, categories: string[], totalTime: string, rating: number, emoji: string, from: string, to: string}>}
 */
const RECIPES = /** @type {Array<[string, string, string[], string, number, string, string, string]>} */ ([
    ['Shakshuka', 'shakshuka', ['breakfast', 'vegetarian'], 'PT30M', 5, '🍳', '#f2994a', '#b23a1e'],
    ['Overnight Oats', 'overnight-oats', ['breakfast', 'vegetarian'], 'PT10M', 4, '🥣', '#f6e7c1', '#c99a5b'],
    ['Buttermilk Pancakes', 'buttermilk-pancakes', ['breakfast', 'baking'], 'PT25M', 5, '🥞', '#f7c873', '#b86b25'],
    ['Thai Green Curry', 'thai-green-curry', ['dinner', 'asian'], 'PT40M', 5, '🍛', '#8bc34a', '#2e6b30'],
    ['Spaghetti Carbonara', 'spaghetti-carbonara', ['dinner', 'pasta'], 'PT25M', 5, '🍝', '#f9d976', '#c4741b'],
    ['Lemon Herb Salmon', 'lemon-herb-salmon', ['dinner', 'fish'], 'PT30M', 4, '🐟', '#ffb199', '#d15a40'],
    ['Mushroom Risotto', 'mushroom-risotto', ['dinner', 'vegetarian'], 'PT45M', 4, '🍄', '#d7c4a3', '#7b5e3b'],
    ['Chicken Tikka Masala', 'chicken-tikka-masala', ['dinner', 'asian'], 'PT1H', 5, '🍗', '#ff9a5a', '#a8361a'],
    ['Margherita Pizza', 'margherita-pizza', ['dinner', 'baking', 'vegetarian'], 'PT1H30M', 5, '🍕', '#ff6b6b', '#a52a2a'],
    ['Beef Tacos', 'beef-tacos', ['dinner'], 'PT30M', 4, '🌮', '#ffd166', '#c0632b'],
    ['Ramen Bowl', 'ramen-bowl', ['dinner', 'asian'], 'PT50M', 4, '🍜', '#ffcf9f', '#8a4b2a'],
    ['Greek Salad', 'greek-salad', ['lunch', 'vegetarian'], 'PT15M', 4, '🥗', '#a8e063', '#3f7d20'],
    ['Tomato Soup', 'tomato-soup', ['lunch', 'vegetarian'], 'PT35M', 3, '🍅', '#ff7e5f', '#b0302a'],
    ['Club Sandwich', 'club-sandwich', ['lunch'], 'PT15M', 3, '🥪', '#f3d9a4', '#a87a3d'],
    ['Banana Bread', 'banana-bread', ['baking', 'dessert'], 'PT1H10M', 5, '🍌', '#ffe58f', '#b8862b'],
    ['Chocolate Lava Cake', 'chocolate-lava-cake', ['dessert', 'baking'], 'PT25M', 5, '🍫', '#a8735a', '#3e1f14'],
    ['Apple Crumble', 'apple-crumble', ['dessert', 'baking'], 'PT50M', 4, '🍎', '#f7b267', '#9c3d1f'],
    ['Sushi Rolls', 'sushi-rolls', ['dinner', 'asian', 'fish'], 'PT1H', 4, '🍣', '#ffb4a2', '#3d405b'],
]).map(([name, slug, categories, totalTime, rating, emoji, from, to], i) => ({
    id: `0d3a${String(i).padStart(4, '0')}-5e1c-4b7a-9f20-6c1e0b${String(1000 + i).padStart(6, '0')}`,
    name, slug, categories, totalTime, rating, emoji, from, to,
}));

/** Category names by slug, in the order the card lists them. */
const CATEGORIES = {
    dinner: 'Dinner', breakfast: 'Breakfast', lunch: 'Lunch', vegetarian: 'Vegetarian', asian: 'Asian',
    pasta: 'Pasta', fish: 'Fish', baking: 'Baking', dessert: 'Dessert',
};

/**
 * The plan, as days from today, the meal, and the recipe's slug or a title and note.
 * @type {Array<[number, string, string|null, string?, string?]>}
 */
const PLAN = [
    [0, 'breakfast', 'overnight-oats'], [0, 'dinner', 'thai-green-curry'],
    [1, 'dinner', 'spaghetti-carbonara'],
    [2, 'lunch', 'greek-salad'], [2, 'dinner', 'lemon-herb-salmon'],
    [3, 'dinner', null, 'Leftovers', 'Use up the curry'],
    [4, 'dinner', 'margherita-pizza'],
    [5, 'breakfast', 'buttermilk-pancakes'], [5, 'dinner', 'ramen-bowl'],
    [6, 'dinner', 'chicken-tikka-masala'],
    [8, 'dinner', 'mushroom-risotto'],
    [9, 'dinner', 'beef-tacos'],
];

const bySlug = new Map(RECIPES.map(r => [r.slug, r]));
const byId = new Map(RECIPES.map(r => [r.id, r]));

/**
 * Formats a date as YYYY-MM-DD in local time.
 * @param {Date} d - The date.
 * @returns {string} The day.
 */
const isoDay = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

/**
 * A demo recipe as the Mealie service returns it.
 * @param {Object} r - The demo recipe.
 * @returns {Object} The recipe.
 */
const recipeOut = (r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    url: null,
    image: 'demo',
    totalTime: r.totalTime,
    rating: r.rating,
    categories: r.categories.map(c => CATEGORIES[c]),
});

/**
 * Demo version of the `mealie` service.
 * @param {Object} params
 * @param {*} params.cardId - The card.
 * @param {string} [params.view] - `plan` or `recipes`.
 * @param {string} [params.category] - Slug of the category to show.
 * @returns {Object} The same shape as the real service.
 */
export function demoMealie({ cardId, view, category }) {
    const card = cardId !== undefined ? findCard(cardId) : undefined;
    if (!card || card.type !== 'mealie') throw new HttpError(404, `Mealie card not found: ${cardId}`);
    // Demo mode has no Mealie to open, so the header links only where the card's `link` says
    const link = null;
    const stats = { recipes: 214, categories: Object.keys(CATEGORIES).length, tags: 37, tools: 12, users: 3 };

    if (view === 'recipes') {
        const wanted = [card.categories || []].flat().map(c => String(c).toLowerCase());
        const slugs = wanted.length > 0 ? wanted.filter(s => CATEGORIES[s]) : Object.keys(CATEGORIES);
        const categories = slugs.map(slug => ({ id: `cat-${slug}`, slug, name: CATEGORIES[slug] }));
        const selected = categories.find(c => c.slug === category) || categories[0];
        const recipes = selected ? RECIPES.filter(r => r.categories.includes(selected.slug)) : [];
        return { stats, link, view: 'recipes', categories, category: selected?.slug ?? null, total: recipes.length * 7, recipes: recipes.map(recipeOut) };
    }

    const days = Math.min(MAX_DAYS, Math.max(1, Math.round(Number(card.days) || 7)));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const meals = [card.meals || []].flat().map(m => String(m).toLowerCase());
    const entries = PLAN
        .filter(([offset, meal]) => offset < days && (meals.length === 0 || meals.includes(meal)))
        .map(([offset, meal, slug, title, note], i) => {
            const recipe = slug ? recipeOut(bySlug.get(slug)) : null;
            return {
                id: `plan-${i}`,
                date: isoDay(new Date(today.getTime() + offset * DAY)),
                meal,
                title: recipe?.name || title,
                note: note || null,
                recipe,
            };
        });
    return {
        stats,
        link,
        view: 'plan',
        plan: { start: isoDay(today), end: isoDay(new Date(today.getTime() + (days - 1) * DAY)), entries },
    };
}

/**
 * A drawn picture of a demo recipe: its colors and dish.
 * @param {string} recipeId - The recipe's id.
 * @returns {{contentType: string, body: string}} An SVG picture.
 */
export function demoRecipeImage(recipeId) {
    const r = byId.get(String(recipeId));
    if (!r) throw new HttpError(404, 'No such demo recipe');
    const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
<defs><radialGradient id="g" cx="35%" cy="30%" r="90%"><stop offset="0" stop-color="${r.from}"/><stop offset="1" stop-color="${r.to}"/></radialGradient></defs>
<rect width="400" height="300" fill="url(#g)"/>
<circle cx="200" cy="150" r="96" fill="#fff" fill-opacity=".18"/>
<text x="200" y="152" font-size="120" text-anchor="middle" dominant-baseline="central">${r.emoji}</text>
</svg>`;
    return { contentType: 'image/svg+xml', body };
}
