import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { callService } from '@glassboard/sdk';
import ServerStatsCard from './ServerStatsCard';
import ServerStatsEditor from './ServerStatsEditor';
import { cardSensors, formatSpeed, formatUptime, serverStatsNotices } from './serverStatsModel';
import { getCardComponent, getCardInfo } from '../testCards';

vi.mock('@glassboard/sdk', async importOriginal => ({ ...(await importOriginal()), callService: vi.fn() }));

const STATS = {
    info: { hostname: 'docker-node-01' },
    uptime: 34 * 86400 + 3600,
    cpu: 50,
    ram: { used: 8, total: 16 },
    storage: { used: 100, free: 400, total: 500 },
    network: { in: 1024 * 1024, out: 2 * 1024 * 1024 },
    temp: [40, 42],
};

async function show(config, stats = STATS) {
    callService.mockResolvedValueOnce(stats);
    const view = render(<ServerStatsCard config={{ id: 'srv', instance: 'docker-node-01', ...config }} />);
    await waitFor(() => expect(screen.getByText('docker-node-01')).toBeInTheDocument());
    return view;
}

describe('Server stats card', () => {
    it('is registered', () => {
        expect(getCardComponent('promstats')).toBe(ServerStatsCard);
        expect(getCardInfo('promstats').defaults).toMatchObject({ instance: '' });
    });

    it('shows every row with the host and its uptime', async () => {
        await show({ colSpan: 2 });
        expect(callService).toHaveBeenCalledWith('promstats', { card_id: 'srv' });
        expect(screen.getByText('Up 34 days')).toBeInTheDocument();
        expect(screen.getByRole('progressbar', { name: 'CPU Load' })).toHaveAttribute('aria-valuenow', '50');
        expect(screen.getByText('8 / 16 GB')).toBeInTheDocument();
        expect(screen.getByText('100 / 500 GB')).toBeInTheDocument();
        expect(screen.getByText('Network')).toBeInTheDocument();
        expect(screen.getByText('2.0 MB/s', { exact: false })).toBeInTheDocument();
        expect(screen.getByText('42°C')).toBeInTheDocument();
    });

    it('shows only the configured rows, also from the built-in card\'s data.sensors', async () => {
        await show({ data: { sensors: ['cpu', 'network'] } });
        expect(screen.getByText('CPU Load')).toBeInTheDocument();
        expect(screen.queryByText('RAM Usage')).not.toBeInTheDocument();
        expect(screen.queryByText('Temperature')).not.toBeInTheDocument();
    });

    it('says when a metric has no data', async () => {
        await show({ sensors: ['storage', 'temp'] }, { ...STATS, storage: null, temp: [] });
        expect(screen.getAllByText('No data')).toHaveLength(2);
    });

    it('asks for a host without an instance', () => {
        callService.mockClear();
        render(<ServerStatsCard config={{ id: 'srv' }} />);
        expect(screen.getByText(/Choose a host/)).toBeInTheDocument();
        expect(callService).not.toHaveBeenCalled();
    });

    it('edits the rows as sensors', () => {
        const onChange = vi.fn();
        render(<ServerStatsEditor config={{ instance: 'a', data: { sensors: ['cpu', 'ram'] } }} onChange={onChange} />);
        fireEvent.click(screen.getByRole('switch', { name: 'CPU load' }));
        expect(onChange).toHaveBeenCalledWith({ instance: 'a', sensors: ['ram'] });
    });
});

describe('server stats model', () => {
    it('formats uptime and picks rows', () => {
        expect(formatUptime(120)).toBe('Up 2 min');
        expect(formatUptime(7 * 3600)).toBe('Up 7 h');
        expect(formatUptime(3 * 86400 + 5)).toBe('Up 3 days');
        expect(formatUptime(null)).toBeNull();
        expect(formatSpeed(840)).toBe('840 B/s');
        expect(formatSpeed(72 * 1024)).toBe('72 KB/s');
        expect(formatSpeed(1.5 * 1024 ** 2)).toBe('1.5 MB/s');
        expect(formatSpeed(12.4 * 1024 ** 2)).toBe('12 MB/s');
        expect(formatSpeed(null)).toBe('0 B/s');
        expect(cardSensors({ sensors: ['temp', 'bogus', 'cpu'] })).toEqual(['cpu', 'temp']);
    });

    it('reports a hot server and full storage, if the card shows them', () => {
        const stats = { info: { hostname: 'nas' }, temp: [60, 88], storage: { used: 95, total: 100 } };
        expect(serverStatsNotices(stats, ['temp', 'storage'])).toEqual([
            { level: 'alert', title: 'nas is running hot (88 °C)' },
            { level: 'alert', title: 'nas storage is 95 % full' },
        ]);
        expect(serverStatsNotices(stats, ['cpu'])).toEqual([]);
        expect(serverStatsNotices(undefined, ['temp'])).toEqual([]);
    });
});
