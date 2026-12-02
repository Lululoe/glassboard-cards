import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BackupsCard from './BackupsCard';
import { getCardComponent, getCardInfo } from '../testCards';
import { callService } from '@glassboard/sdk';

vi.mock('@glassboard/sdk', async importOriginal => ({ ...(await importOriginal()), callService: vi.fn() }));

const now = () => Date.now() / 1000;
const ITEMS = [{ name: 'docker-node-01', query: 'q' }];

/**
 * Renders a backups card whose service answers with rows, once they have loaded.
 * @param {Array<Object>} rows - What the server answers.
 * @param {Object} [config] - More card settings.
 * @returns {Promise<ReturnType<typeof render>>} The rendered card.
 */
async function show(rows, config = {}) {
    callService.mockResolvedValueOnce({ rows });
    const view = render(<BackupsCard config={{ id: 'backups', items: ITEMS, ...config }} />);
    await waitFor(() => expect(view.container.querySelector('.backups-list')).not.toBeNull());
    return view;
}

describe('Backups card', () => {
    it('is registered at one to three columns', () => {
        expect(getCardComponent('backups')).toBe(BackupsCard);
        expect(getCardInfo('backups').sizes).toEqual(['1', '2', '3']);
    });

    it('shows each backup with its age, and the worst state in the header', async () => {
        const { container } = await show([
            { name: 'docker-node-01', kind: 'age', last: now() - 6 * 3600, count: 14, staleAfter: 30 },
            { name: 'Paperless export', kind: 'age', last: now() - 108 * 86400, staleAfter: 384 },
            { name: 'Photos', kind: 'age', last: null, failed: null, staleAfter: 30 },
            { name: 'Datastore', kind: 'usage', section: 'maintenance', used: 5.8e11, total: 1e12, warnAbove: 80, failAbove: 95 },
        ]);
        expect(screen.getByText('Backups')).toBeInTheDocument();
        expect(screen.getByText('6 h ago')).toBeInTheDocument();
        expect(screen.getByText('14 snapshots')).toBeInTheDocument();
        expect(screen.getByText('108 d ago')).toBeInTheDocument();
        expect(screen.getByText('No backup yet')).toBeInTheDocument();
        expect(screen.getByText('58 %')).toBeInTheDocument();
        expect(container.querySelector('.backups-percent').textContent).toBe('58%');
        expect(screen.getByText('1/3 backups healthy · 580 GB of 1.0 TB used')).toBeInTheDocument();
        expect(screen.getByText('Maintenance')).toBeInTheDocument();
        expect(container.querySelector('.backups-percent.is-ok')).not.toBeNull();
        expect(container.querySelector('.backups-card.is-stale')).not.toBeNull();
        expect(container.querySelectorAll('.backups-row.is-ok')).toHaveLength(2);
    });

    it('turns red when a backup failed', async () => {
        const { container } = await show([
            { name: 'Files', kind: 'age', last: now() - 3600, failed: true, staleAfter: 30 },
            { name: 'CT', kind: 'age', last: now() - 3600, staleAfter: 30 },
        ]);
        expect(container.querySelector('.backups-card.is-failed')).not.toBeNull();
        expect(screen.getByText('1/2 backups healthy')).toBeInTheDocument();
        expect(container.querySelector('.status-pill.red')).not.toBeNull();
    });

    it('spreads the rows over its columns', async () => {
        const { container } = await show([{ name: 'CT', kind: 'age', last: now(), staleAfter: 30 }], { colSpan: 2 });
        expect(container.querySelector('.backups-list').style.getPropertyValue('--list-cols')).toBe('2');
    });

    it('asks for backups while it has none, without loading', () => {
        render(<BackupsCard config={{ id: 'empty', items: [] }} />);
        expect(screen.getByText('Add the backups to show in the settings')).toBeInTheDocument();
    });

    it('says when it could not load', async () => {
        callService.mockRejectedValueOnce(new Error('Prometheus is unreachable'));
        render(<BackupsCard config={{ id: 'broken', items: ITEMS }} />);
        await waitFor(() => expect(screen.getByText(/Couldn't load the backups/)).toBeInTheDocument());
    });
});
