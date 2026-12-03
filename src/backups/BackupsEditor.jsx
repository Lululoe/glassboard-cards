import { Group, ListField, TextField, setIn } from '@glassboard/sdk';

/**
 * Settings form for the backups card: its title and the backups it shows. Each backup reads the
 * time of its last good backup from a PromQL query or a Home Assistant timestamp entity; the
 * other options of a row (failed, count, size, next, attempted, used and total, thresholds) are
 * set in config.yaml.
 * @param {Object} props
 * @param {Object} props.config - The card config being edited.
 * @param {(config: Object) => void} props.onChange - Receives the updated config.
 * @returns {JSX.Element} The form.
 */
const BackupsEditor = ({ config, onChange }) => {
    const set = (key) => (value) => onChange(setIn(config, [key], value));
    return (
        <>
            <Group title="Card">
                <TextField label="Title" value={config.title} onChange={set('title')} placeholder="Backups" />
            </Group>
            <ListField
                label="Backups"
                items={Array.isArray(config.items) ? config.items : []}
                onChange={set('items')}
                columns={[
                    { key: 'name', label: 'Name', placeholder: 'docker-node-01' },
                    { key: 'query', label: 'PromQL', placeholder: 'pbs_snapshot_last_timestamp_seconds{backup_id="300"}' },
                    { key: 'entity_id', label: 'Or entity', placeholder: 'sensor.backup_last_successful_automatic_backup', entity: ['sensor'] },
                    { key: 'staleAfter', label: 'Stale after (h)', placeholder: '30' },
                ]}
                addLabel="Add backup"
                hint="The time of the last good backup, in Unix seconds from Prometheus or a timestamp entity."
            />
        </>
    );
};

export default BackupsEditor;
