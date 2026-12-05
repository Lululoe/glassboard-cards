import { useState } from 'react';
import { EmptyState, Icon, TwoToneBase } from '@glassboard/sdk';
import { useMealie } from './useMealie';
import { MEAL_LABELS, dayLabel, formatRecipeTime, headerStats, planDays, recipeImageUrl } from './mealieModel';
import './MealieCard.css';

/**
 * A recipe's picture, or a plain tile with a chef's hat when it has none or it fails to load.
 * @param {Object} props
 * @param {*} props.cardId - The card.
 * @param {Object|null} props.recipe - The recipe.
 * @returns {JSX.Element} The picture.
 */
const RecipeImage = ({ cardId, recipe }) => {
    const src = recipeImageUrl(cardId, recipe);
    const [failed, setFailed] = useState(/** @type {string|null} */ (null));
    if (!src || failed === src) {
        return (
            <div className="mealie-poster-fallback" aria-hidden="true">
                <Icon icon={recipe ? 'lu-ChefHat' : 'lu-StickyNote'} size={28} />
            </div>
        );
    }
    return <img className="mealie-poster-img" src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(src)} />;
};

/**
 * One poster: a recipe's picture with its name over it, linking to the recipe in Mealie.
 * @param {Object} props
 * @param {*} props.cardId - The card.
 * @param {Object|null} props.recipe - The recipe; plan entries that are only a note have none.
 * @param {string} props.title - Name shown on the poster.
 * @param {string} [props.badge] - Small label in the corner, such as the meal.
 * @param {string|null} [props.meta] - Line under the name, such as the time or the note.
 * @param {number|null} [props.rating] - Stars out of five.
 * @returns {JSX.Element} The poster.
 */
const Poster = ({ cardId, recipe, title, badge, meta, rating }) => {
    const body = (
        <>
            <RecipeImage cardId={cardId} recipe={recipe} />
            <div className="mealie-poster-shade" aria-hidden="true" />
            {badge && <span className="mealie-poster-badge">{badge}</span>}
            <div className="mealie-poster-text">
                <span className="mealie-poster-title">{title}</span>
                {(meta || rating) && (
                    <span className="mealie-poster-meta">
                        {meta && <span className="mealie-poster-meta-item">{meta}</span>}
                        {rating ? (
                            <span className="mealie-poster-meta-item" title={`Rated ${rating} of 5`}>
                                <Icon icon="lu-Star" size={11} strokeWidth={2.5} /> {rating}
                            </span>
                        ) : null}
                    </span>
                )}
            </div>
        </>
    );
    if (recipe?.url) {
        return (
            <a className="mealie-poster mealie-poster-link" href={recipe.url} target="_blank" rel="noopener noreferrer"
                aria-label={[badge, title].filter(Boolean).join(': ')}>
                {body}
            </a>
        );
    }
    return <div className={`mealie-poster${recipe ? '' : ' is-note'}`}>{body}</div>;
};

/**
 * One row of the list layout: a small picture beside the recipe's name, linking to it in Mealie.
 * @param {Object} props
 * @param {*} props.cardId - The card.
 * @param {Object|null} props.recipe - The recipe; plan entries that are only a note have none.
 * @param {string} props.title - Name shown in the row.
 * @param {string} [props.badge] - Label before the details, such as the meal.
 * @param {string|null} [props.meta] - Details, such as the time or the note.
 * @param {number|null} [props.rating] - Stars out of five.
 * @returns {JSX.Element} The row.
 */
