import { HttpError } from './glassboard.js';
import { printerOf } from './printer.js';

const DEMO_PRINT_MINUTES = 516;
const DEMO_SPOOLS = [['#AF7933FF', 'Generic PLA'], ['#2850E0FF', 'Generic PLA Silk'], ['#FFFFFFFF', 'Generic PLA'], ['#161616FF', 'Generic PLA']];
const printerStore = new Map();

/** The simulated state of a printer: its print moves on as time passes. */
function printerState(cardId) {
    if (!printerStore.has(cardId)) {
        printerStore.set(cardId, { status: 'running', light: 'on', startedAt: Date.now() - DEMO_PRINT_MINUTES * 0.51 * 60000 });
    }
    const p = printerStore.get(cardId);
    if (p.status === 'running' && Date.now() - p.startedAt >= DEMO_PRINT_MINUTES * 60000) p.status = 'finish';
    return p;
}

/** Simulates a printer card's printer. */
function demoPrinter(params) {
    const settings = printerOf(params.card_id);
    const p = printerState(params.card_id);
    const printing = p.status === 'running' || p.status === 'pause';
    const progress = Math.min(100, (Date.now() - p.startedAt) / (DEMO_PRINT_MINUTES * 60000) * 100);
    const left = DEMO_PRINT_MINUTES * (1 - progress / 100);
    return {
        name: settings.name || settings.printer.toUpperCase(),
        status: p.status,
        stage: p.status === 'running' ? 'printing' : 'idle',
        job: 'Omega Headphone Holder - Wood Look',
        progress: Math.round(progress),
        layer: Math.round(progress / 100 * 451),
        totalLayers: 451,
        remaining: Math.round(left),
        endTime: new Date(Date.now() + left * 60000).toISOString(),
        changedAt: new Date().toISOString(),
        weight: 186.42,
        length: 62.5,
        error: null,
        nozzle: { value: printing ? 220 : 26, target: printing ? 220 : 0 },
        bed: { value: printing ? 55 : 20, target: printing ? 55 : 0 },
        chamber: printing ? 38 : 24,
        humidity: 43,
        spools: DEMO_SPOOLS.map(([color, name], i) => ({
            entity_id: `sensor.${settings.ams || 'ams'}_tray_${i + 1}`,
            slot: `AMS Tray ${i + 1}`,
            name,
            color,
            active: printing && i === 0,
            empty: false,
        })),
        controls: { pause: true, resume: true, stop: true },
        light: p.light,
    };
}

/** Simulates pausing, resuming and stopping a print, and the chamber light. */
function demoPrinterAction(params) {
    printerOf(params.card_id);
    const p = printerState(params.card_id);
    const changes = {
        pause: { status: 'pause' },
        resume: { status: 'running' },
        stop: { status: 'idle' },
        light_on: { light: 'on' },
        light_off: { light: 'off' },
    };
    if (!Object.hasOwn(changes, String(params.action))) throw new HttpError(400, `Unknown printer action: ${params.action}`);
    Object.assign(p, changes[params.action]);
    return [];
}

/**
 * The 3D printer card's requests in demo mode, like handlePrinterRequest.
 * @param {Object} params - Request parameters.
 * @returns {Object} The simulated response.
 */
export function demoPrinterRequest(params) {
    if (params.endpoint === 'printer') return demoPrinter(params);
    if (params.endpoint === 'action') return demoPrinterAction(params);
    throw new HttpError(400, `Unknown printer endpoint: ${params.endpoint}`);
}

/** Forgets the simulated printers. Intended for tests. */
export function resetDemoPrinters() {
    printerStore.clear();
}
