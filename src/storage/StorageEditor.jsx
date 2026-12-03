import { useId, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react';
import {
    EntityListPicker, EntityPicker, Field, Group, NumberField, SegmentedField, TextField, setIn,
} from '@glassboard/sdk';
import { useStorageOptions } from './useStorage';

const BARS = [{ value: 'dots', label: 'Dots' }, { value: 'solid', label: 'Solid' }];
const SOURCES = [
    { value: 'prometheus', label: 'Prometheus' },
    { value: 'homeassistant', label: 'Home Assistant' },
];
const TOTALS = [{ value: 'entity', label: 'From an entity' }, { value: 'fixed', label: 'Fixed size' }];
/** The named colors a category can have, as the graph card knows them. */
export const COLORS = ['blue', 'orange', 'green', 'purple', 'teal', 'pink', 'yellow', 'red', 'indigo', 'cyan', 'gray'];
const SENSORS = ['sensor'];
const ENTITY = /^[a-z_]+\.[\w-]+$/;

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The entity ids of a field: a list, or ids separated by commas.
 * @param {*} value - The field's value.
 * @returns {string[]} The ids.
 */
export const entityIds = (value) => (Array.isArray(value) ? value : [value])
    .flatMap(v => (typeof v === 'string' ? v.split(',') : []))
    .map(v => v.trim())
    .filter(v => ENTITY.test(v));

/**
 * A dropdown of choices. The current value stays listed when it isn't one of them.
 * @param {Object} props
 * @param {string} props.label - Field label.
 * @param {string|undefined} props.value - The choice.
 * @param {Array<string|{value: string, label: string}>} props.options - The choices.
 * @param {(value: string|undefined) => void} props.onChange - Receives the choice, undefined for none.
 * @param {string} [props.none] - Label of the empty choice; without it there is none.
 * @param {string} [props.hint] - Help text.
 * @returns {JSX.Element} The field.
 */
export const SelectField = ({ label, value, options, onChange, none, hint }) => {
    const id = useId();
    const list = options.map(o => (typeof o === 'string' ? { value: o, label: o } : o));
    if (value && !list.some(o => o.value === value)) list.unshift({ value, label: `${value} (not found)` });
    return (
        <Field label={label} hint={hint} htmlFor={id}>
            <select id={id} className="editor-input" value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)}>
                {(none !== undefined || !value) && <option value="">{none ?? 'Choose…'}</option>}
                {list.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
        </Field>
    );
};

/**
 * One entity, or several when the config already lists more than one.
 * @param {Object} props
 * @param {string} props.label - Field label.
 * @param {*} props.value - An entity id, ids separated by commas, or a list.
 * @param {(value: string|string[]|undefined) => void} props.onChange - Receives the entity, or the list.
 * @param {string} [props.placeholder] - Example id.
 * @param {string} [props.hint] - Help text.
 * @returns {JSX.Element} The field.
 */
const EntitiesField = ({ label, value, onChange, placeholder, hint }) => {
    const ids = entityIds(value);
    if (ids.length > 1) {
        return <EntityListPicker label={label} value={ids} domains={SENSORS} hint={hint} onChange={v => onChange(v.length > 1 ? v : v[0])} />;
    }
    return <EntityPicker label={label} value={ids[0]} domains={SENSORS} placeholder={placeholder} hint={hint} onChange={onChange} />;
};

/**
 * The Prometheus fields: dropdowns of the pools and filesystems the storage scanner reports, or
 * text fields when Prometheus can't be asked.
 * @param {Object} props
 * @param {Object} props.config - The card config.
 * @param {(key: string) => (value: *) => void} props.set - Sets a key.
 * @param {(changes: Object) => void} props.update - Sets several keys.
 * @returns {JSX.Element} The fields.
 */
