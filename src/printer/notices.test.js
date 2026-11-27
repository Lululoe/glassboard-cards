import { describe, it, expect } from 'vitest';
import { printerNotices } from './notices';

describe('3D Printer notices', () => {
    it('reports prints by their status, but not a finished print', () => {
        const base = { name: 'P2S', job: 'Benchy' };
        expect(printerNotices(null)).toEqual([]);
        expect(printerNotices({ ...base, status: 'running', progress: 62.4 }))
            .toEqual([{ level: 'activity', title: 'P2S: printing Benchy · 62 %' }]);
        expect(printerNotices({ ...base, status: 'failed', error: 'Nozzle clog' }))
            .toEqual([{ level: 'alert', title: 'P2S: Nozzle clog' }]);
        expect(printerNotices({ ...base, status: 'pause', stage: 'paused_filament_runout' }))
            .toEqual([{ level: 'alert', title: 'P2S: Filament ran out' }]);
        expect(printerNotices({ ...base, status: 'pause', stage: 'paused_user' }))
            .toEqual([{ level: 'todo', title: 'P2S: print paused' }]);
        expect(printerNotices({ ...base, status: 'finish', endTime: new Date().toISOString() })).toEqual([]);
        expect(printerNotices({ ...base, status: 'idle' })).toEqual([]);
    });
});