const ListItem = ({ cardId, recipe, title, badge, meta, rating }) => {
    const body = (
        <>
            <div className="mealie-row-thumb">
                <RecipeImage cardId={cardId} recipe={recipe} />
            </div>
            <div className="mealie-row-text">
                <span className="mealie-row-title">{title}</span>
                {(badge || meta || rating) && (
                    <span className="mealie-row-meta">
                        {badge && <span className="mealie-row-badge">{badge}</span>}
                        {meta && <span className="mealie-row-meta-item">{meta}</span>}
                        {rating ? (
                            <span className="mealie-row-meta-item" title={`Rated ${rating} of 5`}>
                                <Icon icon="lu-Star" size={11} strokeWidth={2.5} /> {rating}
                            </span>
                        ) : null}
                    </span>
                )}
            </div>
            {recipe?.url && <Icon icon="lu-ChevronRight" size={16} className="mealie-row-chevron" />}
        </>
    );
    if (recipe?.url) {
        return (
            <a className="mealie-row mealie-row-link" href={recipe.url} target="_blank" rel="noopener noreferrer"
                aria-label={[badge, title].filter(Boolean).join(': ')}>
                {body}
            </a>
        );
    }
    return <div className={`mealie-row${recipe ? '' : ' is-note'}`}>{body}</div>;
};

/**
 * The meal plan as a row of days, each with posters of its meals, like a guide of upcoming episodes.
 * @param {Object} props
 * @param {*} props.cardId - The card.
 * @param {Object} props.plan - The plan.
 * @param {boolean} [props.list] - Days one under the other, with a row for each meal, for narrow cards.
 * @returns {JSX.Element} The plan.
 */
const PlanView = ({ cardId, plan, list = false }) => {
    const days = planDays(plan);
    if (list) {
        return (
            <div className="mealie-list">
                {days.map(({ date, entries }) => {
                    const { label, detail } = dayLabel(date);
                    return (
                        <section className={`mealie-list-day${label === 'Today' ? ' is-today' : ''}`} key={date} aria-label={`${label}, ${detail}`}>
                            <header className="mealie-day-header">
                                <span className="mealie-day-name">{label}</span>
                                <span className="mealie-day-date">{detail}</span>
                            </header>
                            {entries.length === 0 ? (
                                <div className="mealie-row is-empty">Nothing planned</div>
                            ) : entries.map(entry => (
                                <ListItem
                                    key={entry.id}
                                    cardId={cardId}
                                    recipe={entry.recipe}
                                    title={entry.title}
                                    badge={MEAL_LABELS[entry.meal] || entry.meal}
                                    meta={entry.recipe ? formatRecipeTime(entry.recipe.totalTime) : entry.note}
                                />
                            ))}
                        </section>
                    );
                })}
            </div>
        );
    }
    return (
        <div className="mealie-strip">
            {days.map(({ date, entries }) => {
                const { label, detail } = dayLabel(date);
                return (
                    <section className={`mealie-day${label === 'Today' ? ' is-today' : ''}`} key={date} aria-label={`${label}, ${detail}`}>
                        <header className="mealie-day-header">
                            <span className="mealie-day-name">{label}</span>
                            <span className="mealie-day-date">{detail}</span>
                        </header>
                        <div className="mealie-day-posters">
                            {entries.length === 0 ? (
                                <div className="mealie-poster is-empty">
                                    <Icon icon="lu-CalendarPlus" size={20} />
                                    <span>Nothing planned</span>
                                </div>
                            ) : entries.map(entry => (
                                <Poster
                                    key={entry.id}
                                    cardId={cardId}
                                    recipe={entry.recipe}
                                    title={entry.title}
                                    badge={MEAL_LABELS[entry.meal] || entry.meal}
                                    meta={entry.recipe ? formatRecipeTime(entry.recipe.totalTime) : entry.note}
                                />
                            ))}
                        </div>
                    </section>
                );
            })}
        </div>
    );
};

/**
 * Recipes of one category, with the categories to choose from above them.
 * @param {Object} props
 * @param {*} props.cardId - The card.
 * @param {Object} props.data - The service's answer for the recipes view.
 * @param {(slug: string) => void} props.onCategory - Shows another category.
 * @param {boolean} [props.list] - Recipes one under the other, for narrow cards.
 * @returns {JSX.Element} The recipes.
 */
