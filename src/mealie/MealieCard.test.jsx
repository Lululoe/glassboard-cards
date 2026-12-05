import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import MealieCard from './MealieCard';
import { getCardInfo } from '../testCards';
import { dayLabel, formatRecipeTime, headerStats, planDays, recipeImageUrl } from './mealieModel';

const useMealie = vi.fn();
vi.mock('./useMealie', () => ({ useMealie: (...args) => useMealie(...args) }));

const isoDay = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const today = new Date();
const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

const stats = { recipes: 120, categories: 8, tags: 20 };
const curry = { id: 'r1', slug: 'curry', name: 'Curry', url: 'http://mealie/g/home/r/curry', image: 'v1', totalTime: 'PT40M', rating: 5 };

const PLAN = {
    stats,
    link: 'http://mealie/g/home',
    view: 'plan',
    plan: {
        start: isoDay(today),
        end: isoDay(tomorrow),
        entries: [{ id: 1, date: isoDay(today), meal: 'dinner', title: 'Curry', recipe: curry }],
    },
};

const RECIPES = {
    stats,
    view: 'recipes',
    categories: [{ slug: 'dinner', name: 'Dinner' }, { slug: 'dessert', name: 'Dessert' }],
    category: 'dinner',
    total: 1,
    recipes: [curry],
};

describe('Mealie card', () => {
    beforeEach(() => {
        useMealie.mockImplementation((_id, view) => ({ data: view === 'plan' ? PLAN : RECIPES, error: null }));
    });

    it('is registered with rows and one to three columns', () => {
        expect(getCardInfo('mealie')).toMatchObject({ sizes: ['1', '2', '3'], rows: true });
    });

    it('shows the plan as posters linking to the recipes, and empty days', () => {
        render(<MealieCard config={{ id: 'm' }} />);
        const link = screen.getByRole('link', { name: 'Dinner: Curry' });
        expect(link.getAttribute('href')).toBe('http://mealie/g/home/r/curry');
        expect(link.querySelector('img').getAttribute('src')).toContain('/api/plugins/glassboard-cards/mealie/image?card_id=m&recipe_id=r1');
        expect(screen.getByText('Today')).toBeInTheDocument();
        expect(screen.getByText('Nothing planned')).toBeInTheDocument();
        expect(screen.getByTitle('120 recipes')).toBeInTheDocument();
        expect(screen.getByTitle('1 planned')).toBeInTheDocument();
    });

    it('switches to recipes by category and picks a category', () => {
        render(<MealieCard config={{ id: 'm' }} />);
        fireEvent.click(screen.getByRole('button', { name: 'Show recipes by category' }));
        expect(screen.getByRole('tab', { name: 'Dinner' })).toHaveAttribute('aria-selected', 'true');
        fireEvent.click(screen.getByRole('tab', { name: 'Dessert' }));
        expect(useMealie).toHaveBeenLastCalledWith('m', 'recipes', 'dessert');
    });

    it('shows posters when two or more columns wide', () => {
        const { container } = render(<MealieCard config={{ id: 'm', colSpan: 2 }} />);
        expect(container.querySelector('.mealie-strip')).not.toBeNull();
        expect(container.querySelector('.mealie-list')).toBeNull();
    });

    it('lists the plan and recipes one under the other when one column wide', () => {
        const { container } = render(<MealieCard config={{ id: 'm', colSpan: 1 }} />);
        expect(container.querySelector('.mealie-card.is-list')).not.toBeNull();
        expect(container.querySelector('.mealie-strip')).toBeNull();
        const row = screen.getByRole('link', { name: 'Dinner: Curry' });
        expect(row).toHaveClass('mealie-row');
        expect(row.getAttribute('href')).toBe('http://mealie/g/home/r/curry');
        expect(screen.getByText('Nothing planned')).toHaveClass('mealie-row');

        fireEvent.click(screen.getByRole('button', { name: 'Show recipes by category' }));
        expect(screen.getByRole('tabpanel')).toHaveClass('mealie-list');
        expect(screen.getByRole('link', { name: 'Curry' })).toHaveClass('mealie-row');
    });

    it('links the header to Mealie, or where the card says', () => {
        const { container, unmount } = render(<MealieCard config={{ id: 'm' }} />);
        expect(container.querySelector('a.two-tone-header-info').getAttribute('href')).toBe('http://mealie/g/home');
        unmount();
        const { container: custom } = render(<MealieCard config={{ id: 'm', link: 'https://food.example/shopping' }} />);
        expect(custom.querySelector('a.two-tone-header-info').getAttribute('href')).toBe('https://food.example/shopping');
    });

    it('says when Mealie cannot be reached', () => {
        useMealie.mockReturnValue({ data: undefined, error: 'Mealie returned 401' });
        render(<MealieCard config={{ id: 'm' }} />);
        expect(screen.getByText(/Could not load Mealie: Mealie returned 401/)).toBeInTheDocument();
    });
});

describe('mealie model', () => {
    it('lists every day of the plan', () => {
        const days = planDays({ start: '2026-12-30', end: '2027-01-02', entries: [{ date: '2027-01-01' }] });
        expect(days.map(d => d.date)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
        expect(days[2].entries).toHaveLength(1);
    });

    it('names today and tomorrow', () => {
        const now = new Date(2026, 11, 5, 20);
        expect(dayLabel('2026-12-05', now).label).toBe('Today');
        expect(dayLabel('2026-12-06', now).label).toBe('Tomorrow');
    });

    it('shortens durations and keeps typed times', () => {
        expect(formatRecipeTime('PT1H30M')).toBe('1 h 30 min');
        expect(formatRecipeTime('PT45M')).toBe('45 min');
        expect(formatRecipeTime('PT2H')).toBe('2 h');
        expect(formatRecipeTime('about an hour')).toBe('about an hour');
        expect(formatRecipeTime(null)).toBeNull();
    });

    it('loads pictures through the dashboard only for recipes that have one', () => {
        expect(recipeImageUrl('m', { id: 'r1', image: null })).toBeNull();
        expect(recipeImageUrl('m', { id: 'r1', image: 'v2' }, 'tiny')).toBe('/api/plugins/glassboard-cards/mealie/image?card_id=m&recipe_id=r1&size=tiny&v=v2');
    });

    it('leaves out stats Mealie did not report', () => {
        expect(headerStats({ recipes: 3, categories: null }, undefined).map(s => s.key)).toEqual(['recipes']);
    });
});
