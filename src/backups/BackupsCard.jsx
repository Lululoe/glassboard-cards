import React from 'react';
import { BACKUP_STATES, backupsModel, summary } from './backupModel';
import { useBackups } from './useBackups';
import './BackupsCard.css';
import { EmptyState, Icon, StatusPill, TwoToneBase, formatFullTime, useNow } from '@glassboard/sdk';

const ICON_BACKGROUND = 'linear-gradient(180deg, #34c759, #248a3d)';

/**
 * One row: its state as a dot, name, what kind of backup it is with its details, a pill unless
 * it is fine, and the age of its last good backup (or how full a datastore is).
 * @param {Object} props
 * @param {import('./backupModel').BackupRow} props.row - The row.
 * @returns {JSX.Element} The list item.
 */
const BackupRowItem = ({ row }) => (
    <li className={`backups-row is-${row.state}`}>
        <span className="backups-dot" aria-hidden="true" />
        {row.icon && <Icon icon={row.icon} size={16} className="backups-icon" />}
        <span className="backups-text">
            <span className="backups-name">{row.name}</span>
            {row.detail && <span className="backups-detail" title={row.detail}>{row.detail}</span>}
        </span>
        {row.state !== 'ok' && (
            <StatusPill tone={BACKUP_STATES[row.state].tone} className="backups-pill">
                {BACKUP_STATES[row.state].label}
            </StatusPill>
        )}
        <span
            className="backups-value"
            title={row.last ? `Last good backup ${formatFullTime(new Date(row.last * 1000).toISOString())}` : undefined}
        >
            {row.value}
        </span>
    </li>
);

/**
 * Backups card on the two-tone base. The header says how many backups are healthy and how full
 * the datastore is; below it one row per backup (`items`) with the age of its last good backup
 * and its state, ok, stale, failed or unknown, then a Maintenance section (`maintenance`) for
 * the storage and upkeep around them, such as the datastore and garbage collection. Rows that
 * need a look come first in their section unless `problemsFirst` is false. At two or three
 * columns wide the rows flow into as many columns.
 * @param {Object} props
 * @param {Object} props.config - Card configuration, see the docs.
 * @returns {JSX.Element} The rendered card.
 */
const BackupsCard = ({ config }) => {
    const items = [
        ...(Array.isArray(config.items) ? config.items : []),
        ...(Array.isArray(config.maintenance) ? config.maintenance : []),
    ];
    const { data, loading, error } = useBackups(config.id, JSON.stringify(items), items.length > 0);
    const now = useNow();
    const model = backupsModel(data, now.getTime() / 1000, config.problemsFirst !== false);
    const columns = Math.min(3, Math.max(1, Number(config.colSpan) || 1));
    const worst = BACKUP_STATES[model.worst];
    const store = model.datastore;

    const empty = !items.length ? 'Add the backups to show in the settings'
        : !data ? (loading ? 'Loading…' : `Couldn't load the backups${error ? `: ${error}` : ''}`) : null;

    const header = empty ? null : store ? (
        <span className={`backups-store is-${store.state}`} title={`${store.name}: ${store.detail}`}>
            <span className="backups-store-label">{store.name}</span>
            <span className="backups-store-bar" aria-hidden="true">
                <span style={{ width: `${Math.min(100, store.percent || 0)}%` }} />
            </span>
            <span className="backups-store-value">{store.value}</span>
        </span>
    ) : <StatusPill tone={worst.tone}>{worst.label}</StatusPill>;

    const list = (rows) => (
        <ul className="backups-list" style={{ '--list-cols': columns }}>
            {rows.map((row, i) => <BackupRowItem key={`${i}-${row.name}`} row={row} />)}
        </ul>
    );

    return (
        <TwoToneBase
            className={`backups-card is-${model.worst}`}
            title={config.title || 'Backups'}
            subtitle={empty ? (loading ? 'Loading…' : 'No data') : summary(model)}
            icon={config.icon || 'lu-DatabaseBackup'}
            iconBackground={config.iconBackground || ICON_BACKGROUND}
            iconColor={config.iconColor || '#fff'}
            url={config.url}
            actions={header}
        >
            {empty ? <EmptyState message={empty} /> : (
                <>
                    {list(model.backups)}
                    {model.maintenance.length > 0 && (
                        <section className="backups-section">
                            <h3 className="backups-section-title">{config.maintenanceTitle || 'Maintenance'}</h3>
                            {list(model.maintenance)}
                        </section>
                    )}
                </>
            )}
        </TwoToneBase>
    );
};

export default BackupsCard;
