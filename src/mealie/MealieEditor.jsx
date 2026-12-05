import { Group, NumberField, SegmentedField, TextField, setIn } from '@glassboard/sdk';

/**
 * Reads a comma-separated list into its items.
 * @param {string|undefined} text - The list as typed.
 * @returns {string[]|undefined} The items, or `undefined` when there are none.
 */
const toList = (text) => {
    const items = String(text || '').split(',').map(s => s.trim()).filter(Boolean);
    return items.length > 0 ? items : undefined;
};

/**
 * Settings of the Mealie card.
 * @param {Object} props
 * @param {Object} props.config - The card's configuration.
 * @param {(config: Object) => void} props.onChange - Receives the new configuration.
 * @returns {JSX.Element} The form.
 */
const MealieEditor = ({ config, onChange }) => {
    const set = (key, value) => onChange(setIn(config, [key], value));
    return (
        <>
            <Group title="Display">
                <TextField label="Title" value={config.title} placeholder="Mealie" onChange={(v) => set('title', v)} />
                <TextField
                    label="Header link"
                    value={config.link}
                    placeholder="Your recipes in Mealie"
                    hint="Where clicking the card's title opens."
                    onChange={(v) => set('link', v)}
                />
                <SegmentedField
                    label="Shows first"
                    value={config.view === 'recipes' ? 'recipes' : 'plan'}
                    options={[{ value: 'plan', label: 'Meal plan' }, { value: 'recipes', label: 'Recipes' }]}
                    onChange={(v) => set('view', v === 'plan' ? undefined : v)}
                    hint="The button in the card's header switches between the two."
                />
            </Group>
            <Group title="Meal plan">
                <NumberField label="Days" value={config.days} placeholder="7" min={1} step={1} onChange={(v) => set('days', v)} />
                <TextField
                    label="Meals"
                    value={[config.meals || []].flat().join(', ')}
                    placeholder="All meals"
                    hint="Comma-separated, such as dinner, lunch. Leave empty to show every meal."
                    onChange={(v) => set('meals', toList(v))}
                />
            </Group>
            <Group title="Recipes">
                <TextField
                    label="Categories"
                    value={[config.categories || []].flat().join(', ')}
                    placeholder="All categories"
                    hint="Category names or slugs, comma-separated, in the order to show them."
                    onChange={(v) => set('categories', toList(v))}
                />
                <SegmentedField
                    label="Order"
                    value={config.order || 'random'}
                    options={[
                        { value: 'random', label: 'Random' },
                        { value: 'recent', label: 'Newest' },
                        { value: 'rating', label: 'Rating' },
                        { value: 'name', label: 'Name' },
                    ]}
                    onChange={(v) => set('order', v === 'random' ? undefined : v)}
                />
                <NumberField label="Recipes per category" value={config.limit} placeholder="12" min={1} step={1} onChange={(v) => set('limit', v)} />
            </Group>
            <Group title="Connection" description="The API key goes in services.yaml (services.mealie.apiKey) or MEALIE_API_KEY.">
                <TextField label="Mealie address" value={config.url} placeholder="From services.yaml" onChange={(v) => set('url', v)} />
                <TextField
                    label="Address for links"
                    value={config.publicUrl}
                    placeholder="Same as the Mealie address"
                    hint="Where recipes open, when the browser reaches Mealie under another address than the server."
                    onChange={(v) => set('publicUrl', v)}
                />
            </Group>
        </>
    );
};

export default MealieEditor;
