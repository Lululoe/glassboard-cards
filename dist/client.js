import { jsx as n, Fragment as $, jsxs as c } from "react/jsx-runtime";
import { forwardRef as Me, createElement as ie, useState as T, useRef as F, useEffect as j, useCallback as Le, useLayoutEffect as Qe } from "react";
import { usePolling as H, callService as E, BACKGROUND_FAST as Ae, useCardNotice as Je, TwoToneBase as Y, EmptyState as I, Group as U, TextField as M, ListField as Z, setIn as Q, Icon as J, formatRelativeTime as Xe, formatFullTime as ze, chartColor as et, useElementSize as oe, useTheme as tt, BACKGROUND_SLOW as Te, useNow as xe, SegmentedField as he, EntityPicker as me, StatusPill as Pe } from "@glassboard/sdk";
import { createPortal as at } from "react-dom";
const pe = {
  running: { kind: "running", label: "Printing" },
  prepare: { kind: "running", label: "Preparing" },
  slicing: { kind: "running", label: "Slicing" },
  init: { kind: "running", label: "Starting" },
  pause: { kind: "paused", label: "Paused" },
  failed: { kind: "failed", label: "Failed" },
  finish: { kind: "finished", label: "Finished" },
  idle: { kind: "idle", label: "Ready" }
}, nt = { kind: "offline", label: "Offline" }, st = /* @__PURE__ */ new Set(["idle", "printing", "unknown", "offline", "paused_user"]), be = { paused_filament_runout: "Filament ran out" };
function O(e) {
  return Object.hasOwn(pe, e) ? pe[e] : nt;
}
function lt(e) {
  if (e == null) return "";
  const t = Math.max(1, Math.round(e)), a = Math.floor(t / 60);
  return a === 0 ? `${t}m` : t % 60 ? `${a}h ${t % 60}m` : `${a}h`;
}
function ae(e, t = /* @__PURE__ */ new Date()) {
  const a = new Date(e || NaN);
  if (Number.isNaN(a.getTime())) return "";
  const s = a.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return a.toDateString() === t.toDateString() ? s : `${a.toLocaleDateString(void 0, { weekday: "short" })} ${s}`;
}
function De(e) {
  if (!e || st.has(e)) return "";
  if (Object.hasOwn(be, e)) return be[e];
  const t = e.replace(/^paused_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const V = (...e) => e.filter(Boolean).join(" · ");
function Ee(e) {
  const { kind: t } = O(e.status);
  return t === "idle" || t === "offline" ? 0 : t === "finished" ? 100 : Math.min(100, Math.max(0, Math.round(e.progress ?? 0)));
}
function Oe(e, t = /* @__PURE__ */ new Date()) {
  const { kind: a } = O(e.status), s = `${Ee(e)}%`, l = lt(e.remaining), i = De(e.stage);
  switch (a) {
    case "running": {
      const r = ae(e.endTime, t), o = e.status !== "running";
      return {
        big: s,
        time: o && i || (l ? `${l} left` : i || "Printing"),
        detail: r ? `Done at ${r}` : ""
      };
    }
    case "paused":
      return { big: s, time: i || "Paused", detail: l ? `${l} still to go` : "" };
    case "failed": {
      const r = ae(e.changedAt, t);
      return { big: s, time: e.error || i || "Print failed", detail: r ? `Stopped at ${r}` : "" };
    }
    case "finished": {
      const r = ae(e.endTime, t);
      return {
        big: "100%",
        time: r ? `Finished at ${r}` : "Finished",
        detail: V(e.weight !== null && `${Math.round(e.weight)} g`, e.length !== null && `${e.length} m`)
      };
    }
    case "idle":
      return { big: "Ready", time: "Nothing printing", detail: e.humidity !== null ? `AMS at ${e.humidity}% humidity` : "" };
    default:
      return { big: "Offline", time: "Can't reach the printer", detail: "" };
  }
}
const ge = (e) => V(e.slot, e.empty ? "empty" : e.name, e.active && "in use").replace(/ · /g, ", ");
function it(e) {
  if (!e) return [];
  const { kind: t } = O(e.status), a = e.name || "Printer", s = e.job ? ` ${e.job}` : "", l = t === "paused" && /^paused_/.test(e.stage || "") && e.stage !== "paused_user";
  if (t === "failed" || l || e.error && t !== "idle" && t !== "finished") {
    const i = e.error || De(e.stage) || (t === "failed" ? "Print failed" : "");
    return [{ level: "alert", title: `${a}: ${i || "Print stopped"}` }];
  }
  if (t === "paused") return [{ level: "todo", title: `${a}: print paused` }];
  if (t === "running") {
    const i = Number.isFinite(e.progress) ? ` · ${Math.round(e.progress)} %` : "";
    return [{ level: "activity", title: `${a}: printing${s}${i}` }];
  }
  return [];
}
const rt = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), ot = (e) => e.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (t, a, s) => s ? s.toUpperCase() : a.toLowerCase()
), fe = (e) => {
  const t = ot(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, Be = (...e) => e.filter((t, a, s) => !!t && t.trim() !== "" && s.indexOf(t) === a).join(" ").trim(), ct = (e) => {
  for (const t in e)
    if (t.startsWith("aria-") || t === "role" || t === "title")
      return !0;
};
var dt = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
const ut = Me(
  ({
    color: e = "currentColor",
    size: t = 24,
    strokeWidth: a = 2,
    absoluteStrokeWidth: s,
    className: l = "",
    children: i,
    iconNode: r,
    ...o
  }, d) => ie(
    "svg",
    {
      ref: d,
      ...dt,
      width: t,
      height: t,
      stroke: e,
      strokeWidth: s ? Number(a) * 24 / Number(t) : a,
      className: Be("lucide", l),
      ...!i && !ct(o) && { "aria-hidden": "true" },
      ...o
    },
    [
      ...r.map(([u, h]) => ie(u, h)),
      ...Array.isArray(i) ? i : [i]
    ]
  )
);
const C = (e, t) => {
  const a = Me(
    ({ className: s, ...l }, i) => ie(ut, {
      ref: i,
      iconNode: t,
      className: Be(
        `lucide-${rt(fe(e))}`,
        `lucide-${e}`,
        s
      ),
      ...l
    })
  );
  return a.displayName = fe(e), a;
};
const ht = [
  ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
], ye = C("clock", ht);
const mt = [
  ["path", { d: "M12 20v2", key: "1lh1kg" }],
  ["path", { d: "M12 2v2", key: "tus03m" }],
  ["path", { d: "M17 20v2", key: "1rnc9c" }],
  ["path", { d: "M17 2v2", key: "11trls" }],
  ["path", { d: "M2 12h2", key: "1t8f8n" }],
  ["path", { d: "M2 17h2", key: "7oei6x" }],
  ["path", { d: "M2 7h2", key: "asdhe0" }],
  ["path", { d: "M20 12h2", key: "1q8mjw" }],
  ["path", { d: "M20 17h2", key: "1fpfkl" }],
  ["path", { d: "M20 7h2", key: "1o8tra" }],
  ["path", { d: "M7 20v2", key: "4gnj0m" }],
  ["path", { d: "M7 2v2", key: "1i4yhu" }],
  ["rect", { x: "4", y: "4", width: "16", height: "16", rx: "2", key: "1vbyd7" }],
  ["rect", { x: "8", y: "8", width: "8", height: "8", rx: "1", key: "z9xiuo" }]
], pt = C("cpu", mt);
const bt = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
], Re = C("lightbulb", bt);
const gt = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], ft = C("lock", gt);
const yt = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], vt = C("moon", yt);
const kt = [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
], Nt = C("pause", kt);
const $t = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], wt = C("play", $t);
const _t = [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
], Ct = C("power", _t);
const St = [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
], Fe = C("rotate-cw", St);
const Mt = [
  [
    "path",
    {
      d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
      key: "1s2grr"
    }
  ],
  ["path", { d: "M20 2v4", key: "1rf3ol" }],
  ["path", { d: "M22 4h-4", key: "gwowj6" }],
  ["circle", { cx: "4", cy: "20", r: "2", key: "6kqj1y" }]
], Lt = C("sparkles", Mt);
const At = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], zt = C("square", At);
const Tt = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], xt = C("x", Tt), Pt = 3e3, Dt = 800, Et = 2500;
function Ot(e, t) {
  const { data: a, loading: s, error: l, updatedAt: i, refresh: r } = H(
    () => E("printer", { endpoint: "printer", card_id: e }),
    { interval: Pt, backgroundInterval: Ae, enabled: t && e !== void 0, key: String(e) }
  ), [o, d] = T(
    /** @type {Object|null} */
    null
  ), u = F(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  j(() => () => clearTimeout(u.current), []);
  const h = a && o && o.until > i ? { ...a, ...o.values } : a, m = Le(async (p, y) => {
    d({ values: y, until: Date.now() + Et });
    try {
      await E("printer", { endpoint: "action", card_id: e, action: p }), clearTimeout(u.current), u.current = setTimeout(r, Dt);
    } catch (v) {
      console.error(`Printer ${p}:`, v), d(null);
    }
  }, [e, r]);
  return { printer: h, loading: s && !a, error: a ? null : l, run: {
    pause: () => m("pause", { status: "pause" }),
    resume: () => m("resume", { status: "running" }),
    stop: () => m("stop", { status: "idle" }),
    toggleLight: () => h?.light === "on" ? m("light_off", { light: "off" }) : m("light_on", { light: "on" })
  } };
}
const Bt = "linear-gradient(180deg, #5ee07f, #24b04a)", Rt = 3e3, Ft = {
  running: "var(--system-green)",
  paused: "var(--system-orange)",
  failed: "var(--system-red)",
  finished: "var(--system-green)"
}, W = (e) => e === null ? "–" : `${Math.round(e)}°`, jt = ({ printer: e, run: t }) => {
  const [a, s] = T(!1), l = F(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  j(() => () => clearTimeout(l.current), []);
  const { kind: i } = O(e.status), r = () => {
    clearTimeout(l.current), s(!a), a ? t.stop() : l.current = setTimeout(() => s(!1), Rt);
  }, o = i === "running" || i === "paused";
  return /* @__PURE__ */ c("div", { className: "printer-buttons", children: [
    i === "running" && e.controls.pause && /* @__PURE__ */ n("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Pause print", title: "Pause print", onClick: t.pause, children: /* @__PURE__ */ n(Nt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    i === "paused" && e.controls.resume && /* @__PURE__ */ n("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Resume print", title: "Resume print", onClick: t.resume, children: /* @__PURE__ */ n(wt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    o && e.controls.stop && /* @__PURE__ */ n(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${a ? " printer-confirm" : ""}`,
        "aria-label": a ? "Confirm stopping the print" : "Stop print",
        title: a ? "Confirm stopping the print" : "Stop print",
        onClick: r,
        children: a ? "Stop?" : /* @__PURE__ */ n(zt, { size: 18, fill: "currentColor", stroke: "none" })
      }
    ),
    e.light !== null && /* @__PURE__ */ n(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${e.light === "on" ? " printer-light-on" : ""}`,
        "aria-label": e.light === "on" ? "Turn chamber light off" : "Turn chamber light on",
        "aria-pressed": e.light === "on",
        title: e.light === "on" ? "Turn chamber light off" : "Turn chamber light on",
        onClick: t.toggleLight,
        children: /* @__PURE__ */ n(Re, { size: 20, fill: e.light === "on" ? "currentColor" : "none", "aria-hidden": "true" })
      }
    )
  ] });
}, je = ({ printer: e }) => {
  const t = Ee(e);
  return /* @__PURE__ */ n("div", { className: "printer-bar", role: "progressbar", "aria-label": "Print progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t, children: /* @__PURE__ */ n("i", { style: { width: `${t}%`, background: Ft[O(e.status).kind] } }) });
}, Ie = ({ printer: e }) => e.spools.length === 0 ? null : /* @__PURE__ */ n("div", { className: "printer-spools", children: e.spools.map((t) => /* @__PURE__ */ n(
  "div",
  {
    className: `printer-spool${t.active ? " active" : ""}${t.empty ? " empty" : ""}`,
    style: t.empty || !t.color ? void 0 : (
      /** @type {Object} */
      { "--spool": t.color }
    ),
    role: "img",
    "aria-label": ge(t),
    title: ge(t)
  },
  t.entity_id
)) }), ne = ({ name: e, value: t, target: a = null }) => /* @__PURE__ */ c("div", { className: "printer-tile", children: [
  /* @__PURE__ */ n("b", { children: W(t) }),
  /* @__PURE__ */ n("span", { children: a ? `${e} / ${W(a)}` : e })
] }), It = ({ printer: e }) => {
  const { kind: t } = O(e.status), { big: a, time: s, detail: l } = Oe(e), i = t !== "idle" && t !== "offline", r = i && e.layer && e.totalLayers ? `Layer ${e.layer} of ${e.totalLayers}` : "", o = e.humidity !== null ? `AMS ${e.humidity}%` : "", d = i ? e.job : e.job && `Last print: ${e.job}`;
  return /* @__PURE__ */ c("div", { className: "printer-body", children: [
    /* @__PURE__ */ n("div", { className: "printer-job", children: d }),
    /* @__PURE__ */ c("div", { className: "printer-main", children: [
      /* @__PURE__ */ n("div", { className: "printer-big", children: a }),
      /* @__PURE__ */ c("div", { className: "printer-time", children: [
        s,
        /* @__PURE__ */ n("small", { children: l })
      ] })
    ] }),
    /* @__PURE__ */ n(je, { printer: e }),
    /* @__PURE__ */ c("div", { className: "printer-temps", children: [
      /* @__PURE__ */ n(ne, { name: "Nozzle", value: e.nozzle.value, target: e.nozzle.target }),
      /* @__PURE__ */ n(ne, { name: "Bed", value: e.bed.value, target: e.bed.target }),
      /* @__PURE__ */ n(ne, { name: "Chamber", value: e.chamber })
    ] }),
    /* @__PURE__ */ c("div", { className: "printer-foot", children: [
      /* @__PURE__ */ n(Ie, { printer: e }),
      /* @__PURE__ */ n("span", { children: r || o })
    ] })
  ] });
}, Ut = ({ printer: e }) => {
  const { big: t, time: a, detail: s } = Oe(e);
  return /* @__PURE__ */ c("div", { className: "printer-body", children: [
    /* @__PURE__ */ c("div", { className: "printer-half-main", children: [
      /* @__PURE__ */ n("b", { children: t }),
      /* @__PURE__ */ n("span", { children: V(a, s) })
    ] }),
    /* @__PURE__ */ n(je, { printer: e }),
    /* @__PURE__ */ c("div", { className: "printer-half-foot", children: [
      /* @__PURE__ */ n("span", { children: V(
        `Nozzle ${W(e.nozzle.value)}`,
        `Bed ${W(e.bed.value)}`,
        `Chamber ${W(e.chamber)}`
      ) }),
      /* @__PURE__ */ n(Ie, { printer: e })
    ] })
  ] });
}, Gt = ({ config: e }) => {
  const t = e.tileSize === "half", { printer: a, loading: s, error: l, run: i } = Ot(e.id, !!e.printer);
  Je(it(a));
  let r;
  e.printer ? a ? r = t ? /* @__PURE__ */ n(Ut, { printer: a }) : /* @__PURE__ */ n(It, { printer: a }) : r = /* @__PURE__ */ n(I, { message: s ? "Loading…" : `Couldn't load the printer${l ? `: ${l}` : ""}` }) : r = /* @__PURE__ */ n(I, { message: "Choose a printer in the card settings." });
  const o = a ? O(a.status) : null, d = o && o.kind !== "idle" && o.kind !== "offline", u = o && /* @__PURE__ */ n($, { children: /* @__PURE__ */ n("span", { className: "printer-status", children: V(o.label, t && d && a.job) }) });
  return /* @__PURE__ */ n(
    Y,
    {
      className: `printer-card${t ? " half" : ""}`,
      title: e.title || a?.name || "3D Printer",
      subtitle: u || void 0,
      icon: e.icon || "mdi:printer-3d-nozzle",
      iconBackground: e.iconBackground || Bt,
      iconColor: e.iconColor || "#fff",
      actions: a && /* @__PURE__ */ n(jt, { printer: a, run: i }),
      children: r
    }
  );
}, Wt = (e) => (Array.isArray(e) ? e : []).map((t) => typeof t == "string" ? { entity_id: t } : t), Vt = ({ config: e, onChange: t }) => {
  const a = (s) => (l) => t(Q(e, [s], l));
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ c(U, { title: "Printer", children: [
      /* @__PURE__ */ n(
        M,
        {
          label: "Printer",
          value: e.printer,
          onChange: a("printer"),
          placeholder: "p2s",
          hint: "The start of its entity ids: p2s for sensor.p2s_print_status."
        }
      ),
      /* @__PURE__ */ n(M, { label: "Name", value: e.name, onChange: a("name"), placeholder: "From Home Assistant" }),
      /* @__PURE__ */ n(
        M,
        {
          label: "AMS",
          value: e.ams,
          onChange: a("ams"),
          placeholder: "ams",
          hint: "The start of its entity ids: ams for sensor.ams_tray_1."
        }
      )
    ] }),
    /* @__PURE__ */ n(
      Z,
      {
        label: "Spools",
        items: Wt(e.trays),
        onChange: a("trays"),
        columns: [{ key: "entity_id", label: "Tray", placeholder: "sensor.ams_2_tray_1", entity: ["sensor"] }],
        addLabel: "Add spool",
        hint: "Optional, for example with several AMS units. Without any, the AMS's four trays and a loaded external spool show."
      }
    )
  ] });
}, Ht = ({ updated: e, now: t }) => /* @__PURE__ */ c("span", { className: "stale-note", title: `Last updated ${ze(e)}`, children: [
  /* @__PURE__ */ n(J, { icon: "lu-Clock3", size: 13 }),
  "Updated ",
  Xe(e, t)
] }), Kt = ["dots", "solid"], qt = {
  total: 4e3,
  categories: [
    { name: "Media", size: 1480 },
    { name: "Backups", size: 620 },
    { name: "Photos", size: 410 },
    { name: "VMs", size: 240 },
    { name: "Documents", size: 160 },
    { name: "Downloads", size: 190 },
    { name: "Apps", size: 95 },
    { name: "System", size: 58 }
  ]
};
function Yt(e, t) {
  return typeof e == "string" && /^(cyan|gray)$/i.test(e) ? `var(--system-${e.toLowerCase()})` : et(e, t);
}
function Zt(e) {
  return e.tileSize === "half" ? "half" : String(Math.min(3, Math.max(1, Number(e.colSpan) || 1)));
}
function Qt(e) {
  const t = e?.categories?.length ? e : qt, a = t.categories.map((i, r) => ({
    name: String(i.name || `Category ${r + 1}`),
    ...i.description ? { description: String(i.description) } : {},
    size: Math.max(0, Number(i.size) || 0),
    color: Yt(i.color, r)
  })).filter((i) => i.size > 0), s = a.reduce((i, r) => i + r.size, 0), l = Math.max(Number(t.total) || 0, s, 1);
  return {
    total: l,
    used: s,
    free: l - s,
    percent: Math.round(s / l * 100),
    categories: a.map((i) => ({ ...i, share: i.size / l })),
    updated: aa(t.updated)
  };
}
function R(e) {
  return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 1 : 2).replace(/\.?0+$/, "")} TB` : e >= 100 ? `${Math.round(e)} GB` : `${(Math.round(e * 10) / 10).toString()} GB`;
}
function Jt(e, t, a) {
  if (a <= 0 || t <= 0) return e.map(() => 0);
  const s = e.map((o) => o / t * a), l = s.map((o) => Math.floor(o));
  let i = Math.min(a, Math.round(s.reduce((o, d) => o + d, 0))) - l.reduce((o, d) => o + d, 0);
  const r = s.map((o, d) => d).sort((o, d) => s[d] - l[d] - (s[o] - l[o]));
  for (const o of r) {
    if (i <= 0) break;
    l[o] += 1, i -= 1;
  }
  return e.forEach((o, d) => {
    if (o > 0 && l[d] === 0) {
      const u = l.indexOf(Math.max(...l));
      l[u] > 1 && (l[u] -= 1, l[d] = 1);
    }
  }), l;
}
function Xt(e, t) {
  const a = [...e].sort((i, r) => r.size - i.size);
  if (a.length <= t) return a;
  const s = a.slice(t - 1), l = s.reduce((i, r) => i + r.size, 0);
  return [
    ...a.slice(0, t - 1),
    { name: "Other", size: l, color: "var(--system-gray)", share: s.reduce((i, r) => i + r.share, 0), members: s.map((i) => i.name) }
  ];
}
function ea(e) {
  return e.reduce((t, a) => !t || a.size > t.size ? a : t, void 0);
}
function ta(e, t, a) {
  let s = Math.imul(e + 2654435769 | 0, 2246822507);
  return s ^= Math.imul(t + 1663821227 | 0, 3266489909), s = Math.imul(s ^ s >>> 15, 739982445), s ^= Math.imul(a + 2135587861 | 0, 668265263), s = Math.imul(s ^ s >>> 13, 374761393), s ^= s >>> 16, (s >>> 0) / 4294967296;
}
function aa(e) {
  if (e == null || e === "") return;
  const t = typeof e == "number" ? e : /^\d+(\.\d+)?$/.test(String(e)) ? Number(e) : NaN, a = Number.isFinite(t) ? new Date(t < 1e12 ? t * 1e3 : t) : new Date(String(e));
  return Number.isNaN(a.getTime()) ? void 0 : a.toISOString();
}
function na(e, t, a = /* @__PURE__ */ new Date()) {
  return !e || !(t > 0) ? !1 : a.getTime() - new Date(e).getTime() > t * 6e4;
}
const sa = 180, ve = 28, la = (e, t) => e > 0 ? Math.max(1, Math.min(t, Math.floor((e + ve) / (sa + ve)))) : t, Ue = (e) => e < 5e-3 ? "<1%" : `${Math.round(e * 100)}%`, z = 5;
function se(e, t, a, s, l) {
  return e.map(([i, r]) => {
    const o = t + (i + 0.5) * z, d = a + (r + 0.5) * z;
    return l ? `M${o - s} ${d - s}h${2 * s}v${2 * s}h${-2 * s}z` : `M${o - s} ${d}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`;
  }).join("");
}
function ia(e, t, a, s, l = () => !0) {
  const i = [], r = [], o = [];
  for (let d = 0; d < e; d += 1)
    for (let u = 0; u < t; u += 1) {
      if (!l(d, u)) continue;
      const h = ta(a, d, u);
      h < s * 0.25 ? o.push([d, u]) : h < s ? r.push([d, u]) : i.push([d, u]);
    }
  return { base: i, lit: r, twinkle: o };
}
function ke({ x: e, y: t, cols: a, rows: s, color: l, seed: i, density: r = 0.3, square: o, free: d, inside: u, title: h, state: m, onPointerEnter: g }) {
  const p = a * z, y = s * z, v = ia(a, s, i, d ? 0 : m === "active" ? 0.72 : r, u), w = o ? 0 : Math.min(4, p / 2);
  return /* @__PURE__ */ c("g", { className: `dot-area${d ? " is-free" : ""}${m ? ` is-${m}` : ""}`, style: { color: l }, onPointerEnter: g, children: [
    h && /* @__PURE__ */ n("title", { children: h }),
    !u && /* @__PURE__ */ n("rect", { className: "dot-area-fill", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: w }),
    /* @__PURE__ */ n("path", { className: "dot-area-base", d: se(v.base, e, t, o ? 0.9 : 0.95, o) }),
    /* @__PURE__ */ n("path", { className: "dot-area-lit", d: se(v.lit, e, t, o ? 1.3 : 1.35, o) }),
    /* @__PURE__ */ n(
      "path",
      {
        className: "dot-area-twinkle",
        d: se(v.twinkle, e, t, o ? 1.3 : 1.35, o),
        style: { animationDelay: `${-((i * 0.73 + e * 0.011) % 3)}s` }
      }
    ),
    !u && /* @__PURE__ */ n("rect", { className: "dot-area-edge", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: w })
  ] });
}
const ra = ({ segments: e, total: t, rows: a, format: s = String, active: l = null, onHover: i, className: r = "" }) => {
  const [{ width: o }, d] = oe(), { style: u } = tt(), h = u === "terminal", m = Math.floor(o / z), g = Jt(e.map((f) => f.size), t, m), p = m - g.reduce((f, k) => f + k, 0), y = Math.floor((o - m * z) / 2), v = a * z, w = g.map((f, k) => g.slice(0, k).reduce((S, _) => S + _, 0));
  return /* @__PURE__ */ n("div", { className: `dot-matrix ${r}`, ref: d, style: { height: v }, children: m > 0 && /* @__PURE__ */ c(
    "svg",
    {
      width: o,
      height: v,
      role: "img",
      "aria-label": e.map((f) => `${f.name} ${s(f.size)}`).join(", "),
      onPointerLeave: i && (() => i(null)),
      children: [
        p > 0 && /* @__PURE__ */ n(
          ke,
          {
            x: y + (m - p) * z,
            y: 0,
            cols: p,
            rows: a,
            color: "var(--text-primary)",
            seed: 0,
            square: h,
            free: !0,
            title: i ? void 0 : `Free ${s(t - e.reduce((f, k) => f + k.size, 0))}`,
            state: l ? "dim" : void 0,
            onPointerEnter: i && (() => i(null))
          }
        ),
        e.map((f, k) => {
          const S = y + w[k] * z, _ = f.group || f.name;
          return g[k] > 0 && /* @__PURE__ */ n(
            ke,
            {
              x: S,
              y: 0,
              cols: g[k],
              rows: a,
              color: f.color,
              seed: k + 1,
              square: h,
              title: i ? void 0 : `${f.name} ${s(f.size)}`,
              state: l == null ? void 0 : l === _ ? "active" : "dim",
              onPointerEnter: i && (() => i(_))
            },
            f.name
          );
        })
      ]
    }
  ) });
}, oa = 64, ca = ({ segments: e, total: t, height: a, format: s, active: l = null, onHover: i }) => {
  const [{ width: r }, o] = oe(), d = Math.max(0, t - e.reduce((h, m) => h + m.size, 0)), u = a >= 36;
  return /* @__PURE__ */ c(
    "div",
    {
      className: "solid-bar",
      ref: o,
      style: { height: a },
      role: "img",
      "aria-label": e.map((h) => `${h.name} ${s(h.size)}`).join(", "),
      onPointerLeave: i && (() => i(null)),
      children: [
        e.map((h) => {
          const m = h.group || h.name, g = l == null ? "" : l === m ? " is-active" : " is-dim";
          return /* @__PURE__ */ n(
            "span",
            {
              className: `solid-bar-segment${g}`,
              style: { "--cat": h.color, flexGrow: h.size },
              title: i ? void 0 : `${h.name} ${s(h.size)}`,
              onPointerEnter: i && (() => i(m)),
              children: u && r * h.size / t >= oa && /* @__PURE__ */ c($, { children: [
                /* @__PURE__ */ n("b", { children: h.name }),
                /* @__PURE__ */ n("small", { children: s(h.size) })
              ] })
            },
            h.name
          );
        }),
        d > 0 && /* @__PURE__ */ n(
          "span",
          {
            className: `solid-bar-free${l ? " is-dim" : ""}`,
            style: { flexGrow: d },
            title: i ? void 0 : `Free ${s(d)}`,
            onPointerEnter: i && (() => i(null))
          }
        )
      ]
    }
  );
}, da = ({ variant: e, segments: t, total: a, rows: s, height: l, format: i, active: r, onHover: o }) => e === "solid" ? /* @__PURE__ */ n(ca, { segments: t, total: a, height: l, format: i, active: r, onHover: o }) : /* @__PURE__ */ n(ra, { segments: t, total: a, rows: s, format: i, active: r, onHover: o }), ua = 60 * 1e3, Ge = ["prometheus", "homeassistant"];
function ha(e, t) {
  const a = Ge.includes(t) && e !== void 0, { data: s, loading: l, error: i } = H(
    () => E("storage", { card_id: e }),
    { interval: ua, backgroundInterval: Te, enabled: a, key: `${e}|${t}` }
  );
  return { volume: s, loading: a && l && !s, error: a ? i : null };
}
const ma = "linear-gradient(180deg, #8e9bff, #5a5ce6)", pa = { half: 6, 1: 10, 2: 14, 3: 16 }, ba = { half: 14, 1: 24, 2: 44, 3: 44 }, ga = 1560, Ne = { 1: [4, 1], 2: [4, 2], 3: [3, 3] }, fa = ({ item: e }) => /* @__PURE__ */ c("span", { className: "storage-hover-sub", style: { "--cat": e.color }, children: [
  /* @__PURE__ */ n("i", { "aria-hidden": "true" }),
  /* @__PURE__ */ n("b", { children: e.name }),
  /* @__PURE__ */ n("span", { children: R(e.size) }),
  /* @__PURE__ */ n("span", { className: "storage-hover-note", children: e.description || `${Ue(e.share)} of the disk` })
] }), ya = ({ config: e }) => {
  const [t, a] = T(
    /** @type {string|null} */
    null
  ), [{ width: s }, l] = oe(), i = Ge.includes(e.source), { volume: r, loading: o, error: d } = ha(e.id, e.source), u = Qt(i ? r : void 0), h = Zt(e), m = Kt.includes(e.bar) ? e.bar : "dots", g = h === "half", [p, y] = Ne[h] || Ne[1], v = la(s, y), w = p * v, f = xe(), k = na(u.updated, e.staleAfter ?? ga, f), S = `${R(u.used)} of ${R(u.total)} used`, _ = g ? u.categories : Xt(u.categories, w), X = Object.fromEntries(_.flatMap((N) => (N.members || [N.name]).map((Ze) => [Ze, N.name]))), ee = u.categories.map((N) => ({ ...N, group: X[N.name] })), b = _.find((N) => N.name === t), L = i && !r, te = L ? o ? "Loading…" : "No data" : b ? /* @__PURE__ */ n(fa, { item: b }) : k ? /* @__PURE__ */ n(Ht, { updated: u.updated, now: f }) : S;
  return /* @__PURE__ */ n(
    Y,
    {
      className: `storage-card storage-twotone storage-${m} size-${h}${t ? " has-active" : ""}`,
      title: e.title || "Storage",
      subtitle: te,
      icon: e.icon || "lu-HardDrive",
      iconBackground: e.iconBackground || ma,
      iconColor: e.iconColor || "#fff",
      actions: L ? null : /* @__PURE__ */ c("span", { className: "storage-percent", children: [
        u.percent,
        /* @__PURE__ */ n("small", { children: "%" })
      ] }),
      children: L ? /* @__PURE__ */ n(I, { message: o ? "Loading…" : `Couldn't load the storage${d ? `: ${d}` : ""}` }) : /* @__PURE__ */ c($, { children: [
        /* @__PURE__ */ n(
          da,
          {
            variant: m,
            segments: ee,
            total: u.total,
            rows: pa[h],
            height: ba[h],
            format: R,
            active: t,
            onHover: a
          }
        ),
        g ? /* @__PURE__ */ c("p", { className: "storage-caption", children: [
          /* @__PURE__ */ c("span", { children: [
            R(u.free),
            " free"
          ] }),
          /* @__PURE__ */ c("span", { children: [
            ea(u.categories)?.name,
            " is largest"
          ] })
        ] }) : /* @__PURE__ */ n("ul", { ref: l, className: "storage-list", style: { "--list-cols": v }, onPointerLeave: () => a(null), children: _.map((N) => /* @__PURE__ */ c(
          "li",
          {
            style: { "--cat": N.color },
            className: t === N.name ? "is-active" : void 0,
            tabIndex: 0,
            onPointerEnter: () => a(N.name),
            onFocus: () => a(N.name),
            onBlur: () => a(null),
            children: [
              /* @__PURE__ */ n("span", { className: "storage-list-dot" }),
              /* @__PURE__ */ n("span", { className: "storage-list-name", children: N.name }),
              /* @__PURE__ */ n("span", { className: "storage-list-share", children: Ue(N.share) }),
              /* @__PURE__ */ n("span", { className: "storage-list-size", children: R(N.size) })
            ]
          },
          N.name
        )) })
      ] })
    }
  );
}, va = [{ value: "dots", label: "Dots" }, { value: "solid", label: "Solid" }], ka = [
  { value: "prometheus", label: "Prometheus" },
  { value: "homeassistant", label: "Home Assistant" }
], We = (e) => Array.isArray(e) ? e.join(", ") : e, Na = (e) => (Array.isArray(e) ? e : []).map((t) => ({ ...t, entities: We(t?.entities ?? t?.entity) })), $a = ({ config: e, onChange: t }) => {
  const a = (l) => (i) => t(Q(e, [l], i)), s = typeof e.total == "number" ? String(e.total) : e.total;
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ c(U, { title: "Card", children: [
      /* @__PURE__ */ n(M, { label: "Title", value: e.title, onChange: a("title"), placeholder: "Storage" }),
      /* @__PURE__ */ n(
        he,
        {
          label: "Bar",
          value: e.bar === "solid" ? "solid" : "dots",
          options: va,
          onChange: a("bar"),
          hint: "A matrix of dots, or flat blocks like the Graph card's bars."
        }
      )
    ] }),
    /* @__PURE__ */ c(U, { title: "Data", description: "Where the sizes come from. Until one is picked, the card shows sample data.", children: [
      /* @__PURE__ */ n(he, { label: "Source", value: e.source, options: ka, onChange: a("source") }),
      e.source === "prometheus" && /* @__PURE__ */ c($, { children: [
        /* @__PURE__ */ n(
          M,
          {
            label: "ZFS pool",
            value: e.pool,
            onChange: a("pool"),
            placeholder: "tank",
            hint: "Reads the pool from the storage scanner's metrics."
          }
        ),
        /* @__PURE__ */ n(
          M,
          {
            label: "Filesystem target",
            value: e.target,
            onChange: a("target"),
            placeholder: "docker-node-01",
            hint: "Or a guest's filesystem, when no pool is set."
          }
        ),
        /* @__PURE__ */ n(M, { label: "Mount", value: e.mount, onChange: a("mount"), placeholder: "/" })
      ] }),
      e.source === "homeassistant" && /* @__PURE__ */ c($, { children: [
        /* @__PURE__ */ n(
          M,
          {
            label: "Total",
            value: s,
            placeholder: "sensor.nas_size or 4000",
            onChange: (l) => a("total")(l !== void 0 && l.trim() !== "" && !Number.isNaN(Number(l)) ? Number(l) : l),
            hint: "An entity with the volume's size, or its size in GB."
          }
        ),
        /* @__PURE__ */ n(
          M,
          {
            label: "Used",
            value: We(e.used),
            onChange: a("used"),
            placeholder: "sensor.nas_used",
            hint: "Optional. What the categories leave out of it shows as Other."
          }
        )
      ] })
    ] }),
    e.source === "homeassistant" && /* @__PURE__ */ n(
      Z,
      {
        label: "Categories",
        items: Na(e.categories),
        onChange: a("categories"),
        columns: [
          { key: "name", label: "Name", placeholder: "Media" },
          { key: "entities", label: "Entities", placeholder: "sensor.movies_size, sensor.shows_size", hint: "Added up. Separate several with commas." },
          { key: "color", label: "Color", placeholder: "blue" }
        ],
        addLabel: "Add category",
        hint: "Sizes in any data unit Home Assistant reports, converted to GB."
      }
    )
  ] });
}, wa = {
  rdy: ["Ready", "ok"],
  ccp: ["Cleaning", "busy"],
  ccc: ["Clean cycle done", "ok"],
  cd: ["Cat inside", "busy"],
  cst: ["Waiting to clean", "busy"],
  ec: ["Emptying", "busy"],
  br: ["Bonnet removed", "bad"],
  csf: ["Cat sensor fault", "bad"],
  csi: ["Cat sensor interrupted", "warn"],
  scf: ["Cat sensor fault at startup", "bad"],
  df1: ["Drawer almost full", "warn"],
  df2: ["Drawer almost full", "warn"],
  dfs: ["Drawer full", "bad"],
  sdf: ["Drawer full", "bad"],
  dhf: ["Dump and home position fault", "bad"],
  dpf: ["Dump position fault", "bad"],
  hpf: ["Home position fault", "bad"],
  otf: ["Motor overload", "bad"],
  pd: ["Pinch detected", "bad"],
  spf: ["Pinch detected at startup", "bad"],
  p: ["Paused", "warn"],
  pwrd: ["Powering down", "busy"],
  pwru: ["Powering up", "busy"],
  off: ["Off", "off"],
  offline: ["Offline", "bad"]
}, _a = {
  docked: ["Ready", "ok"],
  idle: ["Ready", "ok"],
  cleaning: ["Cleaning", "busy"],
  returning: ["Cleaning", "busy"],
  paused: ["Paused", "warn"],
  error: ["Error", "bad"],
  unavailable: ["Unavailable", "bad"],
  unknown: ["Unknown", "warn"]
}, $e = ["var(--system-orange)", "var(--system-purple)", "var(--system-teal)", "var(--system-pink)", "var(--system-green)", "var(--system-blue)"];
function ce(e) {
  const t = String(e?.status || "").toLowerCase(), [a, s] = wa[t] || _a[e?.state] || [e?.status || e?.state || "Unknown", "warn"];
  return t === "df1" ? { text: `${a} · 2 cycles left`, level: s } : t === "df2" ? { text: `${a} · 1 cycle left`, level: s } : { text: a, level: s };
}
const de = (e) => ce(e).level === "busy", ue = (e) => e == null ? "" : e >= 90 ? "bad" : e >= 70 ? "warn" : "", Ve = (e) => e == null ? "" : e <= 20 ? "bad" : e <= 40 ? "warn" : "", Ca = (e) => (e || []).map((t, a) => ({ ...t, color: t.color || $e[a % $e.length] }));
function x(e, t = "") {
  if (e == null || !Number.isFinite(e)) return "–";
  const a = e.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return t ? `${a} ${t}` : a;
}
function A(e) {
  const t = new Date(typeof e == "string" ? Date.parse(e) : e ?? NaN);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" });
}
function Sa(e) {
  const t = (e || []).filter((a) => a.weight !== null && a.weight !== void 0);
  return t.length === 0 ? null : t.reduce((a, s) => (Date.parse(s.weighed_at) || 0) > (Date.parse(a.weighed_at) || 0) ? s : a);
}
function He(e) {
  const t = (e || []).filter((a) => a.visits !== null && a.visits !== void 0);
  return t.length ? t.reduce((a, s) => a + s.visits, 0) : null;
}
function Ma(e) {
  let t = null;
  return (e?.cats || []).forEach((a) => (a.visits || []).forEach((s) => {
    (!t || s > t.time) && (t = { time: s, index: a.index });
  })), t;
}
function K(e) {
  const t = new Date(e);
  return (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()) / 86400;
}
function Ke(e) {
  return !Array.isArray(e) || e.length < 2 ? null : e[e.length - 1].v - e[0].v;
}
function qe(e, t = "") {
  return e === null || !Number.isFinite(e) ? "" : `${e < 0 ? "−" : "+"}${x(Math.abs(e), t)}`;
}
const La = ({ cats: e, history: t, now: a }) => /* @__PURE__ */ c("div", { className: "lb-chart lb-today", children: [
  /* @__PURE__ */ n("div", { className: "lb-today-lanes", children: e.map((s) => {
    const l = t?.cats?.find((i) => i.index === s.index)?.visits || [];
    return /* @__PURE__ */ c("div", { className: "lb-lane", style: (
      /** @type {import('react').CSSProperties} */
      { "--cat": s.color }
    ), children: [
      /* @__PURE__ */ n("span", { className: "lb-lane-name", children: s.name }),
      /* @__PURE__ */ c("div", { className: "lb-lane-track", role: "img", "aria-label": `${s.name}: ${l.length ? l.map(A).join(", ") : "no visits yet"}`, children: [
        /* @__PURE__ */ n("span", { className: "lb-grid", style: { left: "25%" } }),
        /* @__PURE__ */ n("span", { className: "lb-grid", style: { left: "50%" } }),
        /* @__PURE__ */ n("span", { className: "lb-grid", style: { left: "75%" } }),
        l.map((i, r) => /* @__PURE__ */ n("span", { className: "lb-lane-visit", style: { left: `${K(i) * 100}%` }, children: /* @__PURE__ */ n("span", { className: "lb-lane-time", children: A(i) }) }, `${i}-${r}`)),
        /* @__PURE__ */ n("span", { className: "lb-now", style: { left: `${K(a) * 100}%` } })
      ] })
    ] }, s.index);
  }) }),
  /* @__PURE__ */ c("div", { className: "lb-axis lb-chart-axis", "aria-hidden": "true", children: [
    /* @__PURE__ */ n("span", { children: "00" }),
    /* @__PURE__ */ n("span", { children: "06" }),
    /* @__PURE__ */ n("span", { children: "12" }),
    /* @__PURE__ */ n("span", { children: "18" }),
    /* @__PURE__ */ n("span", { children: "24" })
  ] })
] }), Aa = ({ cats: e, history: t }) => {
  const a = t?.start ?? null, s = e.map((o) => t?.cats?.find((d) => d.index === o.index)?.days || Array(7).fill(0)), l = Array.from({ length: 7 }, (o, d) => s.reduce((u, h) => u + (h[d] || 0), 0)), i = Math.max(4, ...l), r = (o) => {
    if (o === 6) return "Today";
    if (a === null) return "";
    const d = new Date(a);
    return d.setDate(d.getDate() + o), d.toLocaleDateString(void 0, { weekday: "short" });
  };
  return /* @__PURE__ */ n("div", { className: "lb-chart lb-week", role: "img", "aria-label": `Visits per day: ${l.map((o, d) => `${r(d)} ${o}`).join(", ")}`, children: l.map((o, d) => /* @__PURE__ */ c("div", { className: "lb-day", children: [
    /* @__PURE__ */ c("div", { className: "lb-day-bar", children: [
      /* @__PURE__ */ n("b", { className: "lb-day-total", children: o }),
      e.map((u, h) => {
        const m = s[h][d] || 0;
        return m > 0 && /* @__PURE__ */ n("span", { className: "lb-day-part", style: { height: `${m / i * 100}%`, background: u.color } }, u.index);
      })
    ] }),
    /* @__PURE__ */ n("span", { className: "lb-day-name", children: r(d) })
  ] }, d)) });
}, za = ({ cats: e, history: t }) => /* @__PURE__ */ n("div", { className: "lb-chart lb-weight", children: e.map((a) => {
  const s = t?.cats?.find((p) => p.index === a.index)?.points || [], l = Ke(s), i = s.map((p) => p.v), r = i.length ? Math.min(...i) : 0, o = i.length ? Math.max(...i) : 1, d = Math.max((o - r) * 0.15, 0.05), u = s[0]?.t ?? 0, h = s[s.length - 1]?.t ?? 1, m = (p) => h > u ? (p - u) / (h - u) * 100 : 50, g = (p) => 100 - (p - (r - d)) / (o - r + d * 2) * 100;
  return /* @__PURE__ */ c("div", { className: "lb-weight-cat", style: (
    /** @type {import('react').CSSProperties} */
    { "--cat": a.color }
  ), children: [
    /* @__PURE__ */ c("div", { className: "lb-weight-head", children: [
      /* @__PURE__ */ n("b", { children: a.name }),
      /* @__PURE__ */ c("span", { children: [
        x(a.weight ?? i[i.length - 1] ?? null, a.weight_unit),
        l !== null && ` · ${qe(l, a.weight_unit)} in 30 days`
      ] })
    ] }),
    s.length > 1 ? /* @__PURE__ */ c("div", { className: "lb-weight-plot", children: [
      /* @__PURE__ */ c("span", { className: "lb-weight-scale", "aria-hidden": "true", children: [
        /* @__PURE__ */ n("span", { style: { top: `${g(o)}%` }, children: x(o) }),
        o !== r && /* @__PURE__ */ n("span", { style: { top: `${g(r)}%` }, children: x(r) })
      ] }),
      /* @__PURE__ */ n("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", role: "img", "aria-label": `${a.name}'s weight over 30 days, from ${x(s[0].v, a.weight_unit)} to ${x(s[s.length - 1].v, a.weight_unit)}`, children: /* @__PURE__ */ n("polyline", { points: s.map((p) => `${m(p.t).toFixed(2)},${g(p.v).toFixed(2)}`).join(" "), vectorEffect: "non-scaling-stroke" }) })
    ] }) : /* @__PURE__ */ n("div", { className: "lb-chart-empty", children: t ? "No weights in the last 30 days" : "Loading…" })
  ] }, a.index);
}) }), Ta = 5e3, xa = { today: 6e4, week: 5 * 6e4, weight: 10 * 6e4 }, Pa = 800, Da = 4e3;
function Ea(e, t) {
  const { data: a, loading: s, error: l, updatedAt: i, refresh: r } = H(
    () => E("litterbox", { endpoint: "litterbox", card_id: e }),
    { interval: Ta, backgroundInterval: Ae, enabled: t && e !== void 0, key: String(e) }
  ), [o, d] = T(
    /** @type {Object|null} */
    null
  ), u = F(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  j(() => () => clearTimeout(u.current), []);
  let h = a || null;
  if (h && o && o.until > i) {
    const { until: p, ...y } = o;
    h = {
      ...h,
      ...y,
      clean_delay: y.clean_delay !== void 0 && h.clean_delay ? { ...h.clean_delay, value: y.clean_delay } : h.clean_delay,
      globe_light: y.globe_light !== void 0 && h.globe_light ? { ...h.globe_light, value: y.globe_light } : h.globe_light
    };
  }
  const m = Le(async (p, y = {}, v = null) => {
    v && d((w) => ({ ...w?.until > Date.now() ? w : {}, ...v, until: Date.now() + Da }));
    try {
      await E("litterbox", { endpoint: "litterbox_action", card_id: e, action: p, ...y }), clearTimeout(u.current), u.current = setTimeout(r, Pa);
    } catch (w) {
      console.error(`Litter box ${p}:`, w), d(null);
    }
  }, [e, r]);
  return { box: h, loading: s && !a, error: a ? null : l, run: {
    clean: () => m("clean", {}, { status: "ccp" }),
    reset: () => m("reset"),
    setCleanDelay: (p) => m("set_clean_delay", { value: p }, { clean_delay: p }),
    setGlobeLight: (p) => m("set_globe_light", { value: p }, { globe_light: p }),
    setPanelLock: (p) => m("set_panel_lock", { value: p }, { panel_lock: p })
  } };
}
function re(e, t, a) {
  const { data: s, loading: l, error: i } = H(
    () => E("litterbox", { endpoint: "litterbox_history", card_id: e, range: t }),
    { interval: xa[t] || 6e4, enabled: a && e !== void 0, key: `${e}|${t}` }
  );
  return { history: s || null, loading: l && !s, error: s ? null : i };
}
const Oa = 4e3, Ba = [["today", "Today"], ["week", "7 days"], ["weight", "Weight"]], Ra = {
  today: "From each cat's visits-today sensor.",
  week: "Visits per day, stacked by cat.",
  weight: "Weight per cat as the robot measured it."
}, B = (e) => e.stopPropagation(), D = ({ icon: e, name: t, children: a }) => /* @__PURE__ */ c("div", { className: "lb-set-row", children: [
  e,
  /* @__PURE__ */ n("span", { className: "lb-set-name", children: t }),
  a
] }), we = ({ label: e, select: t, onChange: a, format: s = (l) => l }) => /* @__PURE__ */ n("div", { className: "lb-seg", role: "group", "aria-label": e, children: t.options.map((l) => /* @__PURE__ */ n("button", { type: "button", className: "button-reset", "aria-pressed": t.value === l, onClick: () => a(l), children: s(l) }, l)) }), _e = (e) => e && e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "), Fa = (e) => /^\d+$/.test(e) ? `${e} min` : e, ja = ({ box: e, cats: t, cardId: a, run: s, onClose: l }) => {
  const i = F(
    /** @type {HTMLDialogElement|null} */
    null
  ), r = F(
    /** @type {HTMLButtonElement|null} */
    null
  ), o = F(!1), [d, u] = T(t.length ? "today" : null), [h, m] = T(!1), [g, p] = T(() => Date.now()), { history: y } = re(a, d || "today", !!d), v = y?.range === d ? y : null, w = re(a, "weight", t.length > 0).history, f = ce(e), k = de(e);
  j(() => {
    const b = setInterval(() => p(Date.now()), 6e4);
    return () => clearInterval(b);
  }, []), j(() => {
    if (!h) return;
    const b = setTimeout(() => m(!1), Oa);
    return () => clearTimeout(b);
  }, [h]), Qe(() => {
    const b = i.current;
    if (!b) return;
    const L = (
      /** @type {HTMLElement|null} */
      document.activeElement
    );
    return b.open || (b.showModal ? b.showModal() : b.setAttribute("open", "")), r.current?.focus(), () => {
      b.open && b.close?.(), L?.focus?.();
    };
  }, []);
  const S = () => {
    if (!h) {
      m(!0);
      return;
    }
    m(!1), s.reset();
  }, _ = [f.text, e.last_seen ? `last seen ${A(e.last_seen)}` : null].filter(Boolean).join(" · "), X = e.clean_delay || e.globe_light || e.panel_lock !== null || e.sleep, ee = e.hopper || e.firmware || e.last_seen;
  return at(
    /* @__PURE__ */ n(
      "dialog",
      {
        ref: i,
        className: "lb-overlay",
        "aria-labelledby": "lb-dialog-title",
        onCancel: (b) => {
          b.preventDefault(), l();
        },
        onKeyDown: B,
        onPointerUp: B,
        onTouchStart: B,
        onTouchMove: B,
        onTouchEnd: B,
        onContextMenu: B,
        onPointerDown: (b) => {
          b.stopPropagation(), o.current = b.target === b.currentTarget;
        },
        onClick: (b) => {
          b.stopPropagation(), b.target === b.currentTarget && o.current && l(), o.current = !1;
        },
        children: /* @__PURE__ */ c("div", { className: `lb-panel${d ? "" : " single"}`, children: [
          /* @__PURE__ */ n("div", { className: "lb-grabber", "aria-hidden": "true" }),
          /* @__PURE__ */ c("header", { className: "lb-head", children: [
            /* @__PURE__ */ n("span", { className: "lb-head-icon", "aria-hidden": "true", children: /* @__PURE__ */ n(J, { icon: "mdi:cat", size: 22 }) }),
            /* @__PURE__ */ c("div", { className: "lb-head-titles", children: [
              /* @__PURE__ */ n("h2", { id: "lb-dialog-title", className: "lb-head-title", children: e.name }),
              /* @__PURE__ */ n("div", { className: "lb-head-sub", children: _ })
            ] }),
            /* @__PURE__ */ n("button", { type: "button", ref: r, className: "button-reset lb-round", "aria-label": "Close", onClick: l, children: /* @__PURE__ */ n(xt, { size: 20, "aria-hidden": "true" }) })
          ] }),
          /* @__PURE__ */ c("div", { className: "lb-panes", children: [
            d && /* @__PURE__ */ c("div", { className: "lb-view-pane", children: [
              /* @__PURE__ */ n("div", { className: "lb-seg lb-tabs", role: "tablist", "aria-label": "History", children: Ba.map(([b, L]) => /* @__PURE__ */ n("button", { type: "button", role: "tab", className: "button-reset", "aria-selected": d === b, "aria-pressed": d === b, onClick: () => u(b), children: L }, b)) }),
              /* @__PURE__ */ c("div", { className: "lb-viewer", role: "tabpanel", children: [
                t.length > 1 && /* @__PURE__ */ n("div", { className: "lb-legend", children: t.map((b) => /* @__PURE__ */ n("span", { style: (
                  /** @type {import('react').CSSProperties} */
                  { "--cat": b.color }
                ), children: b.name }, b.index)) }),
                v ? d === "today" ? /* @__PURE__ */ n(La, { cats: t, history: v, now: g }) : d === "week" ? /* @__PURE__ */ n(Aa, { cats: t, history: v }) : /* @__PURE__ */ n(za, { cats: t, history: v }) : /* @__PURE__ */ n("div", { className: "lb-chart-empty", children: "Loading…" }),
                /* @__PURE__ */ n("div", { className: "lb-viewer-note", children: Ra[d] })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "lb-side", children: [
              /* @__PURE__ */ c("div", { className: "lb-side-scroll", children: [
                (e.waste !== null || e.litter !== null) && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Levels" }),
                  e.waste !== null && /* @__PURE__ */ c("div", { className: `lb-part ${ue(e.waste)}`, children: [
                    /* @__PURE__ */ n("span", { className: "lb-part-name", children: "Waste drawer" }),
                    /* @__PURE__ */ c("span", { className: "lb-part-value", children: [
                      Math.round(e.waste),
                      "%",
                      e.waste >= 70 ? " · empty soon" : ""
                    ] }),
                    /* @__PURE__ */ n("div", { className: "lb-bar", children: /* @__PURE__ */ n("div", { style: { width: `${e.waste}%` } }) })
                  ] }),
                  e.litter !== null && /* @__PURE__ */ c("div", { className: `lb-part ${Ve(e.litter)}`, children: [
                    /* @__PURE__ */ n("span", { className: "lb-part-name", children: "Litter" }),
                    /* @__PURE__ */ c("span", { className: "lb-part-value", children: [
                      Math.round(e.litter),
                      "%",
                      e.litter <= 40 ? " · top up" : ""
                    ] }),
                    /* @__PURE__ */ n("div", { className: "lb-bar", children: /* @__PURE__ */ n("div", { style: { width: `${e.litter}%` } }) })
                  ] })
                ] }),
                t.length > 0 && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Cats" }),
                  t.map((b) => {
                    const L = Ke(w?.cats?.find((te) => te.index === b.index)?.points);
                    return /* @__PURE__ */ c("div", { className: "lb-cat-line", style: (
                      /** @type {import('react').CSSProperties} */
                      { "--cat": b.color }
                    ), children: [
                      /* @__PURE__ */ n("i", { "aria-hidden": "true" }),
                      /* @__PURE__ */ n("b", { children: b.name }),
                      /* @__PURE__ */ n("span", { className: "lb-cat-weight", children: x(b.weight, b.weight_unit) }),
                      /* @__PURE__ */ n("span", { className: "lb-cat-sub", children: b.visits !== null ? `${b.visits} ${b.visits === 1 ? "visit" : "visits"} today` : "" }),
                      /* @__PURE__ */ n("span", { className: "lb-cat-change", children: L !== null ? `${qe(L, b.weight_unit)} / 30 d` : "" })
                    ] }, b.index);
                  })
                ] }),
                X && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Settings" }),
                  e.clean_delay && e.clean_delay.options.length > 0 && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(ye, { size: 18, "aria-hidden": "true" }), name: "Clean after", children: /* @__PURE__ */ n(we, { label: "Clean after", select: e.clean_delay, onChange: s.setCleanDelay, format: Fa }) }),
                  e.globe_light && e.globe_light.options.length > 0 && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(Re, { size: 18, "aria-hidden": "true" }), name: "Globe light", children: /* @__PURE__ */ n(we, { label: "Globe light", select: e.globe_light, onChange: s.setGlobeLight, format: _e }) }),
                  e.panel_lock !== null && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(ft, { size: 18, "aria-hidden": "true" }), name: "Panel lock", children: /* @__PURE__ */ n(
                    "button",
                    {
                      type: "button",
                      role: "switch",
                      className: "button-reset lb-switch-hit",
                      "aria-checked": e.panel_lock,
                      "aria-label": "Panel lock",
                      onClick: () => s.setPanelLock(!e.panel_lock),
                      children: /* @__PURE__ */ n("span", { className: "lb-switch" })
                    }
                  ) }),
                  e.sleep && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(vt, { size: 18, "aria-hidden": "true" }), name: "Sleep mode", children: /* @__PURE__ */ c("span", { className: "lb-set-value", children: [
                    A(e.sleep.start),
                    " – ",
                    A(e.sleep.end)
                  ] }) })
                ] }),
                ee && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Device" }),
                  e.hopper && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(Lt, { size: 18, "aria-hidden": "true" }), name: "Hopper", children: /* @__PURE__ */ n("span", { className: "lb-set-value", children: _e(e.hopper) }) }),
                  e.firmware && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(pt, { size: 18, "aria-hidden": "true" }), name: "Firmware", children: /* @__PURE__ */ n("span", { className: `lb-set-value${e.firmware.update ? " lb-update" : ""}`, children: e.firmware.update ? `Update to ${e.firmware.latest || "new version"}` : e.firmware.installed ? `${e.firmware.installed} · up to date` : "Up to date" }) }),
                  e.last_seen && /* @__PURE__ */ n(D, { icon: /* @__PURE__ */ n(ye, { size: 18, "aria-hidden": "true" }), name: "Last seen", children: /* @__PURE__ */ n("span", { className: "lb-set-value", children: A(e.last_seen) }) })
                ] })
              ] }),
              /* @__PURE__ */ n("div", { className: "lb-primary", children: /* @__PURE__ */ c("div", { className: `lb-actions${e.resettable ? "" : " single"}`, children: [
                /* @__PURE__ */ c("button", { type: "button", className: "button-reset lb-action accent", disabled: k || e.state === "unavailable", onClick: s.clean, children: [
                  /* @__PURE__ */ n(Fe, { size: 18, "aria-hidden": "true" }),
                  k ? `${f.text}…` : "Clean now"
                ] }),
                e.resettable && /* @__PURE__ */ c("button", { type: "button", className: `button-reset lb-action${h ? " confirm" : ""}`, onClick: S, children: [
                  /* @__PURE__ */ n(Ct, { size: 18, "aria-hidden": "true" }),
                  h ? "Tap to reset" : "Reset"
                ] })
              ] }) })
            ] })
          ] })
        ] })
      }
    ),
    document.body
  );
}, Ia = ({ box: e, cats: t, today: a }) => {
  const s = He(t), l = Sa(t), i = Ma(a);
  return /* @__PURE__ */ c("div", { className: "lb-stats", children: [
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ n("span", { className: "lb-stat-name", children: "Visits today" }),
      /* @__PURE__ */ n("b", { children: s ?? "–" })
    ] }),
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ n("span", { className: "lb-stat-name", children: l && t.length > 1 ? `${l.name}'s weight` : "Cat weight" }),
      /* @__PURE__ */ c("b", { children: [
        l ? x(l.weight) : "–",
        l?.weight_unit && /* @__PURE__ */ n("small", { children: l.weight_unit })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ n("span", { className: "lb-stat-name", children: "Last visit" }),
      /* @__PURE__ */ n("b", { children: i ? A(i.time) : e.last_seen && !t.length ? A(e.last_seen) : "–" })
    ] })
  ] });
}, Ce = ({ name: e, value: t, level: a }) => /* @__PURE__ */ c("div", { className: `lb-level ${a}`, children: [
  /* @__PURE__ */ c("div", { className: "lb-level-head", children: [
    /* @__PURE__ */ n("span", { children: e }),
    /* @__PURE__ */ n("b", { children: t === null ? "–" : `${Math.round(t)}%` })
  ] }),
  /* @__PURE__ */ n("div", { className: "lb-bar", role: "meter", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t ?? void 0, children: /* @__PURE__ */ n("div", { style: { width: `${t ?? 0}%` } }) })
] }), Ua = ({ box: e }) => {
  const t = [
    e.waste !== null && /* @__PURE__ */ n(Ce, { name: "Waste drawer", value: e.waste, level: ue(e.waste) }, "waste"),
    e.litter !== null && /* @__PURE__ */ n(Ce, { name: "Litter", value: e.litter, level: Ve(e.litter) }, "litter")
  ].filter(Boolean);
  return t.length ? /* @__PURE__ */ n("div", { className: "lb-levels", children: t }) : null;
}, Ga = ({ cats: e, today: t, now: a }) => {
  const s = `${K(a) * 100}%`;
  return /* @__PURE__ */ c("div", { className: "lb-timelines", style: (
    /** @type {import('react').CSSProperties} */
    { "--rows": e.length }
  ), children: [
    /* @__PURE__ */ n("span", { className: "lb-timelines-title", children: "Today" }),
    e.map((l) => {
      const i = t?.cats?.find((r) => r.index === l.index)?.visits || [];
      return /* @__PURE__ */ c("div", { className: "lb-cat-row", style: (
        /** @type {import('react').CSSProperties} */
        { "--cat": l.color }
      ), children: [
        /* @__PURE__ */ n("b", { className: "lb-cat-name", children: l.name }),
        /* @__PURE__ */ c("div", { className: "lb-track", role: "img", "aria-label": `${l.name}: ${i.length ? i.map(A).join(", ") : "no visits yet"} today`, children: [
          i.map((r, o) => /* @__PURE__ */ n("span", { className: "lb-visit", style: { left: `${K(r) * 100}%` } }, `${r}-${o}`)),
          /* @__PURE__ */ n("span", { className: "lb-now", style: { left: s } })
        ] }),
        /* @__PURE__ */ n("span", { className: "lb-cat-count", children: l.visits !== null ? `${l.visits} ${l.visits === 1 ? "visit" : "visits"}` : "" })
      ] }, l.index);
    }),
    /* @__PURE__ */ c("div", { className: "lb-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ n("span", { children: "00" }),
      /* @__PURE__ */ n("span", { children: "06" }),
      /* @__PURE__ */ n("span", { children: "12" }),
      /* @__PURE__ */ n("span", { children: "18" }),
      /* @__PURE__ */ n("span", { children: "24" })
    ] })
  ] });
}, Wa = ({ box: e, onClean: t }) => {
  const a = de(e);
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      className: "button-reset two-tone-header-action lb-clean",
      "aria-label": "Clean now",
      title: "Clean now",
      disabled: a || e.state === "unavailable",
      onClick: t,
      children: /* @__PURE__ */ n(Fe, { size: 19, "aria-hidden": "true" })
    }
  );
}, Se = "mdi:cat", Va = "linear-gradient(180deg, #d58cf7, #9b3fd6)", Ha = { "": "var(--system-purple)", warn: "var(--system-orange)", bad: "var(--system-red)" }, Ka = ({ config: e }) => {
  const t = e.tileSize === "quarter" || e.tileSize === "half" ? e.tileSize : "full", { box: a, loading: s, error: l, run: i } = Ea(e.id, !!e.entity_id), r = Ca(a?.cats), { history: o } = re(e.id, "today", !!a && r.some((f) => f.visits !== null) && t !== "quarter"), [d, u] = T(!1), [h, m] = T(() => Date.now());
  j(() => {
    if (t !== "full") return;
    const f = setInterval(() => m(Date.now()), 6e4);
    return () => clearInterval(f);
  }, [t]);
  const g = a ? ce(a) : null, p = d && a && /* @__PURE__ */ n(ja, { box: a, cats: r, cardId: e.id, run: i, onClose: () => u(!1) });
  if (t === "quarter") {
    const f = e.title || a?.name || "Litter box", k = a ? ue(a.waste) : "", S = a ? de(a) : !1, _ = a ? S || g.level === "bad" || a.waste === null ? g.text : `Drawer ${Math.round(a.waste)}%` : s ? "Loading…" : "Unavailable";
    return /* @__PURE__ */ c("div", { className: "ha-control-card litterbox-tile", children: [
      /* @__PURE__ */ c("div", { className: `ha-tile has-dialog ${S ? "on" : "off"}`, children: [
        /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            className: "button-reset ha-tile-open",
            "aria-haspopup": "dialog",
            "aria-label": `${f}, ${_}. Show details`,
            disabled: !a,
            onClick: () => u(!0)
          }
        ),
        /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            className: "button-reset lb-ring",
            style: (
              /** @type {import('react').CSSProperties} */
              { "--p": a?.waste ?? 0, "--c": Ha[k] }
            ),
            "aria-label": `${f}: clean now`,
            disabled: !a || S,
            onClick: i.clean,
            children: /* @__PURE__ */ n(J, { icon: e.icon || Se, size: 18 })
          }
        ),
        /* @__PURE__ */ c("div", { className: "ha-tile-content", children: [
          /* @__PURE__ */ n("div", { className: "ha-tile-name", title: f, children: f }),
          /* @__PURE__ */ n("div", { className: "ha-tile-state", children: _ })
        ] })
      ] }),
      p
    ] });
  }
  let y;
  if (!e.entity_id) y = /* @__PURE__ */ n(I, { message: "Choose the litter box's vacuum entity in the card settings." });
  else if (!a) y = /* @__PURE__ */ n(I, { message: s ? "Loading…" : `Couldn't load the litter box${l ? `: ${l}` : ""}` });
  else {
    const f = t === "full" && r.some((k) => k.visits !== null);
    y = /* @__PURE__ */ c($, { children: [
      /* @__PURE__ */ n(Ia, { box: a, cats: r, today: o }),
      /* @__PURE__ */ n(Ua, { box: a }),
      f && /* @__PURE__ */ n(Ga, { cats: r.filter((k) => k.visits !== null), today: o, now: h })
    ] });
  }
  const v = a ? He(r) : null, w = a ? [g.text, a.last_seen ? `last seen ${A(a.last_seen)}` : v !== null ? `${v} visits today` : null].filter(Boolean).join(" · ") : void 0;
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ n(
      Y,
      {
        className: `litterbox-card size-${t} status-${g?.level || "none"}`,
        title: e.title || a?.name || "Litter box",
        subtitle: w,
        icon: e.icon || Se,
        iconBackground: e.iconBackground || Va,
        iconColor: e.iconColor || "#fff",
        onHeaderClick: a ? () => u(!0) : void 0,
        headerLabel: a ? `${a.name} details` : void 0,
        actions: a && /* @__PURE__ */ n(Wa, { box: a, onClean: i.clean }),
        children: /* @__PURE__ */ n("div", { className: "lb-body", children: y })
      }
    ),
    p
  ] });
}, Ye = [
  { key: "status", label: "Status code", domains: ["sensor"], pattern: "sensor.<p>_status_code" },
  { key: "waste", label: "Waste drawer", domains: ["sensor"], pattern: "sensor.<p>_waste_drawer" },
  { key: "litter", label: "Litter level", domains: ["sensor"], pattern: "sensor.<p>_litter_level" },
  { key: "last_seen", label: "Last seen", domains: ["sensor"], pattern: "sensor.<p>_last_seen" },
  { key: "hopper", label: "Hopper", domains: ["sensor"], pattern: "sensor.<p>_hopper_status" },
  { key: "reset", label: "Reset button", domains: ["button"], pattern: "button.<p>_reset" },
  { key: "clean_delay", label: "Clean cycle wait time", domains: ["select"], pattern: "select.<p>_clean_cycle_wait_time_minutes" },
  { key: "globe_light", label: "Globe light", domains: ["select"], pattern: "select.<p>_globe_light" },
  { key: "panel_lock", label: "Panel lockout", domains: ["switch"], pattern: "switch.<p>_panel_lockout" },
  { key: "sleep_start", label: "Sleep start", domains: ["sensor"], pattern: "sensor.<p>_sleep_mode_start_time" },
  { key: "sleep_end", label: "Sleep end", domains: ["sensor"], pattern: "sensor.<p>_sleep_mode_end_time" },
  { key: "firmware", label: "Firmware", domains: ["update"], pattern: "update.<p>_firmware" }
], qa = (e, t) => {
  const a = { ...e, entity_id: t }, s = /^vacuum\.(.+?)_litter_box$/.exec(t || "")?.[1];
  if (!s) return a;
  for (const { key: l, pattern: i } of Ye)
    a[l] || (a[l] = i.replace("<p>", s));
  return a;
}, Ya = ({ config: e, onChange: t }) => {
  const a = (s) => (l) => t(Q(e, [s], l));
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ c(U, { title: "Litter box", children: [
      /* @__PURE__ */ n(
        me,
        {
          label: "Vacuum entity",
          value: e.entity_id,
          onChange: (s) => t(qa(e, s)),
          domains: ["vacuum"],
          placeholder: "vacuum.litter_robot_4_litter_box",
          clearable: !1,
          hint: "For a Litter-Robot, the other entities below are filled in for you."
        }
      ),
      /* @__PURE__ */ n(M, { label: "Name", value: e.name, onChange: a("name"), placeholder: "From Home Assistant" })
    ] }),
    /* @__PURE__ */ n(U, { title: "Entities", description: "Optional entities of the litter box. Those left empty are hidden.", children: Ye.map(({ key: s, label: l, domains: i, pattern: r }) => /* @__PURE__ */ n(me, { label: l, domains: i, value: e[s], onChange: a(s), placeholder: r.replace("<p>", "litter_robot_4") }, s)) }),
    /* @__PURE__ */ n(
      Z,
      {
        label: "Cats",
        items: Array.isArray(e.cats) ? e.cats : [],
        onChange: a("cats"),
        columns: [
          { key: "name", label: "Name", placeholder: "e.g. Pepper" },
          { key: "weight", label: "Weight", placeholder: "sensor.pepper_weight", entity: ["sensor"] },
          { key: "visits", label: "Visits today", placeholder: "sensor.pepper_visits_today", entity: ["sensor"] },
          { key: "color", label: "Color", placeholder: "Optional, e.g. #ff9f0a" }
        ],
        addLabel: "Add cat",
        max: 6,
        hint: "Each cat gets its own timeline on the full size card and in the details."
      }
    )
  ] });
}, P = {
  ok: { rank: 0, label: "OK", tone: "green" },
  unknown: { rank: 1, label: "Unknown", tone: "gray" },
  stale: { rank: 2, label: "Stale", tone: "orange" },
  warn: { rank: 2, label: "Filling up", tone: "orange" },
  failed: { rank: 3, label: "Failed", tone: "red" }
}, G = 3600, q = 24 * G;
function Za(e) {
  return e < 60 ? "just now" : e < G ? `${Math.round(e / 60)} min ago` : e < 2 * q ? `${Math.round(e / G)} h ago` : `${Math.round(e / q)} d ago`;
}
function Qa(e) {
  return e < G ? `in ${Math.max(1, Math.round(e / 60))} min` : e < 2 * q ? `in ${Math.round(e / G)} h` : `in ${Math.round(e / q)} d`;
}
function le(e) {
  const t = ["B", "kB", "MB", "GB", "TB", "PB"];
  let a = Math.max(0, e), s = 0;
  for (; a >= 1e3 && s < t.length - 1; )
    a /= 1e3, s += 1;
  return `${a >= 10 || s === 0 ? Math.round(a) : a.toFixed(1)} ${t[s]}`;
}
function Ja(e, t) {
  const a = e.type || null, s = { name: e.name, kind: e.kind === "usage" ? "usage" : "age", icon: e.icon || null, type: a, section: e.section === "maintenance" ? "maintenance" : "backups", last: null }, l = (...u) => [a, ...u].filter(Boolean).join(" · ");
  if (e.error) return { ...s, state: "unknown", value: "–", detail: l(e.error) };
  if (e.kind === "usage") {
    if (!(e.total > 0) || e.used == null) return { ...s, state: "unknown", value: "–", detail: l("No data yet") };
    const u = e.used / e.total * 100, h = u > e.failAbove ? "failed" : u > e.warnAbove ? "warn" : "ok";
    return { ...s, state: h, percent: u, value: `${Math.round(u)} %`, detail: l(`${le(e.total - e.used)} free of ${le(e.total)}`) };
  }
  const i = [];
  if (e.count != null && i.push(e.count === 1 ? "1 snapshot" : `${Math.round(e.count)} snapshots`), e.size != null && i.push(le(e.size)), e.next != null && e.next > t && i.push(`next ${Qa(e.next - t)}`), e.last == null)
    return { ...s, state: e.failed ? "failed" : "unknown", value: "–", detail: l(e.failed ? "Last run failed" : "No backup yet") };
  const r = Math.max(0, t - e.last), o = e.failed ? "failed" : r > e.staleAfter * G ? "stale" : "ok", d = e.failed ? ["Last run failed", ...i] : i;
  return { ...s, last: e.last, state: o, value: Za(r), detail: l(...d) };
}
function Xa(e, t, a = !1) {
  const s = (Array.isArray(e?.rows) ? e.rows : []).map((m) => Ja(m, t)), l = (m) => a ? [...m].sort((g, p) => P[p.state].rank - P[g.state].rank) : m, i = l(s.filter((m) => m.section === "backups")), r = l(s.filter((m) => m.section === "maintenance")), o = s.find((m) => m.kind === "usage") || null, d = Object.fromEntries(Object.keys(P).map((m) => [m, 0]));
  s.forEach((m) => {
    d[m.state] += 1;
  });
  const u = s.length ? s.reduce((m, g) => P[g.state].rank > P[m].rank ? g.state : m, "ok") : "unknown", h = i.filter((m) => m.state === "ok").length;
  return { rows: [...i, ...r], backups: i, maintenance: r, datastore: o, healthy: h, worst: u, counts: d };
}
function en(e) {
  const t = e.backups.length;
  return t ? `${e.healthy}/${t} ${t === 1 ? "backup" : "backups"} healthy` : "No backups";
}
const tn = 60 * 1e3;
function an(e, t, a) {
  const s = e !== void 0 && a, { data: l, loading: i, error: r } = H(
    () => E("backups", { card_id: e }),
    { interval: tn, backgroundInterval: Te, enabled: s, key: `${e}|${t}` }
  );
  return { data: l, loading: s && i && !l, error: s ? r : null };
}
const nn = "linear-gradient(180deg, #34c759, #248a3d)", sn = ({ row: e }) => /* @__PURE__ */ c("li", { className: `backups-row is-${e.state}`, children: [
  /* @__PURE__ */ n("span", { className: "backups-dot", "aria-hidden": "true" }),
  e.icon && /* @__PURE__ */ n(J, { icon: e.icon, size: 16, className: "backups-icon" }),
  /* @__PURE__ */ c("span", { className: "backups-text", children: [
    /* @__PURE__ */ n("span", { className: "backups-name", children: e.name }),
    e.detail && /* @__PURE__ */ n("span", { className: "backups-detail", title: e.detail, children: e.detail })
  ] }),
  e.state !== "ok" && /* @__PURE__ */ n(Pe, { tone: P[e.state].tone, className: "backups-pill", children: P[e.state].label }),
  /* @__PURE__ */ n(
    "span",
    {
      className: "backups-value",
      title: e.last ? `Last good backup ${ze(new Date(e.last * 1e3).toISOString())}` : void 0,
      children: e.value
    }
  )
] }), ln = ({ config: e }) => {
  const t = [
    ...Array.isArray(e.items) ? e.items : [],
    ...Array.isArray(e.maintenance) ? e.maintenance : []
  ], { data: a, loading: s, error: l } = an(e.id, JSON.stringify(t), t.length > 0), i = xe(), r = Xa(a, i.getTime() / 1e3, e.problemsFirst !== !1), o = Math.min(3, Math.max(1, Number(e.colSpan) || 1)), d = P[r.worst], u = r.datastore, h = t.length ? a ? null : s ? "Loading…" : `Couldn't load the backups${l ? `: ${l}` : ""}` : "Add the backups to show in the settings", m = h ? null : u ? /* @__PURE__ */ c("span", { className: `backups-store is-${u.state}`, title: `${u.name}: ${u.detail}`, children: [
    /* @__PURE__ */ n("span", { className: "backups-store-label", children: u.name }),
    /* @__PURE__ */ n("span", { className: "backups-store-bar", "aria-hidden": "true", children: /* @__PURE__ */ n("span", { style: { width: `${Math.min(100, u.percent || 0)}%` } }) }),
    /* @__PURE__ */ n("span", { className: "backups-store-value", children: u.value })
  ] }) : /* @__PURE__ */ n(Pe, { tone: d.tone, children: d.label }), g = (p) => /* @__PURE__ */ n("ul", { className: "backups-list", style: { "--list-cols": o }, children: p.map((y, v) => /* @__PURE__ */ n(sn, { row: y }, `${v}-${y.name}`)) });
  return /* @__PURE__ */ n(
    Y,
    {
      className: `backups-card is-${r.worst}`,
      title: e.title || "Backups",
      subtitle: h ? s ? "Loading…" : "No data" : en(r),
      icon: e.icon || "lu-DatabaseBackup",
      iconBackground: e.iconBackground || nn,
      iconColor: e.iconColor || "#fff",
      url: e.url,
      actions: m,
      children: h ? /* @__PURE__ */ n(I, { message: h }) : /* @__PURE__ */ c($, { children: [
        g(r.backups),
        r.maintenance.length > 0 && /* @__PURE__ */ c("section", { className: "backups-section", children: [
          /* @__PURE__ */ n("h3", { className: "backups-section-title", children: e.maintenanceTitle || "Maintenance" }),
          g(r.maintenance)
        ] })
      ] })
    }
  );
}, rn = ({ config: e, onChange: t }) => {
  const a = (s) => (l) => t(Q(e, [s], l));
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ n(U, { title: "Card", children: /* @__PURE__ */ n(M, { label: "Title", value: e.title, onChange: a("title"), placeholder: "Backups" }) }),
    /* @__PURE__ */ n(
      Z,
      {
        label: "Backups",
        items: Array.isArray(e.items) ? e.items : [],
        onChange: a("items"),
        columns: [
          { key: "name", label: "Name", placeholder: "docker-node-01" },
          { key: "query", label: "PromQL", placeholder: 'pbs_snapshot_last_timestamp_seconds{backup_id="300"}' },
          { key: "entity_id", label: "Or entity", placeholder: "sensor.backup_last_successful_automatic_backup", entity: ["sensor"] },
          { key: "staleAfter", label: "Stale after (h)", placeholder: "30" }
        ],
        addLabel: "Add backup",
        hint: "The time of the last good backup, in Unix seconds from Prometheus or a timestamp entity."
      }
    )
  ] });
}, hn = {
  id: "glassboard-cards",
  name: "Glassboard Cards",
  register(e) {
    e.registerCard("printer", {
      Component: Gt,
      headerIcon: !0,
      name: "3D Printer",
      description: "Progress, temperatures, spools and controls of a Bambu Lab printer",
      icon: "mdi:printer-3d-nozzle",
      sizes: ["half", "1"],
      defaults: { printer: "" },
      Editor: Vt
    }), e.registerCard("storage", {
      Component: ya,
      headerIcon: !0,
      name: "Storage",
      description: "How full a volume is and what takes the space",
      icon: "lu-HardDrive",
      sizes: ["half", "1", "2", "3"],
      defaults: { colSpan: 2 },
      Editor: $a
    }), e.registerCard("litterbox", {
      Component: Ka,
      headerIcon: !0,
      name: "Litter box",
      description: "Waste drawer, litter level, visits and weight of each cat",
      icon: "mdi:cat",
      sizes: ["quarter", "half", "1"],
      defaults: { entity_id: "" },
      Editor: Ya
    }), e.registerCard("backups", {
      Component: ln,
      headerIcon: !0,
      rows: !0,
      name: "Backups",
      description: "How old the last good backup of each source is, and whether it failed",
      icon: "lu-DatabaseBackup",
      sizes: ["1", "2", "3"],
      defaults: { items: [] },
      Editor: rn
    });
  }
};
export {
  hn as default
};
