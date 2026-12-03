import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StorageEditor from './StorageEditor';
import { getCardInfo } from '../testCards';

const callService = vi.fn();
vi.mock('@glassboard/sdk', async importOriginal => ({ ...(await importOriginal()), callService: (...args) => callService(...args) }));

/** Picks an entity the way a person does: opens the picker, types the id and presses Enter. */
function pickEntity(trigger, label, entityId) {
    fireEvent.click(trigger);
    const search = screen.getByRole('combobox', { name: `Search ${label}` });
    fireEvent.change(search, { target: { value: entityId } });
    fireEvent.keyDown(search, { key: 'Enter' });
}

describe('Storage editor', () => {
    beforeEach(() => {
        callService.mockReset();
        callService.mockResolvedValue({
            pools: ['tank'],
            targets: [{ target: 'docker-node-01', mounts: ['/', '/data'] }, { target: 'media', mounts: ['/'] }],
        });
    });

    it('is the storage card editor', () => {
        expect(getCardInfo('storage').Editor).toBe(StorageEditor);
    });

    it('picks the bar and the source', () => {
        const onChange = vi.fn();
        render(<StorageEditor config={{ type: 'storage' }} onChange={onChange} />);
        fireEvent.click(screen.getByRole('radio', { name: 'Solid' }));
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ bar: 'solid' }));
        fireEvent.click(screen.getByRole('radio', { name: 'Prometheus' }));
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ source: 'prometheus' }));
    });

    it('offers the pools and filesystems Prometheus knows', async () => {
        const onChange = vi.fn();
        const { rerender } = render(<StorageEditor config={{ source: 'prometheus' }} onChange={onChange} />);
        const pool = await screen.findByRole('combobox', { name: 'ZFS pool' });
        expect(callService).toHaveBeenCalledWith('storage', { endpoint: 'options' });
        expect([...pool.options].map(o => o.text)).toEqual(['None', 'tank']);
        fireEvent.change(screen.getByLabelText('Filesystem target'), { target: { value: 'docker-node-01' } });
        expect(onChange).toHaveBeenLastCalledWith({ source: 'prometheus', target: 'docker-node-01' });

        rerender(<StorageEditor config={{ source: 'prometheus', target: 'docker-node-01' }} onChange={onChange} />);
        const mount = screen.getByLabelText('Mount');
        expect(mount.value).toBe('/');
        fireEvent.change(mount, { target: { value: '/data' } });
        expect(onChange).toHaveBeenLastCalledWith({ source: 'prometheus', target: 'docker-node-01', mount: '/data' });

        rerender(<StorageEditor config={{ source: 'prometheus', pool: 'gone' }} onChange={onChange} />);
        expect(screen.getByLabelText('ZFS pool')).toHaveDisplayValue('gone (not found)');
        expect(screen.queryByLabelText('Filesystem target')).toBeNull();
    });

    it('falls back to text fields when Prometheus can’t be asked', async () => {
        callService.mockRejectedValue(new Error('down'));
        render(<StorageEditor config={{ source: 'prometheus' }} onChange={vi.fn()} />);
        expect(await screen.findByText(/Couldn’t load the pools/)).toBeInTheDocument();
        expect(screen.getByLabelText('ZFS pool').tagName).toBe('INPUT');
    });

    it('picks Home Assistant entities and a fixed size', () => {
        const onChange = vi.fn();
        const { rerender } = render(<StorageEditor config={{ source: 'homeassistant' }} onChange={onChange} />);
        expect(callService).not.toHaveBeenCalled();
        pickEntity(screen.getByLabelText('Size entity'), 'Size entity', 'sensor.nas_size');
        expect(onChange).toHaveBeenLastCalledWith({ source: 'homeassistant', total: 'sensor.nas_size' });

        rerender(<StorageEditor config={{ source: 'homeassistant', total: 'sensor.nas_size' }} onChange={onChange} />);
        fireEvent.click(screen.getByRole('radio', { name: 'Fixed size' }));
        expect(onChange).toHaveBeenLastCalledWith({ source: 'homeassistant' });
        fireEvent.change(screen.getByLabelText('Size in GB'), { target: { value: '4000' } });
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ total: 4000 }));
    });

    it('edits categories with entity pickers and a color dropdown', () => {
        const onChange = vi.fn();
        render(<StorageEditor config={{ source: 'homeassistant', categories: [{ name: 'Media', entities: 'sensor.a, sensor.b' }] }} onChange={onChange} />);
        expect(screen.getByText('2 entities')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: /Media/, expanded: false }));
        expect(screen.getByText('sensor.a')).toBeInTheDocument();

        const color = screen.getByLabelText('Color');
        expect([...color.options].map(o => o.text)).toContain('Teal');
        fireEvent.change(color, { target: { value: 'teal' } });
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
            categories: [{ name: 'Media', entities: 'sensor.a, sensor.b', color: 'teal' }],
        }));

        pickEntity(screen.getByLabelText('Entities', { selector: 'button' }), 'Entities', 'sensor.c');
        expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({
            categories: [{ name: 'Media', entities: ['sensor.a', 'sensor.b', 'sensor.c'] }],
        }));
    });
});