const PrometheusFields = ({ config, set, update }) => {
    const { options, status } = useStorageOptions(true);
    if (!options) {
        return (
            <>
                {status === 'loading' && <p className="editor-hint">Loading pools and filesystems from Prometheus…</p>}
                {status === 'error' && <p className="editor-hint">Couldn’t load the pools and filesystems from Prometheus. Type them instead.</p>}
                <TextField label="ZFS pool" value={config.pool} onChange={set('pool')} placeholder="tank" hint="Reads the pool from the storage scanner's metrics." />
                <TextField label="Filesystem target" value={config.target} onChange={set('target')} placeholder="docker-node-01" hint="Or a guest's filesystem, when no pool is set." />
                <TextField label="Mount" value={config.mount} onChange={set('mount')} placeholder="/" />
            </>
        );
    }
    const mounts = options.targets.find(t => t.target === config.target)?.mounts ?? [];
    return (
        <>
            <SelectField
                label="ZFS pool" value={config.pool} options={options.pools} none="None" onChange={set('pool')}
                hint="Reads the pool from the storage scanner's metrics."
            />
            {!config.pool && (
                <>
                    <SelectField
                        label="Filesystem target" value={config.target} options={options.targets.map(t => t.target)} none="None"
                        onChange={target => update({ target, mount: undefined })}
                        hint="Or a guest's filesystem, when no pool is set."
                    />
                    {config.target && (
                        <SelectField
                            label="Mount" value={config.mount ?? (mounts.includes('/') ? '/' : undefined)} options={mounts}
                            onChange={mount => set('mount')(mount === '/' ? undefined : mount)}
                        />
                    )}
                </>
            )}
        </>
    );
};

/**
 * The Home Assistant categories: a list of rows that open to their name, entities and color.
 * @param {Object} props
 * @param {Array<Object>} props.items - The categories.
 * @param {(items: Array<Object>) => void} props.onChange - Receives the list.
 * @returns {JSX.Element} The list.
 */
