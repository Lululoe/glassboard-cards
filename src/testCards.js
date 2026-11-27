import plugin from './index';

/** The card types the plugin registers, for tests. */
const cards = {};
plugin.register({ registerCard: (type, info) => { cards[type] = info; } });

/**
 * A registered card type's settings.
 * @param {string} type - The card type.
 * @returns {Object|undefined} What the plugin registered.
 */
export const getCardInfo = type => cards[type];

/**
 * A registered card type's component.
 * @param {string} type - The card type.
 * @returns {Function|undefined} The component.
 */
export const getCardComponent = type => cards[type]?.Component;
