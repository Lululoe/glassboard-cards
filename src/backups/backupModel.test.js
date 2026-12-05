import { describe, expect, it } from 'vitest';
import { backupRow, backupsModel, formatAge, formatBytes, formatIn, summary } from './backupModel';

const NOW = 1796000000;
const H = 3600;
const age = (hours, extra = {}) => ({ name: 'CT', kind: 'age', last: NOW - hours * H, failed: null, count: null, size: null, next: null, staleAfter: 30, ...extra });

describe('backup model', () => {
    it('formats ages, times left and sizes short', () => {
        expect(formatAge(20)).toBe('just now');
        expect(formatAge(25 * 60)).toBe('25 min ago');
        expect(formatAge(6 * H)).toBe('6 h ago');
        expect(formatAge(47 * H)).toBe('47 h ago');
        expect(formatAge(17 * 24 * H)).toBe('17 d ago');
        expect(formatIn(9 * H)).toBe('in 9 h');
        expect(formatIn(30)).toBe('in 1 min');
        expect(formatBytes(4.2e11)).toBe('420 GB');
        expect(formatBytes(1.2e12)).toBe('1.2 TB');
        expect(formatBytes(512)).toBe('512 B');
    });

    it('is ok within its threshold and stale after it', () => {
        expect(backupRow(age(6, { count: 14 }), NOW)).toMatchObject({ state: 'ok', value: '6 h ago', detail: '14 snapshots' });
        expect(backupRow(age(31), NOW)).toMatchObject({ state: 'stale', value: '31 h ago' });
        expect(backupRow(age(108 * 24, { staleAfter: 16 * 24 }), NOW)).toMatchObject({ state: 'stale', value: '108 d ago' });
    });

    it('fails on a failed last run, whatever its age, and is unknown without data', () => {
        expect(backupRow(age(2, { failed: true }), NOW)).toMatchObject({ state: 'failed', detail: 'Last run failed' });
        expect(backupRow(age(0, { last: null }), NOW)).toMatchObject({ state: 'unknown', value: '–', detail: 'No backup yet' });
        expect(backupRow(age(0, { last: null, failed: true }), NOW)).toMatchObject({ state: 'failed' });
        expect(backupRow({ name: 'X', kind: 'age', error: 'Prometheus is unreachable' }, NOW)).toMatchObject({ state: 'unknown', detail: 'Prometheus is unreachable' });
    });

    it('shows the next run and the size', () => {
        expect(backupRow(age(10, { next: NOW + 8 * H, size: 3.4e9 }), NOW).detail).toBe('3.4 GB · next in 8 h');
    });

    it('warns about a datastore filling up', () => {
        const store = (used) => ({ name: 'Datastore', kind: 'usage', used, total: 1e12, warnAbove: 80, failAbove: 95 });
        expect(backupRow(store(5.8e11), NOW)).toMatchObject({ state: 'ok', value: '58 %', detail: '420 GB free of 1.0 TB' });
        expect(backupRow(store(8.5e11), NOW).state).toBe('warn');
        expect(backupRow(store(9.7e11), NOW).state).toBe('failed');
        expect(backupRow({ ...store(null), total: null }, NOW).state).toBe('unknown');
    });

    it('takes the worst row for the card and sums it up', () => {
        const model = (rows) => backupsModel({ rows }, NOW);
        expect(model([age(1), age(2)]).worst).toBe('ok');
        expect(summary(model([age(1), age(2)]))).toBe('2/2 backups healthy');
        expect(model([age(1), age(1, { last: null })]).worst).toBe('unknown');
        expect(summary(model([age(1), age(1, { last: null })]))).toBe('1/2 backups healthy');
        expect(model([age(40), age(1, { last: null })]).worst).toBe('stale');
        expect(summary(model([age(40), age(50), age(1)]))).toBe('1/3 backups healthy');
        expect(summary(model([age(1)]))).toBe('1/1 backup healthy');
        const failed = model([age(40), age(1, { failed: true })]);
        expect(failed.worst).toBe('failed');
        expect(summary(failed)).toBe('0/2 backups healthy');
        expect(failed.counts).toMatchObject({ stale: 1, failed: 1, ok: 0 });
        expect(backupsModel(undefined, NOW).worst).toBe('unknown');
    });

    it('keeps maintenance rows apart, out of the healthy count, with the datastore for the header', () => {
        const store = { name: 'PBS datastore', kind: 'usage', section: 'maintenance', used: 3e11, total: 1e12, warnAbove: 80, failAbove: 95 };
        const gc = age(300, { name: 'GC', section: 'maintenance', staleAfter: 192 });
        const m = backupsModel({ rows: [age(1, { type: 'Container' }), gc, store] }, NOW, true);
        expect(m.backups.map(r => r.name)).toEqual(['CT']);
        expect(m.maintenance.map(r => r.name)).toEqual(['GC', 'PBS datastore']);
        expect(m.datastore).toMatchObject({ name: 'PBS datastore', value: '30 %', percent: 30 });
        expect(summary(m)).toBe('1/1 backup healthy');
        expect(m.worst).toBe('stale');
        expect(m.backups[0].detail).toBe('Container');
    });

    it('puts the type of backup before its details', () => {
        expect(backupRow(age(6, { type: 'Export', count: 3 }), NOW).detail).toBe('Export · 3 snapshots');
        expect(backupRow(age(0, { type: 'File system', last: null }), NOW).detail).toBe('File system · No backup yet');
    });

    it('moves rows that need a look to the top, worst first, keeping the order otherwise', () => {
        const rows = [age(1, { name: 'a' }), age(40, { name: 'b' }), age(1, { name: 'c', failed: true }), age(50, { name: 'd' })];
        expect(backupsModel({ rows }, NOW, true).rows.map(r => r.name)).toEqual(['c', 'b', 'd', 'a']);
        expect(backupsModel({ rows }, NOW).rows.map(r => r.name)).toEqual(['a', 'b', 'c', 'd']);
    });
});
