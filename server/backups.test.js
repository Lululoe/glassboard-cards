// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setConfig } from 'glassboard-server/config.js';
import { getEntityState } from 'glassboard-server/services/homeassistant.js';
import { backupRows, getBackupEntityIds, handleBackupsRequest } from './backups.js';
import { demoBackupsRequest } from './demoBackups.js';
import './testContext.js';

vi.mock('glassboard-server/services/homeassistant.js', async importOriginal => ({ ...(await importOriginal()), getEntityState: vi.fn() }));

const series = (value, metric = {}) => ({ metric, value: [1796000000, String(value)] });
const answer = (result) => ({ ok: true, status: 200, json: async () => ({ status: 'success', data: { resultType: 'vector', result } }), text: async () => '' });
const withCard = (items, services = { prometheus: { url: 'http://prom:9090/' }, homeassistant: { url: 'http://ha:8123', token: 't' } }) =>
    setConfig({ services, cards: [{ id: 'b', type: 'backups', items }, { id: 'x', type: 'graph' }] });

/** Answers each PromQL query from a map of query to series; unknown queries have no series. */
const promAnswers = (map) => fetch.mockImplementation(async (url) => {
    const query = decodeURIComponent(new URL(url).searchParams.get('query'));
    return answer(map[query] || []);
});

