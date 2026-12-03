import React from 'react';
import { EmptyState, Icon, TwoToneBase, UsageBar, formatUsage, useCardNotice } from '@glassboard/sdk';
import { TEMP_HIGH, TEMP_WARN, cardSensors, formatSpeed, formatUptime, serverStatsNotices } from './serverStatsModel';
import { useServerStats } from './useServerStats';
import './ServerStatsCard.css';

/**
 * One metric: its icon, name and value, with what is below it.
 * @param {Object} props
 * @param {string} props.title - The metric's name.
 * @param {string} props.iconName - Icon name.
 * @param {import('react').ReactNode} props.value - The current value.
 * @param {string} [props.tone] - Extra class for the value, for warnings.
 * @param {import('react').ReactNode} [props.children] - Shown under the row, such as a bar.
 * @returns {JSX.Element} The row.
 */
const StatRow = ({ title, iconName, value, tone = '', children }) => (
    <div className="promstats-row">
        <div className="promstats-row-head">
            <Icon icon={iconName} size={16} className="promstats-row-icon" />
            <span className="promstats-title">{title}</span>
            <span className={`promstats-value ${tone}`.trim()}>{value}</span>
        </div>
        {children}
    </div>
);

/**
 * A metric with a usage bar; `No data` while Prometheus has none for it.
 * @param {Object} props
 * @param {string} props.title - The metric's name.
 * @param {string} props.iconName - Icon name.
 * @param {number|null} props.value - The current value.
 * @param {number} props.max - The largest possible value.
 * @param {string} [props.label] - Text for the value; defaults to the percentage.
 * @returns {JSX.Element} The row.
 */
const BarRow = ({ title, iconName, value, max, label }) => {
    const known = Number.isFinite(value) && max > 0;
    const percent = known ? (value / max) * 100 : 0;
    return (
        <StatRow title={title} iconName={iconName} value={known ? label || `${Math.round(percent)}%` : 'No data'}>
            <UsageBar percent={percent} label={title} />
        </StatRow>
    );
};

/**
 * Network traffic in and out.
 * @param {Object} props
 * @param {{in: number, out: number}} props.network - Bytes per second.
 * @returns {JSX.Element} The row.
 */
const NetworkRow = ({ network }) => (
    <StatRow
        title="Network"
        iconName="lu-Network"
        value={(
            <span className="promstats-network">
                <Icon icon="lu-ArrowDown" size={13} /> {formatSpeed(network?.in)}
                <Icon icon="lu-ArrowUp" size={13} /> {formatSpeed(network?.out)}
            </span>
        )}
    />
);

/**
 * The temperature with its last ten minutes as small bars.
 * @param {Object} props
 * @param {Array<number>} props.data - Readings in °C, oldest first.
 * @returns {JSX.Element} The row.
 */
const TemperatureRow = ({ data }) => {
    if (!data.length) return <StatRow title="Temperature" iconName="lu-Thermometer" value="No data" />;
    const current = data[data.length - 1];
    const max = Math.max(...data, 60);
    const min = Math.min(...data, 30);
    const tone = current >= TEMP_HIGH ? 'high' : current >= TEMP_WARN ? 'warn' : '';
    return (
        <StatRow title="Temperature" iconName="lu-Thermometer" value={`${current}°C`} tone={tone}>
            <div className="promstats-history" aria-hidden="true">
                {data.map((value, index) => (
                    <div key={index} style={{ height: `${Math.max(10, ((value - min) / (max - min || 1)) * 100)}%` }} />
                ))}
            </div>
        </StatRow>
    );
};

/**
 * Shows a host's CPU, memory, storage, network and temperature from Prometheus' node exporter
 * metrics, as compact rows that fit a one-wide card without scrolling.
 * @param {Object} props
 * @param {Object} props.config - Card configuration, see the docs.
 * @returns {JSX.Element} The card.
 */
const ServerStatsCard = ({ config }) => {
    const { stats, loading, error } = useServerStats(config.id, config.instance);
    const sensors = cardSensors(config);
    useCardNotice(serverStatsNotices(stats, sensors));

    const title = stats?.info?.hostname || config.name || config.instance || 'Server';
    const subtitle = !config.instance ? 'No host' : stats ? formatUptime(stats.uptime) || 'Online' : loading ? 'Loading…' : 'No data';

    let body;
    if (!config.instance) body = <EmptyState message="Choose a host (its Prometheus instance) in the card settings." />;
    else if (!stats) body = <EmptyState message={loading ? 'Loading…' : `Couldn't load the server${error ? `: ${error}` : ''}`} />;
    else {
        body = (
            <div className="promstats-grid">
                {sensors.includes('cpu') && <BarRow title="CPU Load" iconName="lu-Cpu" value={stats.cpu} max={100} />}
                {sensors.includes('ram') && (
                    <BarRow
                        title="RAM Usage" iconName="lu-MemoryStick"
                        value={stats.ram?.used} max={stats.ram?.total}
                        label={stats.ram && formatUsage(stats.ram.used, stats.ram.total)}
                    />
                )}
                {sensors.includes('storage') && (
                    <BarRow
                        title="Storage" iconName="lu-HardDrive"
                        value={stats.storage?.used} max={stats.storage?.total}
                        label={stats.storage && formatUsage(stats.storage.used, stats.storage.total)}
                    />
                )}
                {sensors.includes('network') && <NetworkRow network={stats.network} />}
                {sensors.includes('temp') && <TemperatureRow data={stats.temp || []} />}
            </div>
        );
    }

    return (
        <TwoToneBase
            className={`promstats-card col-span-${config.colSpan || 1}`}
            title={title}
            subtitle={subtitle}
            icon={config.icon || 'lu-Server'}
            iconBackground={config.iconBackground}
            iconColor={config.iconColor}
        >
            {body}
        </TwoToneBase>
    );
};

export default ServerStatsCard;
