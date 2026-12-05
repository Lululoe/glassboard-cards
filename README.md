# Glassboard Cards

Six cards for [Glassboard](https://github.com/Lululoe/glassboard), as one plugin:

- **3D Printer** (`printer`): progress, temperatures, spools and controls of a Bambu Lab printer
- **Storage** (`storage`): how full a volume is and what takes the space, from Prometheus or Home Assistant
- **Server Stats** (`promstats`): CPU, memory, storage, network and temperature of a host, from Prometheus
- **Litter box** (`litterbox`): waste drawer, litter level, visits and weight of each cat, for a Litter-Robot
- **Backups** (`backups`): how old the last good backup of each source is and whether it failed, from Prometheus or Home Assistant
- **Mealie** (`mealie`): the meal plan and recipes by category from Mealie, with pictures of the dishes

The printer, storage and litter box cards used to be built into Glassboard. Dashboards that have these cards keep their settings: once the plugin is
installed, the cards show again as before.

## Installing

In Glassboard, open **Settings → Plugins → Add Plugin** and enter `Lululoe/glassboard-cards` (installing from the settings
window needs `editable: true` and `plugins.install: true` in `config.yaml`, see Glassboard's
[Plugins](https://github.com/Lululoe/glassboard/blob/main/docs/PLUGINS.md) page).

Or copy the plugin into Glassboard's plugins folder yourself, as `plugins/glassboard-cards/` with `plugin.json`,
`server.js` and `dist/`, and restart Glassboard.

Needs Glassboard 2.0.0 or newer.

## Cards

### 3D Printer (`printer`)
A printer from the [Bambu Lab integration](https://github.com/greghesp/ha-bambulab): progress, time left, nozzle, bed and
chamber temperatures and the loaded spools by colour, with the one in use ringed. Half height or one wide.

The progress bar stays in place while nothing is printing, empty and grey.

#### Configuration
| Option | Type | Description |
|--------|------|-------------|
| `printer` | string | Required. The start of the printer's entity ids: `p2s` for `sensor.p2s_print_status`. |
| `name` | string | Name to show. Defaults to the printer's name in Home Assistant. |
| `ams` | string | The start of the AMS's entity ids. Defaults to `ams`, for `sensor.ams_tray_1`. |
| `trays` | array | Spool entities to show instead, for example with several AMS units. |

Without `trays`, the card shows the AMS's four trays, and the external spool while something is loaded on it.

**Buttons**: pause or resume (`button.<printer>_pause`, `_resume`) and stop (`_stop`) show during a print, and stopping asks
for a second tap. The chamber light (`light.<printer>_chamber_light`) always shows. A button whose entity is missing or
unavailable in Home Assistant stays hidden.

#### Example
```yaml
- id: printer
  type: printer
  printer: p2s
```

### Storage (`storage`)
How full a volume is and what takes the space. The header shows the volume and the percentage used; below are a bar
with a block per category, as wide as its share, followed by the free space, and a list of the categories with their
share. Half height keeps the bar and a line about the free space. Supports half height and one, two and three columns.
On a narrow screen the list drops to fewer columns, and the categories that no longer fit join "Other".

The sizes come from `source`: `prometheus` reads the storage scanner's metrics (see
[docs/STORAGE_DATA_SOURCE.md](docs/STORAGE_DATA_SOURCE.md)) or your own queries, and `homeassistant` adds up entities per
category. Until a source is set the card shows sample data as a preview. A card with a source says when it can't load
its data instead of showing sample data. It polls once a minute.

`bar: dots` (default) draws the bar as a matrix of dots: each category is a tinted block with a soft glow and lit,
partly twinkling dots, which glow most in Neon, are flat in Material and square in Terminal. `bar: solid` draws flat
blocks like the Graph card's bars, which name the categories that have room for it at two and three columns.
Categories take the Graph card's colors, in the same order. Text on solid blocks is white in dark mode.

Pointing at a block or a list row highlights the category in both: its block lights up (more lit dots in `dots`), the
other blocks fade, its row is highlighted and the header shows its name, size and description (or share of the disk).
Rows can also be reached with the keyboard.

#### Configuration
| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `bar` | string | `dots` | `dots` or `solid`. |
| `title` | string | `Storage` | Name of the volume. |
| `staleAfter` | number | `1560` (26 h) | Minutes after which the data counts as stale; the header then says when it was last updated. `0` turns this off. |
| `source` | string | | `prometheus` or `homeassistant`. |
| `rest` | string | `Other` | Name of the category for the used space the categories leave out (`Snapshots & other` for a pool). |

**Prometheus** (`source: prometheus`). The URL is `services.prometheus.url` or the `PROMETHEUS_URL` environment variable.
Values are bytes, shown in GB.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `pool` | string | | A ZFS pool: its size, allocated space, the `zfs_*` content categories and the content scan time. |
| `target` | string | | Or a guest's filesystem (`docker-node-01`): its size, used space and content categories. |
| `mount` | string | `/` | The filesystem's mount point, with `target`. |
| `queries` | object | | Your own PromQL, overriding the above: `total`, `categories` (one series per category), `used` (optional), `updated` (optional, Unix seconds) and `label`, the label that names a category (`category`). |
| `names` | object | | Names of category labels, such as `zfs_media: Films`. The scanner's labels have names already. |

**Home Assistant** (`source: homeassistant`). Sizes convert from the entity's unit (B, kB, MB, GB, TB, KiB, MiB, GiB,
TiB…) to GB; entities without a unit count as GB. Unavailable entities are left out.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `total` | string/number | sum of the categories | An entity with the volume's size (or several, comma separated, added up) or a size in GB. |
| `used` | string | | Optional entity with the used space; what the categories leave out of it shows as `rest`. |
| `unit` | string | | A unit for every entity, overriding theirs. |
| `categories` | array | | `name`, `entities` (a list, or ids separated by commas, added up; `entity` for one), and optionally `color`, `description` and `unit`. `color` is a name as in the Graph card (`blue`, `orange`, `green`, `purple`, `teal`, `pink`, `yellow`, `red`, `indigo`, plus `cyan` and `gray`) or any CSS color; `description` shows while the category is pointed at. |

#### Example
```yaml
- id: tank
  type: storage
  title: tank
  source: prometheus
  pool: tank

- id: nas
  type: storage
  title: NAS
  bar: solid
  source: homeassistant
  total: sensor.nas_volume_1_size
  used: sensor.nas_volume_1_used
  categories:
    - name: Media
      entities: [sensor.movies_size, sensor.shows_size]
    - name: Backups
      entity: sensor.backups_size
      color: green
```

### Server Stats (`promstats`)
A host's CPU load, RAM, storage, network traffic and CPU temperature, from the
[node exporter](https://github.com/prometheus/node_exporter) metrics in Prometheus: the Prometheus version of
Glassboard's built-in Server Stats card (`serverstats`, which reads Glances), with the same rows and look. The header
shows the host's name and its uptime. The temperature row has bars of the last ten minutes. It polls every 15 seconds.

The URL is `services.prometheus.url` or the `PROMETHEUS_URL` environment variable, as for the Storage card. The card
reports a host above 85 °C or with nearly full storage to the sidebar.

#### Configuration
| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `instance` | string | required | The host's `instance` label in Prometheus, such as `docker-node-01`. |
| `name` | string | the instance | Name to show. |
| `mount` | string | `/` | The mount point of the filesystem the storage row shows. |
| `interfaces` | string | | A regex of the network interfaces to add up. By default all but loopback, bridges and virtual ones (`veth`, `docker`, `vmbr`, Proxmox' `fw*`…). |
| `sensors` | array | all | The rows: `cpu`, `ram`, `storage`, `network`, `temp`. `data.sensors`, as the built-in card has it, works too. |

RAM used is total minus available; storage used is size minus what is available to users. The temperature is the CPU
package sensor, else the hottest core, else a CPU thermal zone. A row without data in Prometheus says so.

#### Example
```yaml
- id: pve
  type: promstats
  instance: pve-01
  name: Proxmox
  sensors: [cpu, ram, storage, temp]
```

### Litter Box (`litterbox`)
A self-cleaning litter box such as a Litter-Robot (through Home Assistant's Litter-Robot integration), with the
visits and weight of each cat. Every entity besides `entity_id` is optional; what has no entity is left out.

- **Quarter**: the waste drawer as a ring, which starts a clean cycle when tapped; the rest of the tile opens the details.
- **Half**: visits today, the weight of the cat weighed last and the last visit, with the waste drawer and litter levels.
- **Full** (a whole tile): the same, plus one timeline of today's visits for each cat with a visits sensor.

The button in the header starts a clean cycle, and tapping the title opens the details: charts of today's visits, the
visits of the last 7 days and each cat's weight over 30 days, beside the levels, the cats, the settings (clean delay,
globe light, panel lock, sleep times), firmware and the **Clean now** and **Reset** buttons (Reset asks for a second
tap). Visits and weights come from the history of the cats' sensors.

#### Configuration
| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `entity_id` | string | required | The litter box's `vacuum` entity. Clean now calls `vacuum.start` on it. |
| `name` | string | from Home Assistant | Display name. |
| `status` | string | | Status code sensor (`rdy`, `ccp`, `dfs`, …), shown as text. Without it, the vacuum's state is shown. |
| `waste` | string | | Waste drawer sensor, in %. |
| `litter` | string | | Litter level sensor, in %. |
| `last_seen` | string | | Last seen timestamp sensor. |
| `hopper` | string | | Litter hopper status sensor. |
| `reset` | string | | `button` that resets the drawer level after emptying it. |
| `clean_delay` | string | | `select` of the clean cycle wait time, in minutes. |
| `globe_light` | string | | `select` of the globe light. |
| `panel_lock` | string | | `switch` of the panel lockout. |
| `sleep_start`, `sleep_end` | string | | Sleep mode start and end time sensors. |
| `firmware` | string | | `update` entity of the firmware. |
| `cats` | array | `[]` | Up to 6 cats as `{ name, weight, visits, color }`: a weight sensor, a sensor of today's visits, and an optional color. |

In the card settings, choosing a Litter-Robot's vacuum entity (`vacuum.<name>_litter_box`) fills in the other
entities of the integration. Only entities on the card can be read or changed through the API.

#### Example
```yaml
- id: litter_box
  type: litterbox
  entity_id: vacuum.litter_robot_4_litter_box
  status: sensor.litter_robot_4_status_code
  waste: sensor.litter_robot_4_waste_drawer
  litter: sensor.litter_robot_4_litter_level
  reset: button.litter_robot_4_reset
  clean_delay: select.litter_robot_4_clean_cycle_wait_time_minutes
  cats:
    - name: Pepper
      weight: sensor.pepper_weight
      visits: sensor.pepper_visits_today
    - name: Teddy
      weight: sensor.teddy_weight
      visits: sensor.teddy_visits_today
```

### Backups (`backups`)
One row per backup: its name, how long ago the last good backup was (`6 h ago`) and its state, with its type, snapshot
count, size or next run under the name (`Container · 38 snapshots`). The header says how many backups are healthy
(`9/11 backups healthy`) and how full the first datastore is. Rows that aren't backups themselves, such as the datastore
and garbage collection, go in `maintenance`: they show in their own section below and don't count toward healthy.

| State | When |
|-------|------|
| OK | The last good backup is newer than `staleAfter`. |
| Stale | It is older. A datastore above `warnAbove` percent shows **Filling up**, as orange as Stale. |
| Failed | The last run failed (`failed` or `attempted`), whatever the age, or a datastore is above `failAbove` percent. |
| Unknown | No data yet, for example before the first run, or its source can't be reached. Never counts as failed. |

Rows that need a look come first in their section, worst first, so they show without scrolling. At two and three columns wide the rows
flow into as many columns. The card polls once a minute; ages count up in between.

#### Configuration
| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | `Backups` | Title of the card. |
| `problemsFirst` | boolean | `true` | `false` keeps the rows in the order of `items`. |
| `items` | array | | The backups, see below. |
| `maintenance` | array | | Rows about the storage and upkeep around the backups, in the same format, shown in their own section. |
| `maintenanceTitle` | string | `Maintenance` | Title of that section. |
| `rowSpan` | number | `1` | Rows tall, 1 to 3. |

Each item has a `name` and one of these sources. PromQL comes from the card's settings only; the URL is
`services.prometheus.url` or the `PROMETHEUS_URL` environment variable.

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `query` | string | | PromQL with the time of the last good backup in Unix seconds. With several series, the oldest counts. |
| `entity_id` | string | | Or a Home Assistant timestamp entity with that time. |
| `staleAfter` | number | `30` | Hours after which the backup is stale. |
| `failed` | string | | PromQL whose series are non-zero when the last run failed, such as an exit code. |
| `attempted` | string | | With `entity_id`: a timestamp entity of the last attempt. An attempt newer than the last success, and more than an hour old, counts as failed. |
| `next` | string | | With `entity_id`: a timestamp entity of the next run, shown as `next in 9 h`. |
| `count` | string | | PromQL with the number of snapshots. |
| `size` | string | | PromQL with the size in bytes. |
| `type` | string | | What kind of backup it is, shown before the details, such as `Container`, `File system` or `Export`. |
| `icon` | string | | An icon before the name. |

A datastore row has `used` and `total` instead (PromQL, in bytes), and shows how full it is:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `used`, `total` | string | | PromQL with the used and total bytes. |
| `warnAbove` | number | `80` | Percent above which it shows Filling up. |
| `failAbove` | number | `95` | Percent above which it counts as failed. |

#### Example
```yaml
- id: backups
  type: backups
  colSpan: 3
  items:
    - name: docker-node-01
      type: Container
      query: pbs_snapshot_last_timestamp_seconds{backup_type="ct", backup_id="300"}
      count: pbs_snapshot_count{backup_type="ct", backup_id="300"}
    - name: Photos
      type: File system
      query: pbs_backup_last_success_timestamp_seconds{task="files"}
      failed: pbs_backup_last_exit_code{task="files"}
    - name: Home Assistant
      type: System backup
      entity_id: sensor.backup_last_successful_automatic_backup
      attempted: sensor.backup_last_attempted_automatic_backup
      next: sensor.backup_next_scheduled_automatic_backup
      staleAfter: 36
  maintenance:
    - name: PBS datastore
      used: pbs_datastore_used_bytes
      total: pbs_datastore_total_bytes
    - name: PBS garbage collection
      query: pbs_backup_last_success_timestamp_seconds{task="gc"}
      staleAfter: 192
```

### Mealie (`mealie`)
Shows the meal plan from [Mealie](https://mealie.io) as a row of days with a picture of every dish, like a guide of
upcoming episodes, or recipes by category. The header counts Mealie's recipes, categories and tags, and the meals
planned. Every picture opens its recipe in Mealie, and the card's title opens your recipes in Mealie (or `link`). The button in the header switches between the meal plan and the
recipes; days with nothing planned show as an empty place.

Set the address and API key in `services.yaml` (or `MEALIE_URL` and `MEALIE_API_KEY`). Create the key in Mealie under
**Profile → API Tokens**. The dashboard's server loads the pictures, so the browser doesn't need to reach Mealie. Works with Mealie 1.x, 2.x
and 3.x.

```yaml
services:
  mealie:
    url: http://mealie:9000
    apiKey: your-api-token
    publicUrl: https://mealie.example.com # optional, where recipes open
```

#### Configuration
| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `view` | string | `plan` | What the card shows first: `plan` or `recipes`. |
| `days` | number | `7` | Days of the meal plan, from today (at most 31). |
| `meals` | string[] | all | Meals to show, such as `[dinner]`: `breakfast`, `lunch`, `dinner`, `side`, `snack`, `drink`, `dessert`. |
| `categories` | string[] | all | Categories offered in the recipes view, by name or slug, in this order. |
| `category` | string | first | Slug of the category shown first. |
| `order` | string | `random` | Order of recipes: `random` (the same all day), `recent`, `rating`, `name` or `made`. |
| `limit` | number | `12` | Recipes shown of a category (at most 30). |
| `url` | string | `services.mealie.url` | Mealie's address, for a card that reads another instance. The API key always comes from `services.yaml`. |
| `link` | string | your recipes in Mealie | Where clicking the card's title opens, such as `https://mealie.example.com/g/home/shopping-lists`. |
| `publicUrl` | string | `url` | Where recipes and the header open, when the browser reaches Mealie under another address. |
| `group` | string | your group | Group slug in recipe links (`/g/<group>/r/<recipe>`). Read from Mealie when not set. |
| `title` | string | `Mealie` | The card's title. |

The card can be one to three columns wide and one to three rows tall. Two or more columns wide it shows posters, which
grow with its height; one column wide it lists the days and recipes one under the other, with a small picture beside
each name, and scrolls down.

#### Example
```yaml
- id: dinners
  type: mealie
  colSpan: 3
  title: Dinners
  meals: [dinner]
  days: 10
  categories: [Dinner, Vegetarian, Dessert]
```

## Server API

The cards' data comes from five services of the plugin, called like Glassboard's own (`POST /api`). What a
service reads always comes from the card's settings in the dashboard, never from the request.

### `printer`
The 3D printer card's printer, through Home Assistant (`503` if it isn't configured).
- **Load a printer card**: `{ "service": "printer", "endpoint": "printer", "card_id": "printer" }` returns
  `{ "name", "status", "stage", "job", "progress", "layer", "totalLayers", "remaining", "endTime", "changedAt", "weight", "length", "error", "nozzle": { "value", "target" }, "bed": { "value", "target" }, "chamber", "humidity", "spools": [{ "entity_id", "slot", "name", "color", "active", "empty" }], "controls": { "pause", "resume", "stop" }, "light" }`.
  `remaining` is in minutes, `controls` says which buttons exist, and `light` is `null` without a chamber light.
- **Control a printer**: `{ "service": "printer", "endpoint": "action", "card_id": "printer", "action": "pause" }`.
  `action` is `pause`, `resume`, `stop`, `light_on` or `light_off`; `403` for other cards, `409` if the printer has no such button.

### `storage`
- **Parameters**:
  - `card_id` (string): Id of a `storage` card with a `source`. What to read (Prometheus queries or Home Assistant
    entities) comes from that card's config, never from the request.
  - `endpoint` (string, optional): `options` returns instead what the storage scanner reports to Prometheus, for the
    editor's dropdowns: `{ "pools": ["tank"], "targets": [{ "target": "docker-node-01", "mounts": ["/"] }] }`.
- **Response** (sizes in GB, `updated` in Unix seconds when the source reports it):
  ```json
  {
    "total": 4000,
    "categories": [
      { "name": "Media", "size": 1480 },
      { "name": "Snapshots & other", "size": 140, "color": "gray" }
    ],
    "updated": 1763890000
  }
  ```
- **Errors**: `403` for a card that isn't a storage card, `400` for one without a source, `503` when Prometheus has
  no URL, `502` when Prometheus or Home Assistant fails or has no size.


### `litterbox`
The litter box card's robot, through Home Assistant (`503` if it isn't configured).
- **Load a litter box card**: `{ "service": "litterbox", "endpoint": "litterbox", "card_id": "litter_box" }` returns
  `{ "entity_id", "name", "state", "status", "waste", "litter", "last_seen", "hopper", "resettable", "clean_delay": { "value", "options" }, "globe_light": { "value", "options" }, "panel_lock", "sleep": { "start", "end" }, "firmware": { "update", "installed", "latest" }, "cats": [{ "index", "name", "color", "weight", "weight_unit", "weighed_at", "visits" }] }`.
  Entities the card doesn't set are `null`; `403` for other cards.
- **Load a litter box's history**: `{ "service": "litterbox", "endpoint": "litterbox_history", "card_id": "litter_box", "range": "today" }`.
  `range` is `today` (`{ "cats": [{ "index", "visits": [ms] }] }`, the times a cat's visits sensor went up),
  `week` (`{ "start", "cats": [{ "index", "days": [7 counts] }] }`, oldest day first) or `weight`
  (`{ "cats": [{ "index", "points": [{ "t", "v" }] }] }`, the last 30 days). Cached for 30 seconds, 5 and 10 minutes.
- **Control a litter box**: `{ "service": "litterbox", "endpoint": "litterbox_action", "card_id": "litter_box", "action": "clean" }`.
  `action` is `clean` (`vacuum.start`), `reset` (presses the `reset` button), `set_clean_delay` or `set_globe_light`
  (with `value`, one of the select's options) or `set_panel_lock` (with `value`, `true` or `false`). `403` when the
  card has no such entity, `400` for other values.

### `backups`
- **Load a backups card**: `{ "service": "backups", "card_id": "backups" }` returns `{ "rows": [...] }`, one per item
  in the card's order, `items` first, then `maintenance` (`"section": "backups"` or `"maintenance"`, plus its `"type"`): `{ "index", "name", "icon", "kind": "age", "last", "failed", "count", "size", "next", "staleAfter" }`
  (times in Unix seconds, `null` without data, `failed` `null` when nothing says) or
  `{ "index", "name", "icon", "kind": "usage", "used", "total", "warnAbove", "failAbove" }` (bytes). A row whose source
  can't be read has `error` instead, so the other rows still show. `403` for other cards. The browser works out the
  states, so ages stay current between polls.

### `mealie`
- **Parameters**:
  - `cardId`: The `mealie` card.
  - `view` (string): `plan` (default) or `recipes`.
  - `category` (string): For `recipes`, the slug of the category; the card's first category when not given.
- **Response**: Mealie's counts, and the meal plan or the recipes of the category. Recipe `image` changes when the
  picture does; `url` opens the recipe in Mealie. `link` is the group's recipes in Mealie, which the card's header
  opens (`null` in demo mode).
  ```json
  {
    "stats": { "recipes": 214, "categories": 9, "tags": 37, "tools": 12, "users": 3 },
    "link": "http://mealie/g/home",
    "view": "plan",
    "plan": {
      "start": "2026-12-05",
      "end": "2026-12-11",
      "entries": [
        { "id": "…", "date": "2026-12-05", "meal": "dinner", "title": "Thai Green Curry", "note": null,
          "recipe": { "id": "…", "slug": "thai-green-curry", "name": "Thai Green Curry", "url": "http://mealie/g/home/r/thai-green-curry",
                      "image": "Xk2a", "totalTime": "PT40M", "rating": 5, "categories": ["Dinner"] } }
      ]
    }
  }
  ```
  With `view: recipes` the answer has `categories` (`[{ "id", "name", "slug" }]`), `category`, `total` and `recipes`
  instead of `plan`.

A recipe's picture is served at `GET /api/plugins/glassboard-cards/mealie/image?card_id=<card>&recipe_id=<id>&size=tiny|min|original`.

In demo mode, all five answer with simulated data.

## Developing

```bash
npm install
npm test        # runs the cards on a Glassboard checkout next to this folder (or GLASSBOARD_DIR)
npm run build   # dist/client.js, dist/style.css and server.js
npm run package # glassboard-cards.tgz, to attach to a GitHub release
```

`src/` is the browser part: React components that import React and `@glassboard/sdk` from the dashboard.
`server/` is the server part, bundled into `server.js`; it reaches Glassboard only through the context `setup`
gets (`server/glassboard.js`).

Commit the built `dist/` and `server.js`, or attach `glassboard-cards.tgz` to a release. Tag releases with the
version in `plugin.json`, and never move a tag: Glassboard refuses updates from a release that changed.
