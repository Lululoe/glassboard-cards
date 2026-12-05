// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConfig } from 'glassboard-server/config.js';
import { fetchRecipeImage, getMealieConfig, handleMealieRequest, normalizePlanEntry, resetMealieCache } from './mealie.js';
import { demoMealie, demoRecipeImage } from './demoMealie.js';
import './testContext.js';

const RECIPE_ID = '9b3c1e2a-0f4d-4c5e-8a7b-1d2e3f4a5b6c';

const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body, text: async () => '' });

/**
 * Answers Mealie's endpoints by path.
 * @param {Object<string, *>} routes - Answers by path; a number is a status.
 * @returns {import('vitest').Mock} The fetch mock.
 */
const mockMealie = (routes) => vi.fn(async (url) => {
    const { pathname } = new URL(String(url));
    const answer = routes[pathname];
    if (answer === undefined || typeof answer === 'number') return json({}, answer || 404);
    return json(answer);
});

const config = (card = {}) => setConfig({
    services: { mealie: { url: 'http://mealie:9000/', apiKey: 'secret' } },
    pages: [{ cards: [{ id: 'm', type: 'mealie', ...card }] }],
});

describe('mealie service', () => {
    beforeEach(() => {
        resetMealieCache();
        config();
    });
    afterEach(() => vi.unstubAllGlobals());

    it('needs an address and an API key', () => {
        setConfig({ pages: [{ cards: [{ id: 'm', type: 'mealie' }] }] });
        expect(() => getMealieConfig({})).toThrow(/not configured/);
        config({ url: 'http://other', publicUrl: 'https://food.example/' });
        expect(getMealieConfig({ url: 'http://other', publicUrl: 'https://food.example/' }))
            .toEqual({ url: 'http://other', apiKey: 'secret', publicUrl: 'https://food.example' });
    });

    it('rejects cards that are not Mealie cards', async () => {
        await expect(handleMealieRequest({ cardId: 'nope' })).rejects.toMatchObject({ status: 404 });
    });

    it('reads stats and the meal plan, linking recipes into the group', async () => {
        const fetch = mockMealie({
            '/api/users/self': { groupSlug: 'family' },
            '/api/households/statistics': { totalRecipes: 120, totalCategories: 8, totalTags: 20, totalTools: 3, totalUsers: 2 },
            '/api/households/mealplans': {
                items: [
                    { id: 2, date: '2026-12-05', entryType: 'dinner', recipe: { id: RECIPE_ID, slug: 'curry', name: 'Curry', image: 'abc', totalTime: 'PT40M' } },
                    { id: 1, date: '2026-12-05', entryType: 'breakfast', title: 'Toast', text: 'Quick one' },
                ],
            },
        });
        vi.stubGlobal('fetch', fetch);

        const result = await handleMealieRequest({ cardId: 'm', view: 'plan' });
        expect(result.stats).toMatchObject({ recipes: 120, categories: 8, tags: 20 });
        expect(result.link).toBe('http://mealie:9000/g/family');
        expect(result.plan.entries.map(e => e.meal)).toEqual(['breakfast', 'dinner']);
        expect(result.plan.entries[1].recipe).toMatchObject({ name: 'Curry', url: 'http://mealie:9000/g/family/r/curry', image: 'abc' });
        expect(result.plan.entries[0]).toMatchObject({ title: 'Toast', note: 'Quick one', recipe: null });
        expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer secret');
    });

    it('falls back to the group endpoints of Mealie 1', async () => {
        vi.stubGlobal('fetch', mockMealie({
            '/api/users/self': { groupSlug: 'home' },
            '/api/groups/statistics': { totalRecipes: 5 },
            '/api/groups/mealplans': { items: [] },
        }));
        const result = await handleMealieRequest({ cardId: 'm', view: 'plan' });
        expect(result.stats.recipes).toBe(5);
        expect(result.plan.entries).toEqual([]);
    });

    it('shows the configured categories in order and the recipes of the chosen one', async () => {
        config({ categories: ['Dessert', 'dinner'], order: 'rating', limit: 2 });
        const fetch = mockMealie({
            '/api/users/self': { groupSlug: 'home' },
            '/api/households/statistics': { totalRecipes: 5 },
            '/api/organizers/categories': { items: [{ id: 'c1', name: 'Dinner', slug: 'dinner' }, { id: 'c2', name: 'Dessert', slug: 'dessert' }] },
            '/api/recipes': { total: 9, items: [{ id: RECIPE_ID, slug: 'pie', name: 'Pie', rating: 4 }] },
        });
        vi.stubGlobal('fetch', fetch);

        const result = await handleMealieRequest({ cardId: 'm', view: 'recipes', category: 'dinner' });
        expect(result.categories.map(c => c.slug)).toEqual(['dessert', 'dinner']);
        expect(result.link).toBe('http://mealie:9000/g/home');
        expect(result).toMatchObject({ category: 'dinner', total: 9 });
        const recipesUrl = new URL(fetch.mock.calls.find(([u]) => String(u).includes('/api/recipes'))[0]);
        expect(recipesUrl.searchParams.get('categories')).toBe('c1');
        expect(recipesUrl.searchParams.get('orderBy')).toBe('rating');
        expect(recipesUrl.searchParams.get('perPage')).toBe('2');
    });

    it('keeps plan entries of the chosen meals only', () => {
        const entry = normalizePlanEntry({ id: 1, date: '2026-12-05T00:00:00', entryType: 'side', title: 'Salad' }, 'http://m', 'home');
        expect(entry).toMatchObject({ date: '2026-12-05', meal: 'side', title: 'Salad', recipe: null });
    });

    it('fetches pictures only for recipe ids', async () => {
        await expect(fetchRecipeImage('m', '../../etc/passwd')).rejects.toMatchObject({ status: 400 });
        const fetch = vi.fn(async () => ({ ok: true, headers: { get: () => 'image/webp' }, arrayBuffer: async () => new ArrayBuffer(2) }));
        vi.stubGlobal('fetch', fetch);
        const image = await fetchRecipeImage('m', RECIPE_ID, 'tiny');
        expect(image.contentType).toBe('image/webp');
        expect(fetch).toHaveBeenCalledWith(`http://mealie:9000/api/media/recipes/${RECIPE_ID}/images/tiny-original.webp`);
    });
});

describe('demo mealie', () => {
    beforeEach(() => config({ days: 3 }));

    it('plans meals from today for the card’s days', () => {
        const { plan, stats } = demoMealie({ cardId: 'm', view: 'plan' });
        expect(stats.recipes).toBeGreaterThan(0);
        expect(new Set(plan.entries.map(e => e.date)).size).toBeLessThanOrEqual(3);
    });

    it('draws a picture of every recipe it shows', () => {
        const { recipes } = demoMealie({ cardId: 'm', view: 'recipes', category: 'dessert' });
        expect(recipes.length).toBeGreaterThan(0);
        for (const r of recipes) expect(demoRecipeImage(r.id).contentType).toBe('image/svg+xml');
    });
});
