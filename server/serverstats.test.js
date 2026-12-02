// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConfig } from 'glassboard-server/config.js';
import { handleServerStatsRequest, pickTemperature, serverStatsQueries } from './serverstats.js';
import { demoServerStatsRequest } from './demoServerStats.js';
import './testContext.js';

const GIB = 1024 ** 3;
const NOW = 1795951200;
const vector = (value, metric = {}) => ({ metric, value: [NOW, String(value)] });
const matrix = (values, metric = {}) => ({ metric, values: values.map((v, i) => [NOW - (values.length - 1 - i) * 60, String(v)]) });
const answer = (result) => ({ ok: true, status: 200, json: async () => ({ status: 'success', data: { result } }), text: async () => '' });
const withCard = (card) => setConfig({
    services: { prometheus: { url: 'http://prom:9090/' } },
    cards: [{ id: 'srv', type: 'promstats', ...card }, { id: 'x', type: 'storage' }],
});

/** Answers each query by the metric it starts with. */
function prometheus(answers) {
    fetch.mockImplementation(async (url) => {
        const query = new URL(url).searchParams.get('query');
        const key = Object.keys(answers).find(k => query.includes(k));
        return answer(key ? answers[key] : []);
    });
}

describe('server stats service', () => {
    beforeEach(() => vi.stubGlobal('fetch', vi.fn()));
    afterEach(() => vi.unstubAllGlobals());

    it('builds node exporter queries for an instance, escaping labels', () => {
        const q = serverStatsQueries({ instance: 'node"1', mount: '/data' });
        expect(q.cpu).toBe('100 * (1 - avg(rate(node_cpu_seconds_total{instance="node\\"1", mode="idle"}[2m])))');
        expect(q.fsSize).toBe('max(node_filesystem_size_bytes{instance="node\\"1", mountpoint="/data"})');
        expect(q.netIn).toContain('device!~"lo|veth.*');
        expect(serverStatsQueries({ instance: 'a', interfaces: 'eth0' }).netOut).toContain('device=~"eth0"');
        expect(() => serverStatsQueries({})).toThrow(expect.objectContaining({ status: 400 }));
    });

    it('picks the package sensor, else the hottest core, else a CPU zone', () => {
        const pkg = matrix([60], { label: 'Package id 0' });
        const core = matrix([70], { label: 'Core 1' });
        const zone = matrix([50], { type: 'x86_pkg_temp' });
        expect(pickTemperature([matrix([40], { label: 'Composite' }), core, pkg], [zone])).toBe(pkg);
        expect(pickTemperature([matrix([65], { label: 'Core 0' }), core], [zone])).toBe(core);
        expect(pickTemperature([matrix([40], { label: 'Composite' })], [matrix([28], { type: 'acpitz' }), zone])).toBe(zone);
        expect(pickTemperature([], [])).toBeUndefined();
    });

    it('reads a host from Prometheus', async () => {
        withCard({ instance: 'docker-node-01' });
        prometheus({
            node_cpu_seconds_total: [vector(61.27)],
            MemTotal: [vector(16 * GIB)],
            MemAvailable: [vector(10 * GIB)],
            node_filesystem_size: [vector(250 * GIB)],
            node_filesystem_avail: [vector(150 * GIB)],
            receive: [vector(2048.4)],
            transmit: [vector(1024)],
            boot_time: [vector(NOW - 3 * 86400)],
            node_hwmon_temp: [matrix([66, 67.4], { label: 'Package id 0' })],
            thermal_zone: [matrix([27.8, 27.8], { type: 'acpitz' })],
        });
        vi.useFakeTimers({ now: NOW * 1000, toFake: ['Date'] });
        const stats = await handleServerStatsRequest({ card_id: 'srv' });
        vi.useRealTimers();
        expect(fetch.mock.calls[0][0]).toMatch(/^http:\/\/prom:9090\/api\/v1\/query\?query=/);
        expect(fetch.mock.calls.some(([url]) => url.includes('/api/v1/query_range?'))).toBe(true);
        expect(stats).toEqual({
            info: { hostname: 'docker-node-01' },
            uptime: 3 * 86400,
            cpu: 61.3,
            ram: { used: 6, total: 16 },
            storage: { used: 100, free: 150, total: 250 },
            network: { in: 2048, out: 1024 },
            temp: [66, 67],
        });
    });

    it('leaves out what Prometheus has no data for, and fails for an unknown host', async () => {
        withCard({ instance: 'ha:9100', name: 'Home Assistant', mount: '/missing' });
        prometheus({ node_cpu_seconds_total: [vector(8)], MemTotal: [vector(4 * GIB)] });
        const stats = await handleServerStatsRequest({ card_id: 'srv' });
        expect(stats).toMatchObject({ info: { hostname: 'Home Assistant' }, uptime: null, storage: null, temp: [] });
        expect(stats.ram).toEqual({ used: 0, total: 4 });

        withCard({ instance: 'nope' });
        prometheus({});
        await expect(handleServerStatsRequest({ card_id: 'srv' })).rejects.toMatchObject({ status: 502 });
        await expect(handleServerStatsRequest({ card_id: 'x' })).rejects.toMatchObject({ status: 403 });
    });

    it('reports Prometheus failures', async () => {
        withCard({ instance: 'docker-node-01' });
        fetch.mockResolvedValue({ ok: false, status: 503, text: async () => 'down' });
        await expect(handleServerStatsRequest({ card_id: 'srv' })).rejects.toMatchObject({ status: 502 });
        fetch.mockRejectedValue(new Error('ECONNREFUSED'));
        await expect(handleServerStatsRequest({ card_id: 'srv' })).rejects.toThrow(/unreachable/);
    });

    it('has demo data', () => {
        withCard({ instance: 'docker-node-01' });
        const stats = demoServerStatsRequest({ card_id: 'srv' });
        expect(stats.info.hostname).toBe('docker-node-01');
        expect(stats.temp).toHaveLength(11);
        expect(() => demoServerStatsRequest({ card_id: 'x' })).toThrow(expect.objectContaining({ status: 403 }));
    });
});
