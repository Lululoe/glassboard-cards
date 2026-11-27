/**
 * What the 3D Printer card reports to the sidebar through `useCardNotice`: a plain function from
 * the data the card already shows to its notices, so the rules can be tested without rendering it.
 * It returns a list, which is empty when there is nothing to tell.
 */
import { statusInfo, stageText } from './printerModel';

/**
 * 3D Printer: a print that failed or stopped on an error, one that is paused, and one that is
 * running. A finished print isn't reported: the printer stays "finished" until the next print,
 * so the notice would never go away.
 * @param {Object|null} printer - The printer, as the card loads it.
 * @returns {Array<Object>} The notices.
 */
export function printerNotices(printer) {
    if (!printer) return [];
    const { kind } = statusInfo(printer.status);
    const name = printer.name || 'Printer';
    const job = printer.job ? ` ${printer.job}` : '';
    // Pauses the printer makes itself, such as running out of filament, need a hand
    const stoppedByPrinter = kind === 'paused' && /^paused_/.test(printer.stage || '') && printer.stage !== 'paused_user';
    if (kind === 'failed' || stoppedByPrinter || (printer.error && kind !== 'idle' && kind !== 'finished')) {
        const reason = printer.error || stageText(printer.stage) || (kind === 'failed' ? 'Print failed' : '');
        return [{ level: 'alert', title: `${name}: ${reason || 'Print stopped'}` }];
    }
    if (kind === 'paused') return [{ level: 'todo', title: `${name}: print paused` }];
    if (kind === 'running') {
        const progress = Number.isFinite(printer.progress) ? ` · ${Math.round(printer.progress)} %` : '';
        return [{ level: 'activity', title: `${name}: printing${job}${progress}` }];
    }
    return [];
}
