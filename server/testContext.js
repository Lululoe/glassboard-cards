// Sets the plugin up on a Glassboard checkout's real plugin context, as the server does; the
// tests then run the services against its config and Home Assistant client.
import { createPluginContext } from 'glassboard-server/plugins/context.js';
import { setup } from './index.js';

setup(createPluginContext('glassboard-cards'));