describe('backups service', () => {
    beforeEach(() => vi.stubGlobal('fetch', vi.fn()));
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.mocked(getEntityState).mockReset();
    });

    it('reads backups, then maintenance rows, with their type and section', () => {
        const rows = backupRows({
            items: [{ name: 'CT 300', type: 'Container', query: 'a' }],
            maintenance: [{ name: 'Datastore', used: 'u', total: 't' }, { name: 'GC', query: 'g' }],
        });
        expect(rows.map(r => [r.index, r.name, r.section, r.type])).toEqual([
            [0, 'CT 300', 'backups', 'Container'], [1, 'Datastore', 'maintenance', null], [2, 'GC', 'maintenance', null],
        ]);
    });

    it('reads rows from the card: ages, datastores and their thresholds, leaving out incomplete ones', () => {
        const rows = backupRows({
            items: [
                { name: 'CT 300', query: 'last{id="300"}', failed: 'exit', count: 'count', staleAfter: '12' },
                { name: 'HA', entity_id: 'sensor.last', attempted: 'sensor.attempt', next: 'sensor.next' },
                { name: 'Datastore', used: 'used', total: 'total', warnAbove: 70 },
                { name: 'Nothing' },
                { query: 'no_name' },
                { name: 'Bad entity', entity_id: 'not an entity' },
            ],
        });
        expect(rows).toHaveLength(3);
        expect(rows[0]).toMatchObject({ kind: 'age', source: 'prometheus', query: 'last{id="300"}', failed: 'exit', count: 'count', staleAfter: 12 });
        expect(rows[1]).toMatchObject({ source: 'homeassistant', entityId: 'sensor.last', attempted: 'sensor.attempt', next: 'sensor.next', staleAfter: 30 });
        expect(rows[2]).toMatchObject({ kind: 'usage', warnAbove: 70, failAbove: 95 });
    });

    it('lists the Home Assistant entities of backups cards for the live connection', () => {
        withCard([{ name: 'HA', entity_id: 'sensor.last', next: 'sensor.next' }, { name: 'P', query: 'q' }]);
        expect([...getBackupEntityIds()]).toEqual(['sensor.last', 'sensor.next']);
    });

    it('reads ages, failures, counts and datastores from Prometheus, running shared queries once', async () => {
        withCard([
            { name: 'CT 300', query: 'snap{id="300"}', count: 'count{id="300"}' },
            { name: 'Files', query: 'success{task="files"}', failed: 'exit{task="files"}' },
            { name: 'Files again', query: 'success{task="files"}', failed: 'exit{task="files"}' },
            { name: 'Exports', query: 'export' },
            { name: 'Datastore', used: 'used', total: 'total' },
        ]);
        promAnswers({
            'snap{id="300"}': [series(1796000000)],
            'count{id="300"}': [series(14)],
            'success{task="files"}': [series(1795990000)],
            'exit{task="files"}': [series(2)],
            export: [series(1795000000, { dir: 'a' }), series(1790000000, { dir: 'b' })],
            used: [series(4e11)],
            total: [series(1e12)],
        });
        const { rows } = await handleBackupsRequest({ card_id: 'b' });
        expect(rows[0]).toMatchObject({ name: 'CT 300', kind: 'age', last: 1796000000, failed: null, count: 14, staleAfter: 30 });
        expect(rows[1]).toMatchObject({ last: 1795990000, failed: true });
        expect(rows[3].last).toBe(1790000000);
        expect(rows[4]).toMatchObject({ kind: 'usage', used: 4e11, total: 1e12, warnAbove: 80 });
        expect(fetch).toHaveBeenCalledTimes(7);
    });

    it('says a backup without data yet has no time, rather than failing', async () => {
        withCard([{ name: 'Files', query: 'success{task="files"}', failed: 'exit{task="files"}' }]);
        promAnswers({});
        const { rows } = await handleBackupsRequest({ card_id: 'b' });
        expect(rows[0]).toMatchObject({ last: null, failed: null });
        expect(rows[0].error).toBeUndefined();
    });

    it('reads Home Assistant timestamps, and counts a newer attempt than the last success as failed after an hour', async () => {
        const now = Date.now();
        const iso = (ms) => new Date(ms).toISOString();
        const states = {
            'sensor.last': { state: iso(now - 10 * 3600e3) },
            'sensor.next': { state: iso(now + 8 * 3600e3) },
            'sensor.attempt': { state: iso(now - 9 * 3600e3) },
            'sensor.running': { state: iso(now - 60e3) },
            'sensor.gone': { state: 'unknown' },
        };
        vi.mocked(getEntityState).mockImplementation(async id => states[id] ?? null);
        withCard([
            { name: 'Failed', entity_id: 'sensor.last', attempted: 'sensor.attempt', next: 'sensor.next', staleAfter: 36 },
            { name: 'Running', entity_id: 'sensor.last', attempted: 'sensor.running' },
            { name: 'Gone', entity_id: 'sensor.gone' },
        ]);
        const { rows } = await handleBackupsRequest({ card_id: 'b' });
        expect(rows[0]).toMatchObject({ failed: true, staleAfter: 36 });
        expect(rows[0].last).toBeCloseTo((now - 10 * 3600e3) / 1000, 0);
        expect(rows[0].next).toBeCloseTo((now + 8 * 3600e3) / 1000, 0);
        expect(rows[1].failed).toBe(false);
        expect(rows[2]).toMatchObject({ last: null, failed: null });
        expect(fetch).not.toHaveBeenCalled();
    });

    it('keeps the other rows when one source fails', async () => {
        vi.mocked(getEntityState).mockResolvedValue({ state: new Date().toISOString() });
        withCard([{ name: 'P', query: 'q' }, { name: 'HA', entity_id: 'sensor.last' }]);
        fetch.mockResolvedValue({ ok: false, status: 503, text: async () => 'down' });
        const { rows } = await handleBackupsRequest({ card_id: 'b' });
        expect(rows[0].error).toBeTruthy();
        expect(rows[1].last).toBeGreaterThan(0);
    });

    it('says when Prometheus is not configured, and refuses other cards', async () => {
        vi.stubEnv('PROMETHEUS_URL', '');
        withCard([{ name: 'P', query: 'q' }], {});
        const { rows } = await handleBackupsRequest({ card_id: 'b' });
        expect(rows[0].error).toMatch(/not configured/);
        await expect(handleBackupsRequest({ card_id: 'x' })).rejects.toMatchObject({ status: 403 });
        vi.unstubAllEnvs();
    });

    it('simulates the rows in demo mode', () => {
        withCard([{ name: 'A', query: 'a', count: 'c' }, { name: 'D', used: 'u', total: 't' }]);
        const { rows } = demoBackupsRequest({ card_id: 'b' });
        expect(rows[0]).toMatchObject({ name: 'A', kind: 'age', count: 14 });
        expect(rows[1]).toMatchObject({ kind: 'usage', total: 1e12 });
        expect(() => demoBackupsRequest({ card_id: 'x' })).toThrow(expect.objectContaining({ status: 403 }));
    });
});