const RecipesView = ({ cardId, data, onCategory, list = false }) => (
    <div className="mealie-recipes">
        {data.categories?.length > 0 && (
            <div className="mealie-chips" role="tablist" aria-label="Categories">
                {data.categories.map(c => (
                    <button
                        key={c.slug}
                        type="button"
                        role="tab"
                        aria-selected={c.slug === data.category}
                        className={`button-reset mealie-chip${c.slug === data.category ? ' is-active' : ''}`}
                        onClick={() => onCategory(c.slug)}
                    >
                        {c.name}
                    </button>
                ))}
            </div>
        )}
        {data.recipes?.length > 0 && list ? (
            <div className="mealie-list" role="tabpanel">
                {data.recipes.map(r => (
                    <ListItem key={r.id} cardId={cardId} recipe={r} title={r.name} meta={formatRecipeTime(r.totalTime)} rating={r.rating} />
                ))}
            </div>
        ) : data.recipes?.length > 0 ? (
            <div className="mealie-strip mealie-strip-recipes" role="tabpanel">
                {data.recipes.map(r => (
                    <Poster key={r.id} cardId={cardId} recipe={r} title={r.name} meta={formatRecipeTime(r.totalTime)} rating={r.rating} />
                ))}
            </div>
        ) : (
            <EmptyState message={data.categories?.length ? 'No recipes in this category' : 'No categories in Mealie'} />
        )}
    </div>
);

/**
 * The Mealie card: the week's meal plan as posters of the dishes, or recipes by category, with
 * how many recipes, categories and tags Mealie has in its header. Posters open the recipe in Mealie.
 * One column wide, the card shows a list instead of rows of posters.
 * @param {Object} props
 * @param {Object} props.config - The card's configuration.
 * @returns {JSX.Element} The card.
 */
const MealieCard = ({ config = {} }) => {
    const [view, setView] = useState(/** @type {'plan'|'recipes'} */ (config.view === 'recipes' ? 'recipes' : 'plan'));
    const [category, setCategory] = useState(/** @type {string|null} */ (config.category ?? null));
    const { data, error } = useMealie(config.id, view, category);
    // Keep showing the last answer until one for the view now chosen comes
    const current = data?.view === view ? data : null;
    const stats = headerStats(data?.stats, current?.plan);
    const otherView = /** @type {'plan'|'recipes'} */ (view === 'plan' ? 'recipes' : 'plan');
    const list = (Number(config.colSpan) || 1) <= 1;

    return (
        <TwoToneBase
            className={`mealie-card${list ? ' is-list' : ''}`}
            title={config.title || 'Mealie'}
            url={config.link || data?.link || config.publicUrl || config.url}
            icon={config.icon || 'sh-mealie'}
            iconColor={config.iconColor}
            iconBackground={config.iconBackground}
            subtitle={stats.length > 0 ? (
                <span className="mealie-stats">
                    {stats.map(s => (
                        <span className="mealie-stat" key={s.key} title={`${s.value} ${s.label}`}>
                            <Icon icon={s.icon} size={12} /> {s.value}
                            <span className="visually-hidden"> {s.label}</span>
                        </span>
                    ))}
                </span>
            ) : (error ? 'Unavailable' : undefined)}
            actions={(
                <button
                    type="button"
                    className="button-reset two-tone-header-action"
                    onClick={() => setView(otherView)}
                    aria-label={otherView === 'plan' ? 'Show meal plan' : 'Show recipes by category'}
                    title={otherView === 'plan' ? 'Meal plan' : 'Recipes'}
                >
                    <Icon icon={otherView === 'plan' ? 'lu-CalendarDays' : 'lu-LayoutGrid'} size={18} />
                </button>
            )}
        >
            {error && !current ? (
                <EmptyState message={`Could not load Mealie: ${error}`} />
            ) : !current ? (
                <div className="mealie-loading" aria-hidden="true" />
            ) : view === 'plan' ? (
                <PlanView cardId={config.id} plan={current.plan} list={list} />
            ) : (
                <RecipesView cardId={config.id} data={current} onCategory={setCategory} list={list} />
            )}
        </TwoToneBase>
    );
};

export default MealieCard;
