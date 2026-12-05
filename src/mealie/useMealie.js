import { callService, usePolling } from '@glassboard/sdk';

/** Meal plans and recipes change rarely: ask every five minutes. */
const INTERVAL = 5 * 60 * 1000;

/**
 * Polls a Mealie card's data: its header stats and either the meal plan or a category's recipes.
 * @param {*} cardId - The card.
 * @param {'plan'|'recipes'} view - What the card shows.
 * @param {string|null} category - Slug of the category, for the recipes view; `null` for the first.
 * @returns {{data: Object|undefined, loading: boolean, error: string|null}} The data.
 */
export const useMealie = (cardId, view, category) => {
    const { data, loading, error } = usePolling(
        () => callService('mealie', { cardId, view, ...(view === 'recipes' && category ? { category } : {}) }),
        { interval: INTERVAL, enabled: cardId !== undefined, key: `${cardId}|${view}|${category ?? ''}` },
    );
    return { data, loading, error };
};
