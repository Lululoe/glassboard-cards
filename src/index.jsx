import PrinterCard from './printer/PrinterCard';
import PrinterEditor from './printer/PrinterEditor';
import StorageCard from './storage/StorageCard';
import StorageEditor from './storage/StorageEditor';
import ServerStatsCard from './serverstats/ServerStatsCard';
import ServerStatsEditor from './serverstats/ServerStatsEditor';
import LitterboxCard from './litterbox/LitterboxCard';
import LitterboxEditor from './litterbox/LitterboxEditor';
import BackupsCard from './backups/BackupsCard';
import BackupsEditor from './backups/BackupsEditor';
import MealieCard from './mealie/MealieCard';
import MealieEditor from './mealie/MealieEditor';

/**
 * Glassboard Cards: the 3D printer, storage, server stats, litter box, backups and Mealie cards.
 * @type {{id: string, name: string, register: (api: {registerCard: Function}) => void}}
 */
const plugin = {
    id: 'glassboard-cards',
    name: 'Glassboard Cards',
    register(api) {
        api.registerCard('printer', {
            Component: PrinterCard,
            headerIcon: true,
            name: '3D Printer',
            description: 'Progress, temperatures, spools and controls of a Bambu Lab printer',
            icon: 'mdi:printer-3d-nozzle',
            sizes: ['half', '1'],
            defaults: { printer: '' },
            Editor: PrinterEditor,
        });
        api.registerCard('storage', {
            Component: StorageCard,
            headerIcon: true,
            name: 'Storage',
            description: 'How full a volume is and what takes the space',
            icon: 'lu-HardDrive',
            sizes: ['half', '1', '2', '3'],
            defaults: { colSpan: 2 },
            Editor: StorageEditor,
        });
        api.registerCard('promstats', {
            Component: ServerStatsCard,
            headerIcon: true,
            name: 'Server Stats (Prometheus)',
            description: 'CPU, memory, storage, network and temperature of a host, from Prometheus',
            icon: 'lu-Gauge',
            defaults: { colSpan: 2, instance: '', sensors: ['cpu', 'ram', 'storage', 'network', 'temp'] },
            Editor: ServerStatsEditor,
        });
        api.registerCard('litterbox', {
            Component: LitterboxCard,
            headerIcon: true,
            name: 'Litter box',
            description: 'Waste drawer, litter level, visits and weight of each cat',
            icon: 'mdi:cat',
            sizes: ['quarter', 'half', '1'],
            defaults: { entity_id: '' },
            Editor: LitterboxEditor,
        });
        api.registerCard('backups', {
            Component: BackupsCard,
            headerIcon: true,
            rows: true,
            name: 'Backups',
            description: 'How old the last good backup of each source is, and whether it failed',
            icon: 'lu-DatabaseBackup',
            sizes: ['1', '2', '3'],
            defaults: { items: [] },
            Editor: BackupsEditor,
        });
        api.registerCard('mealie', {
            Component: MealieCard,
            Editor: MealieEditor,
            headerIcon: true,
            name: 'Mealie',
            description: 'Meal plan and recipes by category, with pictures of the dishes',
            icon: 'sh-mealie',
            sizes: ['1', '2', '3'],
            rows: true,
            defaults: { colSpan: 2 },
        });
    },
};

export default plugin;