const CategoryList = ({ items, onChange }) => {
    const [open, setOpen] = useState(/** @type {number|null} */ (null));
    const change = (index, changes) => onChange(items.map((it, i) => {
        if (i !== index) return it;
        // `entities` replaces the older single `entity`
        const base = 'entities' in changes ? setIn(it, ['entity'], undefined) : (it || {});
        return Object.entries(changes).reduce((item, [k, v]) => setIn(item, [k], v), base);
    }));
    const move = (index, delta) => {
        const target = index + delta;
        const next = [...items];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
        if (open === index) setOpen(target);
        else if (open === target) setOpen(index);
    };
    const remove = (index) => {
        onChange(items.filter((_, i) => i !== index));
        if (open === index) setOpen(null);
        else if (open !== null && open > index) setOpen(open - 1);
    };

    return (
        <section className="editor-group">
            <header className="editor-group-header">
                <h3 className="editor-group-title">
                    Categories
                    {items.length > 0 && <span className="editor-group-count">{items.length}</span>}
                </h3>
                <p className="editor-group-description">Sizes in any data unit Home Assistant reports, converted to GB.</p>
            </header>
            <div className="editor-group-body editor-items">
                {items.length === 0 && <p className="editor-items-empty">Nothing added yet.</p>}
                {items.map((item, index) => {
                    const ids = entityIds(item?.entities ?? item?.entity);
                    const title = item?.name || `New category ${index + 1}`;
                    const expanded = open === index;
                    return (
                        <div className={`editor-item${expanded ? ' open' : ''}`} key={index}>
                            <div className="editor-item-head">
                                <button type="button" className="button-reset editor-item-toggle" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : index)}>
                                    <span className="editor-item-number" aria-hidden="true">{index + 1}</span>
                                    <span className="editor-item-text">
                                        <span className={`editor-item-title${item?.name ? '' : ' empty'}`}>{title}</span>
                                        {ids.length > 0 && <span className="editor-item-detail">{ids.length === 1 ? ids[0] : `${ids.length} entities`}</span>}
                                    </span>
                                    <ChevronDown className="editor-item-chevron" size={18} aria-hidden="true" />
                                </button>
                                <div className="editor-item-actions">
                                    <button type="button" className="button-reset editor-item-action" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => move(index, -1)}>
                                        <ArrowUp size={16} aria-hidden="true" />
                                    </button>
                                    <button type="button" className="button-reset editor-item-action" aria-label={`Move ${title} down`} disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                                        <ArrowDown size={16} aria-hidden="true" />
                                    </button>
                                    <button type="button" className="button-reset editor-item-action destructive" aria-label={`Remove ${title}`} onClick={() => remove(index)}>
                                        <Trash2 size={16} aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                            {expanded && (
                                <div className="editor-item-fields">
                                    <TextField label="Name" value={item?.name} placeholder="Media" onChange={name => change(index, { name })} />
                                    <EntityListPicker
                                        label="Entities" value={ids} domains={SENSORS}
                                        hint="Their sizes are added up."
                                        onChange={entities => change(index, { entities: entities.length ? entities : undefined })}
                                    />
                                    <SelectField
                                        label="Color" value={item?.color} none="Automatic"
                                        options={COLORS.map(c => ({ value: c, label: capitalize(c) }))}
                                        onChange={color => change(index, { color })}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
                <button
                    type="button" className="button-reset editor-add-button"
                    onClick={() => { onChange([...items, {}]); setOpen(items.length); }}
                >
                    <Plus size={16} aria-hidden="true" />
                    Add category
                </button>
            </div>
        </section>
    );
};

/**
 * Settings form for the storage card.
 * @param {Object} props
 * @param {Object} props.config - The card config being edited.
 * @param {(config: Object) => void} props.onChange - Receives the updated config.
 * @returns {JSX.Element} The form.
 */
const StorageEditor = ({ config, onChange }) => {
    const set = (key) => (value) => onChange(setIn(config, [key], value));
    const update = (changes) => onChange(Object.entries(changes).reduce((c, [k, v]) => setIn(c, [k], v), config));
    const [totalMode, setTotalMode] = useState(typeof config.total === 'number' ? 'fixed' : 'entity');
    const pickTotalMode = (mode) => {
        setTotalMode(mode);
        // An entity id isn't a size, nor a size an entity
        if ((mode === 'fixed') !== (typeof config.total === 'number')) set('total')(undefined);
    };
    return (
        <>
            <Group title="Card">
                <TextField label="Title" value={config.title} onChange={set('title')} placeholder="Storage" />
                <SegmentedField
                    label="Bar"
                    value={config.bar === 'solid' ? 'solid' : 'dots'}
                    options={BARS}
                    onChange={set('bar')}
                    hint="A matrix of dots, or flat blocks like the Graph card's bars."
                />
            </Group>
            <Group title="Data" description="Where the sizes come from. Until one is picked, the card shows sample data.">
                <SegmentedField label="Source" value={config.source} options={SOURCES} onChange={set('source')} />
                {config.source === 'prometheus' && <PrometheusFields config={config} set={set} update={update} />}
                {config.source === 'homeassistant' && (
                    <>
                        <SegmentedField label="Total" value={totalMode} options={TOTALS} onChange={pickTotalMode} />
                        {totalMode === 'fixed' ? (
                            <NumberField label="Size in GB" value={config.total} min={0} placeholder="4000" onChange={set('total')} />
                        ) : (
                            <EntitiesField
                                label="Size entity" value={config.total} placeholder="sensor.nas_size" onChange={set('total')}
                                hint="An entity with the volume's size."
                            />
                        )}
                        <EntitiesField
                            label="Used" value={config.used} placeholder="sensor.nas_used" onChange={set('used')}
                            hint="Optional. What the categories leave out of it shows as Other."
                        />
                    </>
                )}
            </Group>
            {config.source === 'homeassistant' && (
                <CategoryList items={Array.isArray(config.categories) ? config.categories : []} onChange={set('categories')} />
            )}
        </>
    );
};

export default StorageEditor;
