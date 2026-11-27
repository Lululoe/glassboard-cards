// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import { setConfig } from 'glassboard-server/config.js';
import { demoPrinterRequest as printer, resetDemoPrinters } from './demoPrinter.js';
import { demoStorageRequest as storage } from './demoStorage.js';
import './testContext.js';

describe('demo mode', () => {
    beforeEach(() => resetDemoPrinters());

    it('simulates a printer for printer cards', async () => {
        setConfig({ demo: true, pages: [{ cards: [{ id: 'p', type: 'printer', printer: 'p2s' }, { id: 'x', type: 'graph' }] }] });
        const data = await printer({ endpoint: 'printer', card_id: 'p' });
        expect(data).toMatchObject({ name: 'P2S', status: 'running', progress: 51, light: 'on', controls: { pause: true } });
        expect(data.spools).toHaveLength(4);

        await printer({ endpoint: 'action', card_id: 'p', action: 'pause' });
        await printer({ endpoint: 'action', card_id: 'p', action: 'light_off' });
        expect(await printer({ endpoint: 'printer', card_id: 'p' })).toMatchObject({ status: 'pause', light: 'off' });
        await printer({ endpoint: 'action', card_id: 'p', action: 'stop' });
        expect((await printer({ endpoint: 'printer', card_id: 'p' })).status).toBe('idle');

        expect(() => printer({ endpoint: 'printer', card_id: 'x' })).toThrow(expect.objectContaining({ status: 403 }));
        expect(() => printer({ endpoint: 'action', card_id: 'p', action: 'explode' })).toThrow(expect.objectContaining({ status: 400 }));
    });

    it('simulates the volume of storage cards', () => {
        setConfig({
            demo: true,
            pages: [{ cards: [
                { id: 'pool', type: 'storage', source: 'prometheus', pool: 'tank' },
                { id: 'disk', type: 'storage', source: 'prometheus' },
                { id: 'ha', type: 'storage', source: 'homeassistant', total: 500, categories: [{ name: 'Media' }, { name: 'Other' }] },
                { id: 'x', type: 'graph' },
            ] }],
        });
        expect(storage({ card_id: 'pool' }).total).toBe(3720);
        expect(storage({ card_id: 'disk' }).total).toBe(64);
        expect(storage({ card_id: 'ha' })).toMatchObject({ total: 500, categories: [{ name: 'Media' }, { name: 'Other' }] });
        expect(() => storage({ card_id: 'x' })).toThrow(expect.objectContaining({ status: 403 }));
    });
});
