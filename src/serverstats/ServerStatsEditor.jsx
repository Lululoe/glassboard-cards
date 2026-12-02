import React from 'react';
import { Group, TextField, ToggleField, setIn } from '@glassboard/sdk';
import { SENSORS, cardSensors } from './serverStatsModel';

const LABELS = { cpu: 'CPU load', ram: 'RAM usage', storage: 'Storage', network: 'Network', temp: 'Temperature' };

/**
 * Settings form for the server stats card.
 * @param {Object} props
 * @param {Object} props.config - The card config being edited.
 * @param {(config: Object) => void} props.onChange - Receives the updated config.
 * @returns {JSX.Element} The form.
 */
const ServerStatsEditor = ({ config, onChange }) => {
    const set = (key) => (value) => onChange(setIn(config, [key], value));
    const sensors = cardSensors(config);
    const toggle = (name) => (on) => {
        const next = SENSORS.filter(s => (s === name ? on : sensors.includes(s)));
        // `sensors` replaces the built-in card's `data.sensors`
        const { data, ...rest } = config;
        const { sensors: _old, ...otherData } = data || {};
        onChange({ ...rest, ...(Object.keys(otherData).length ? { data: otherData } : {}), sensors: next });
    };
    return (
        <>
            <Group title="Host" description="Read from Prometheus' node exporter metrics.">
                <TextField
                    label="Instance" value={config.instance} onChange={set('instance')} placeholder="docker-node-01"
                    hint="The host's instance label in Prometheus."
                />
                <TextField label="Name" value={config.name} onChange={set('name')} placeholder="Defaults to the instance" />
                <TextField label="Mount" value={config.mount} onChange={set('mount')} placeholder="/" hint="The filesystem the storage row shows." />
                <TextField
                    label="Interfaces" value={config.interfaces} onChange={set('interfaces')} placeholder="eth0|enp3s0"
                    hint="Optional. A regex of the network interfaces to add up; by default all but loopback, bridges and virtual ones."
                />
            </Group>
            <Group title="Rows">
                {SENSORS.map(name => (
                    <ToggleField key={name} label={LABELS[name]} checked={sensors.includes(name)} onChange={toggle(name)} />
                ))}
            </Group>
        </>
    );
};

export default ServerStatsEditor;
