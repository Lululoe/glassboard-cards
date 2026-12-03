import { jsx as n, Fragment as k, jsxs as d } from "react/jsx-runtime";
import { forwardRef as De, createElement as de, useState as M, useRef as V, useEffect as F, useCallback as Re, useId as ct, useLayoutEffect as dt } from "react";
import { usePolling as H, callService as P, BACKGROUND_FAST as xe, useCardNotice as Fe, TwoToneBase as Z, EmptyState as B, Group as D, TextField as C, ListField as pe, setIn as R, Icon as U, formatRelativeTime as ut, formatFullTime as Ue, chartColor as ht, useElementSize as be, useTheme as mt, BACKGROUND_SLOW as ge, useNow as je, SegmentedField as le, NumberField as pt, EntityListPicker as Ie, EntityPicker as ue, Field as bt, usageLevel as gt, formatUsage as Ne, UsageBar as ft, ToggleField as yt, StatusPill as Ge } from "@glassboard/sdk";
import { createPortal as vt } from "react-dom";
const ke = {
  running: { kind: "running", label: "Printing" },
  prepare: { kind: "running", label: "Preparing" },
  slicing: { kind: "running", label: "Slicing" },
  init: { kind: "running", label: "Starting" },
  pause: { kind: "paused", label: "Paused" },
  failed: { kind: "failed", label: "Failed" },
  finish: { kind: "finished", label: "Finished" },
  idle: { kind: "idle", label: "Ready" }
}, Nt = { kind: "offline", label: "Offline" }, kt = /* @__PURE__ */ new Set(["idle", "printing", "unknown", "offline", "paused_user"]), $e = { paused_filament_runout: "Filament ran out" };
function j(e) {
  return Object.hasOwn(ke, e) ? ke[e] : Nt;
}
function $t(e) {
  if (e == null) return "";
  const t = Math.max(1, Math.round(e)), a = Math.floor(t / 60);
  return a === 0 ? `${t}m` : t % 60 ? `${a}h ${t % 60}m` : `${a}h`;
}
function ie(e, t = /* @__PURE__ */ new Date()) {
  const a = new Date(e || NaN);
  if (Number.isNaN(a.getTime())) return "";
  const s = a.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return a.toDateString() === t.toDateString() ? s : `${a.toLocaleDateString(void 0, { weekday: "short" })} ${s}`;
}
function Ve(e) {
  if (!e || kt.has(e)) return "";
  if (Object.hasOwn($e, e)) return $e[e];
  const t = e.replace(/^paused_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Y = (...e) => e.filter(Boolean).join(" · ");
function We(e) {
  const { kind: t } = j(e.status);
  return t === "idle" || t === "offline" ? 0 : t === "finished" ? 100 : Math.min(100, Math.max(0, Math.round(e.progress ?? 0)));
}
function He(e, t = /* @__PURE__ */ new Date()) {
  const { kind: a } = j(e.status), s = `${We(e)}%`, l = $t(e.remaining), i = Ve(e.stage);
  switch (a) {
    case "running": {
      const r = ie(e.endTime, t), o = e.status !== "running";
      return {
        big: s,
        time: o && i || (l ? `${l} left` : i || "Printing"),
        detail: r ? `Done at ${r}` : ""
      };
    }
    case "paused":
      return { big: s, time: i || "Paused", detail: l ? `${l} still to go` : "" };
    case "failed": {
      const r = ie(e.changedAt, t);
      return { big: s, time: e.error || i || "Print failed", detail: r ? `Stopped at ${r}` : "" };
    }
    case "finished": {
      const r = ie(e.endTime, t);
      return {
        big: "100%",
        time: r ? `Finished at ${r}` : "Finished",
        detail: Y(e.weight !== null && `${Math.round(e.weight)} g`, e.length !== null && `${e.length} m`)
      };
    }
    case "idle":
      return { big: "Ready", time: "Nothing printing", detail: e.humidity !== null ? `AMS at ${e.humidity}% humidity` : "" };
    default:
      return { big: "Offline", time: "Can't reach the printer", detail: "" };
  }
}
const we = (e) => Y(e.slot, e.empty ? "empty" : e.name, e.active && "in use").replace(/ · /g, ", ");
function wt(e) {
  if (!e) return [];
  const { kind: t } = j(e.status), a = e.name || "Printer", s = e.job ? ` ${e.job}` : "", l = t === "paused" && /^paused_/.test(e.stage || "") && e.stage !== "paused_user";
  if (t === "failed" || l || e.error && t !== "idle" && t !== "finished") {
    const i = e.error || Ve(e.stage) || (t === "failed" ? "Print failed" : "");
    return [{ level: "alert", title: `${a}: ${i || "Print stopped"}` }];
  }
  if (t === "paused") return [{ level: "todo", title: `${a}: print paused` }];
  if (t === "running") {
    const i = Number.isFinite(e.progress) ? ` · ${Math.round(e.progress)} %` : "";
    return [{ level: "activity", title: `${a}: printing${s}${i}` }];
  }
  return [];
}
const _t = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Ct = (e) => e.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (t, a, s) => s ? s.toUpperCase() : a.toLowerCase()
), _e = (e) => {
  const t = Ct(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, Ke = (...e) => e.filter((t, a, s) => !!t && t.trim() !== "" && s.indexOf(t) === a).join(" ").trim(), St = (e) => {
  for (const t in e)
    if (t.startsWith("aria-") || t === "role" || t === "title")
      return !0;
};
var Mt = {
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
const At = De(
  ({
    color: e = "currentColor",
    size: t = 24,
    strokeWidth: a = 2,
    absoluteStrokeWidth: s,
    className: l = "",
    children: i,
    iconNode: r,
    ...o
  }, c) => de(
    "svg",
    {
      ref: c,
      ...Mt,
      width: t,
      height: t,
      stroke: e,
      strokeWidth: s ? Number(a) * 24 / Number(t) : a,
      className: Ke("lucide", l),
      ...!i && !St(o) && { "aria-hidden": "true" },
      ...o
    },
    [
      ...r.map(([u, h]) => de(u, h)),
      ...Array.isArray(i) ? i : [i]
    ]
  )
);
const _ = (e, t) => {
  const a = De(
    ({ className: s, ...l }, i) => de(At, {
      ref: i,
      iconNode: t,
      className: Ke(
        `lucide-${_t(_e(e))}`,
        `lucide-${e}`,
        s
      ),
      ...l
    })
  );
  return a.displayName = _e(e), a;
};
const Lt = [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
], Tt = _("arrow-down", Lt);
const zt = [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
], Pt = _("arrow-up", zt);
const Ot = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], Et = _("chevron-down", Ot);
const Bt = [
  ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
], Ce = _("clock", Bt);
const Dt = [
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
], Rt = _("cpu", Dt);
const xt = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
], qe = _("lightbulb", xt);
const Ft = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], Ut = _("lock", Ft);
const jt = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], It = _("moon", jt);
const Gt = [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
], Vt = _("pause", Gt);
const Wt = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], Ht = _("play", Wt);
const Kt = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
], qt = _("plus", Kt);
const Yt = [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
], Zt = _("power", Yt);
const Qt = [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
], Ye = _("rotate-cw", Qt);
const Jt = [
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
], Xt = _("sparkles", Jt);
const ea = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], ta = _("square", ea);
const aa = [
  ["path", { d: "M10 11v6", key: "nco0om" }],
  ["path", { d: "M14 11v6", key: "outv1u" }],
  ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
], na = _("trash-2", aa);
const sa = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], la = _("x", sa), ia = 3e3, ra = 800, oa = 2500;
function ca(e, t) {
  const { data: a, loading: s, error: l, updatedAt: i, refresh: r } = H(
    () => P("printer", { endpoint: "printer", card_id: e }),
    { interval: ia, backgroundInterval: xe, enabled: t && e !== void 0, key: String(e) }
  ), [o, c] = M(
    /** @type {Object|null} */
    null
  ), u = V(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  F(() => () => clearTimeout(u.current), []);
  const h = a && o && o.until > i ? { ...a, ...o.values } : a, m = Re(async (p, y) => {
    c({ values: y, until: Date.now() + oa });
    try {
      await P("printer", { endpoint: "action", card_id: e, action: p }), clearTimeout(u.current), u.current = setTimeout(r, ra);
    } catch (v) {
      console.error(`Printer ${p}:`, v), c(null);
    }
  }, [e, r]);
  return { printer: h, loading: s && !a, error: a ? null : l, run: {
    pause: () => m("pause", { status: "pause" }),
    resume: () => m("resume", { status: "running" }),
    stop: () => m("stop", { status: "idle" }),
    toggleLight: () => h?.light === "on" ? m("light_off", { light: "off" }) : m("light_on", { light: "on" })
  } };
}
const da = "linear-gradient(180deg, #5ee07f, #24b04a)", ua = 3e3, ha = {
  running: "var(--system-green)",
  paused: "var(--system-orange)",
  failed: "var(--system-red)",
  finished: "var(--system-green)"
}, q = (e) => e === null ? "–" : `${Math.round(e)}°`, ma = ({ printer: e, run: t }) => {
  const [a, s] = M(!1), l = V(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  F(() => () => clearTimeout(l.current), []);
  const { kind: i } = j(e.status), r = () => {
    clearTimeout(l.current), s(!a), a ? t.stop() : l.current = setTimeout(() => s(!1), ua);
  }, o = i === "running" || i === "paused";
  return /* @__PURE__ */ d("div", { className: "printer-buttons", children: [
    i === "running" && e.controls.pause && /* @__PURE__ */ n("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Pause print", title: "Pause print", onClick: t.pause, children: /* @__PURE__ */ n(Vt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    i === "paused" && e.controls.resume && /* @__PURE__ */ n("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Resume print", title: "Resume print", onClick: t.resume, children: /* @__PURE__ */ n(Ht, { size: 20, fill: "currentColor", stroke: "none" }) }),
    o && e.controls.stop && /* @__PURE__ */ n(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${a ? " printer-confirm" : ""}`,
        "aria-label": a ? "Confirm stopping the print" : "Stop print",
        title: a ? "Confirm stopping the print" : "Stop print",
        onClick: r,
        children: a ? "Stop?" : /* @__PURE__ */ n(ta, { size: 18, fill: "currentColor", stroke: "none" })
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
        children: /* @__PURE__ */ n(qe, { size: 20, fill: e.light === "on" ? "currentColor" : "none", "aria-hidden": "true" })
      }
    )
  ] });
}, Ze = ({ printer: e }) => {
  const t = We(e);
  return /* @__PURE__ */ n("div", { className: "printer-bar", role: "progressbar", "aria-label": "Print progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t, children: /* @__PURE__ */ n("i", { style: { width: `${t}%`, background: ha[j(e.status).kind] } }) });
}, Qe = ({ printer: e }) => e.spools.length === 0 ? null : /* @__PURE__ */ n("div", { className: "printer-spools", children: e.spools.map((t) => /* @__PURE__ */ n(
  "div",
  {
    className: `printer-spool${t.active ? " active" : ""}${t.empty ? " empty" : ""}`,
    style: t.empty || !t.color ? void 0 : (
      /** @type {Object} */
      { "--spool": t.color }
    ),
    role: "img",
    "aria-label": we(t),
    title: we(t)
  },
  t.entity_id
)) }), re = ({ name: e, value: t, target: a = null }) => /* @__PURE__ */ d("div", { className: "printer-tile", children: [
  /* @__PURE__ */ n("b", { children: q(t) }),
  /* @__PURE__ */ n("span", { children: a ? `${e} / ${q(a)}` : e })
] }), pa = ({ printer: e }) => {
  const { kind: t } = j(e.status), { big: a, time: s, detail: l } = He(e), i = t !== "idle" && t !== "offline", r = i && e.layer && e.totalLayers ? `Layer ${e.layer} of ${e.totalLayers}` : "", o = e.humidity !== null ? `AMS ${e.humidity}%` : "", c = i ? e.job : e.job && `Last print: ${e.job}`;
  return /* @__PURE__ */ d("div", { className: "printer-body", children: [
    /* @__PURE__ */ n("div", { className: "printer-job", children: c }),
    /* @__PURE__ */ d("div", { className: "printer-main", children: [
      /* @__PURE__ */ n("div", { className: "printer-big", children: a }),
      /* @__PURE__ */ d("div", { className: "printer-time", children: [
        s,
        /* @__PURE__ */ n("small", { children: l })
      ] })
    ] }),
    /* @__PURE__ */ n(Ze, { printer: e }),
    /* @__PURE__ */ d("div", { className: "printer-temps", children: [
      /* @__PURE__ */ n(re, { name: "Nozzle", value: e.nozzle.value, target: e.nozzle.target }),
      /* @__PURE__ */ n(re, { name: "Bed", value: e.bed.value, target: e.bed.target }),
      /* @__PURE__ */ n(re, { name: "Chamber", value: e.chamber })
    ] }),
    /* @__PURE__ */ d("div", { className: "printer-foot", children: [
      /* @__PURE__ */ n(Qe, { printer: e }),
      /* @__PURE__ */ n("span", { children: r || o })
    ] })
  ] });
}, ba = ({ printer: e }) => {
  const { big: t, time: a, detail: s } = He(e);
  return /* @__PURE__ */ d("div", { className: "printer-body", children: [
    /* @__PURE__ */ d("div", { className: "printer-half-main", children: [
      /* @__PURE__ */ n("b", { children: t }),
      /* @__PURE__ */ n("span", { children: Y(a, s) })
    ] }),
    /* @__PURE__ */ n(Ze, { printer: e }),
    /* @__PURE__ */ d("div", { className: "printer-half-foot", children: [
      /* @__PURE__ */ n("span", { children: Y(
        `Nozzle ${q(e.nozzle.value)}`,
        `Bed ${q(e.bed.value)}`,
        `Chamber ${q(e.chamber)}`
      ) }),
      /* @__PURE__ */ n(Qe, { printer: e })
    ] })
  ] });
}, ga = ({ config: e }) => {
  const t = e.tileSize === "half", { printer: a, loading: s, error: l, run: i } = ca(e.id, !!e.printer);
  Fe(wt(a));
  let r;
  e.printer ? a ? r = t ? /* @__PURE__ */ n(ba, { printer: a }) : /* @__PURE__ */ n(pa, { printer: a }) : r = /* @__PURE__ */ n(B, { message: s ? "Loading…" : `Couldn't load the printer${l ? `: ${l}` : ""}` }) : r = /* @__PURE__ */ n(B, { message: "Choose a printer in the card settings." });
  const o = a ? j(a.status) : null, c = o && o.kind !== "idle" && o.kind !== "offline", u = o && /* @__PURE__ */ n(k, { children: /* @__PURE__ */ n("span", { className: "printer-status", children: Y(o.label, t && c && a.job) }) });
  return /* @__PURE__ */ n(
    Z,
    {
      className: `printer-card${t ? " half" : ""}`,
      title: e.title || a?.name || "3D Printer",
      subtitle: u || void 0,
      icon: e.icon || "mdi:printer-3d-nozzle",
      iconBackground: e.iconBackground || da,
      iconColor: e.iconColor || "#fff",
      actions: a && /* @__PURE__ */ n(ma, { printer: a, run: i }),
      children: r
    }
  );
}, fa = (e) => (Array.isArray(e) ? e : []).map((t) => typeof t == "string" ? { entity_id: t } : t), ya = ({ config: e, onChange: t }) => {
  const a = (s) => (l) => t(R(e, [s], l));
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ d(D, { title: "Printer", children: [
      /* @__PURE__ */ n(
        C,
        {
          label: "Printer",
          value: e.printer,
          onChange: a("printer"),
          placeholder: "p2s",
          hint: "The start of its entity ids: p2s for sensor.p2s_print_status."
        }
      ),
      /* @__PURE__ */ n(C, { label: "Name", value: e.name, onChange: a("name"), placeholder: "From Home Assistant" }),
      /* @__PURE__ */ n(
        C,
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
      pe,
      {
        label: "Spools",
        items: fa(e.trays),
        onChange: a("trays"),
        columns: [{ key: "entity_id", label: "Tray", placeholder: "sensor.ams_2_tray_1", entity: ["sensor"] }],
        addLabel: "Add spool",
        hint: "Optional, for example with several AMS units. Without any, the AMS's four trays and a loaded external spool show."
      }
    )
  ] });
}, va = ({ updated: e, now: t }) => /* @__PURE__ */ d("span", { className: "stale-note", title: `Last updated ${Ue(e)}`, children: [
  /* @__PURE__ */ n(U, { icon: "lu-Clock3", size: 13 }),
  "Updated ",
  ut(e, t)
] }), Na = ["dots", "solid"], ka = {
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
function $a(e, t) {
  return typeof e == "string" && /^(cyan|gray)$/i.test(e) ? `var(--system-${e.toLowerCase()})` : ht(e, t);
}
function wa(e) {
  return e.tileSize === "half" ? "half" : String(Math.min(3, Math.max(1, Number(e.colSpan) || 1)));
}
function _a(e) {
  const t = e?.categories?.length ? e : ka, a = t.categories.map((i, r) => ({
    name: String(i.name || `Category ${r + 1}`),
    ...i.description ? { description: String(i.description) } : {},
    size: Math.max(0, Number(i.size) || 0),
    color: $a(i.color, r)
  })).filter((i) => i.size > 0), s = a.reduce((i, r) => i + r.size, 0), l = Math.max(Number(t.total) || 0, s, 1);
  return {
    total: l,
    used: s,
    free: l - s,
    percent: Math.round(s / l * 100),
    categories: a.map((i) => ({ ...i, share: i.size / l })),
    updated: La(t.updated)
  };
}
function G(e) {
  return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 1 : 2).replace(/\.?0+$/, "")} TB` : e >= 100 ? `${Math.round(e)} GB` : `${(Math.round(e * 10) / 10).toString()} GB`;
}
function Ca(e, t, a) {
  if (a <= 0 || t <= 0) return e.map(() => 0);
  const s = e.map((o) => o / t * a), l = s.map((o) => Math.floor(o));
  let i = Math.min(a, Math.round(s.reduce((o, c) => o + c, 0))) - l.reduce((o, c) => o + c, 0);
  const r = s.map((o, c) => c).sort((o, c) => s[c] - l[c] - (s[o] - l[o]));
  for (const o of r) {
    if (i <= 0) break;
    l[o] += 1, i -= 1;
  }
  return e.forEach((o, c) => {
    if (o > 0 && l[c] === 0) {
      const u = l.indexOf(Math.max(...l));
      l[u] > 1 && (l[u] -= 1, l[c] = 1);
    }
  }), l;
}
function Sa(e, t) {
  const a = [...e].sort((i, r) => r.size - i.size);
  if (a.length <= t) return a;
  const s = a.slice(t - 1), l = s.reduce((i, r) => i + r.size, 0);
  return [
    ...a.slice(0, t - 1),
    { name: "Other", size: l, color: "var(--system-gray)", share: s.reduce((i, r) => i + r.share, 0), members: s.map((i) => i.name) }
  ];
}
function Ma(e) {
  return e.reduce((t, a) => !t || a.size > t.size ? a : t, void 0);
}
function Aa(e, t, a) {
  let s = Math.imul(e + 2654435769 | 0, 2246822507);
  return s ^= Math.imul(t + 1663821227 | 0, 3266489909), s = Math.imul(s ^ s >>> 15, 739982445), s ^= Math.imul(a + 2135587861 | 0, 668265263), s = Math.imul(s ^ s >>> 13, 374761393), s ^= s >>> 16, (s >>> 0) / 4294967296;
}
function La(e) {
  if (e == null || e === "") return;
  const t = typeof e == "number" ? e : /^\d+(\.\d+)?$/.test(String(e)) ? Number(e) : NaN, a = Number.isFinite(t) ? new Date(t < 1e12 ? t * 1e3 : t) : new Date(String(e));
  return Number.isNaN(a.getTime()) ? void 0 : a.toISOString();
}
function Ta(e, t, a = /* @__PURE__ */ new Date()) {
  return !e || !(t > 0) ? !1 : a.getTime() - new Date(e).getTime() > t * 6e4;
}
const za = 180, Se = 28, Pa = (e, t) => e > 0 ? Math.max(1, Math.min(t, Math.floor((e + Se) / (za + Se)))) : t, Je = (e) => e < 5e-3 ? "<1%" : `${Math.round(e * 100)}%`, z = 5;
function oe(e, t, a, s, l) {
  return e.map(([i, r]) => {
    const o = t + (i + 0.5) * z, c = a + (r + 0.5) * z;
    return l ? `M${o - s} ${c - s}h${2 * s}v${2 * s}h${-2 * s}z` : `M${o - s} ${c}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`;
  }).join("");
}
function Oa(e, t, a, s, l = () => !0) {
  const i = [], r = [], o = [];
  for (let c = 0; c < e; c += 1)
    for (let u = 0; u < t; u += 1) {
      if (!l(c, u)) continue;
      const h = Aa(a, c, u);
      h < s * 0.25 ? o.push([c, u]) : h < s ? r.push([c, u]) : i.push([c, u]);
    }
  return { base: i, lit: r, twinkle: o };
}
function Me({ x: e, y: t, cols: a, rows: s, color: l, seed: i, density: r = 0.3, square: o, free: c, inside: u, title: h, state: m, onPointerEnter: b }) {
  const p = a * z, y = s * z, v = Oa(a, s, i, c ? 0 : m === "active" ? 0.72 : r, u), $ = o ? 0 : Math.min(4, p / 2);
  return /* @__PURE__ */ d("g", { className: `dot-area${c ? " is-free" : ""}${m ? ` is-${m}` : ""}`, style: { color: l }, onPointerEnter: b, children: [
    h && /* @__PURE__ */ n("title", { children: h }),
    !u && /* @__PURE__ */ n("rect", { className: "dot-area-fill", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: $ }),
    /* @__PURE__ */ n("path", { className: "dot-area-base", d: oe(v.base, e, t, o ? 0.9 : 0.95, o) }),
    /* @__PURE__ */ n("path", { className: "dot-area-lit", d: oe(v.lit, e, t, o ? 1.3 : 1.35, o) }),
    /* @__PURE__ */ n(
      "path",
      {
        className: "dot-area-twinkle",
        d: oe(v.twinkle, e, t, o ? 1.3 : 1.35, o),
        style: { animationDelay: `${-((i * 0.73 + e * 0.011) % 3)}s` }
      }
    ),
    !u && /* @__PURE__ */ n("rect", { className: "dot-area-edge", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: $ })
  ] });
}
const Ea = ({ segments: e, total: t, rows: a, format: s = String, active: l = null, onHover: i, className: r = "" }) => {
  const [{ width: o }, c] = be(), { style: u } = mt(), h = u === "terminal", m = Math.floor(o / z), b = Ca(e.map((f) => f.size), t, m), p = m - b.reduce((f, N) => f + N, 0), y = Math.floor((o - m * z) / 2), v = a * z, $ = b.map((f, N) => b.slice(0, N).reduce((A, S) => A + S, 0));
  return /* @__PURE__ */ n("div", { className: `dot-matrix ${r}`, ref: c, style: { height: v }, children: m > 0 && /* @__PURE__ */ d(
    "svg",
    {
      width: o,
      height: v,
      role: "img",
      "aria-label": e.map((f) => `${f.name} ${s(f.size)}`).join(", "),
      onPointerLeave: i && (() => i(null)),
      children: [
        p > 0 && /* @__PURE__ */ n(
          Me,
          {
            x: y + (m - p) * z,
            y: 0,
            cols: p,
            rows: a,
            color: "var(--text-primary)",
            seed: 0,
            square: h,
            free: !0,
            title: i ? void 0 : `Free ${s(t - e.reduce((f, N) => f + N.size, 0))}`,
            state: l ? "dim" : void 0,
            onPointerEnter: i && (() => i(null))
          }
        ),
        e.map((f, N) => {
          const A = y + $[N] * z, S = f.group || f.name;
          return b[N] > 0 && /* @__PURE__ */ n(
            Me,
            {
              x: A,
              y: 0,
              cols: b[N],
              rows: a,
              color: f.color,
              seed: N + 1,
              square: h,
              title: i ? void 0 : `${f.name} ${s(f.size)}`,
              state: l == null ? void 0 : l === S ? "active" : "dim",
              onPointerEnter: i && (() => i(S))
            },
            f.name
          );
        })
      ]
    }
  ) });
}, Ba = 64, Da = ({ segments: e, total: t, height: a, format: s, active: l = null, onHover: i }) => {
  const [{ width: r }, o] = be(), c = Math.max(0, t - e.reduce((h, m) => h + m.size, 0)), u = a >= 36;
  return /* @__PURE__ */ d(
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
          const m = h.group || h.name, b = l == null ? "" : l === m ? " is-active" : " is-dim";
          return /* @__PURE__ */ n(
            "span",
            {
              className: `solid-bar-segment${b}`,
              style: { "--cat": h.color, flexGrow: h.size },
              title: i ? void 0 : `${h.name} ${s(h.size)}`,
              onPointerEnter: i && (() => i(m)),
              children: u && r * h.size / t >= Ba && /* @__PURE__ */ d(k, { children: [
                /* @__PURE__ */ n("b", { children: h.name }),
                /* @__PURE__ */ n("small", { children: s(h.size) })
              ] })
            },
            h.name
          );
        }),
        c > 0 && /* @__PURE__ */ n(
          "span",
          {
            className: `solid-bar-free${l ? " is-dim" : ""}`,
            style: { flexGrow: c },
            title: i ? void 0 : `Free ${s(c)}`,
            onPointerEnter: i && (() => i(null))
          }
        )
      ]
    }
  );
}, Ra = ({ variant: e, segments: t, total: a, rows: s, height: l, format: i, active: r, onHover: o }) => e === "solid" ? /* @__PURE__ */ n(Da, { segments: t, total: a, height: l, format: i, active: r, onHover: o }) : /* @__PURE__ */ n(Ea, { segments: t, total: a, rows: s, format: i, active: r, onHover: o }), xa = 60 * 1e3, Xe = ["prometheus", "homeassistant"];
function Fa(e, t) {
  const a = Xe.includes(t) && e !== void 0, { data: s, loading: l, error: i } = H(
    () => P("storage", { card_id: e }),
    { interval: xa, backgroundInterval: ge, enabled: a, key: `${e}|${t}` }
  );
  return { volume: s, loading: a && l && !s, error: a ? i : null };
}
function Ua(e) {
  const [t, a] = M({ options: null, status: "idle" });
  return F(() => {
    let s = !0;
    return a((l) => l.options ? l : { options: null, status: "loading" }), P("storage", { endpoint: "options" }).then((l) => s && a({ options: l, status: "ready" })).catch(() => s && a({ options: null, status: "error" })), () => {
      s = !1;
    };
  }, [e]), t;
}
const ja = "linear-gradient(180deg, #8e9bff, #5a5ce6)", Ia = { half: 6, 1: 10, 2: 14, 3: 16 }, Ga = { half: 14, 1: 24, 2: 44, 3: 44 }, Va = 1560, Ae = { 1: [4, 1], 2: [4, 2], 3: [3, 3] }, Wa = ({ item: e }) => /* @__PURE__ */ d("span", { className: "storage-hover-sub", style: { "--cat": e.color }, children: [
  /* @__PURE__ */ n("i", { "aria-hidden": "true" }),
  /* @__PURE__ */ n("b", { children: e.name }),
  /* @__PURE__ */ n("span", { children: G(e.size) }),
  /* @__PURE__ */ n("span", { className: "storage-hover-note", children: e.description || `${Je(e.share)} of the disk` })
] }), Ha = ({ config: e }) => {
  const [t, a] = M(
    /** @type {string|null} */
    null
  ), [{ width: s }, l] = be(), i = Xe.includes(e.source), { volume: r, loading: o, error: c } = Fa(e.id, e.source), u = _a(i ? r : void 0), h = wa(e), m = Na.includes(e.bar) ? e.bar : "dots", b = h === "half", [p, y] = Ae[h] || Ae[1], v = Pa(s, y), $ = p * v, f = je(), N = Ta(u.updated, e.staleAfter ?? Va, f), A = `${G(u.used)} of ${G(u.total)} used`, S = b ? u.categories : Sa(u.categories, $), ae = Object.fromEntries(S.flatMap((w) => (w.members || [w.name]).map((ot) => [ot, w.name]))), ne = u.categories.map((w) => ({ ...w, group: ae[w.name] })), g = S.find((w) => w.name === t), L = i && !r, se = L ? o ? "Loading…" : "No data" : g ? /* @__PURE__ */ n(Wa, { item: g }) : N ? /* @__PURE__ */ n(va, { updated: u.updated, now: f }) : A;
  return /* @__PURE__ */ n(
    Z,
    {
      className: `storage-card storage-twotone storage-${m} size-${h}${t ? " has-active" : ""}`,
      title: e.title || "Storage",
      subtitle: se,
      icon: e.icon || "lu-HardDrive",
      iconBackground: e.iconBackground || ja,
      iconColor: e.iconColor || "#fff",
      actions: L ? null : /* @__PURE__ */ d("span", { className: "storage-percent", children: [
        u.percent,
        /* @__PURE__ */ n("small", { children: "%" })
      ] }),
      children: L ? /* @__PURE__ */ n(B, { message: o ? "Loading…" : `Couldn't load the storage${c ? `: ${c}` : ""}` }) : /* @__PURE__ */ d(k, { children: [
        /* @__PURE__ */ n(
          Ra,
          {
            variant: m,
            segments: ne,
            total: u.total,
            rows: Ia[h],
            height: Ga[h],
            format: G,
            active: t,
            onHover: a
          }
        ),
        b ? /* @__PURE__ */ d("p", { className: "storage-caption", children: [
          /* @__PURE__ */ d("span", { children: [
            G(u.free),
            " free"
          ] }),
          /* @__PURE__ */ d("span", { children: [
            Ma(u.categories)?.name,
            " is largest"
          ] })
        ] }) : /* @__PURE__ */ n("ul", { ref: l, className: "storage-list", style: { "--list-cols": v }, onPointerLeave: () => a(null), children: S.map((w) => /* @__PURE__ */ d(
          "li",
          {
            style: { "--cat": w.color },
            className: t === w.name ? "is-active" : void 0,
            tabIndex: 0,
            onPointerEnter: () => a(w.name),
            onFocus: () => a(w.name),
            onBlur: () => a(null),
            children: [
              /* @__PURE__ */ n("span", { className: "storage-list-dot" }),
              /* @__PURE__ */ n("span", { className: "storage-list-name", children: w.name }),
              /* @__PURE__ */ n("span", { className: "storage-list-share", children: Je(w.share) }),
              /* @__PURE__ */ n("span", { className: "storage-list-size", children: G(w.size) })
            ]
          },
          w.name
        )) })
      ] })
    }
  );
}, Ka = [{ value: "dots", label: "Dots" }, { value: "solid", label: "Solid" }], qa = [
  { value: "prometheus", label: "Prometheus" },
  { value: "homeassistant", label: "Home Assistant" }
], Ya = [{ value: "entity", label: "From an entity" }, { value: "fixed", label: "Fixed size" }], Za = ["blue", "orange", "green", "purple", "teal", "pink", "yellow", "red", "indigo", "cyan", "gray"], he = ["sensor"], Qa = /^[a-z_]+\.[\w-]+$/, Ja = (e) => e.charAt(0).toUpperCase() + e.slice(1), et = (e) => (Array.isArray(e) ? e : [e]).flatMap((t) => typeof t == "string" ? t.split(",") : []).map((t) => t.trim()).filter((t) => Qa.test(t)), Q = ({ label: e, value: t, options: a, onChange: s, none: l, hint: i }) => {
  const r = ct(), o = a.map((c) => typeof c == "string" ? { value: c, label: c } : c);
  return t && !o.some((c) => c.value === t) && o.unshift({ value: t, label: `${t} (not found)` }), /* @__PURE__ */ n(bt, { label: e, hint: i, htmlFor: r, children: /* @__PURE__ */ d("select", { id: r, className: "editor-input", value: t ?? "", onChange: (c) => s(c.target.value || void 0), children: [
    (l !== void 0 || !t) && /* @__PURE__ */ n("option", { value: "", children: l ?? "Choose…" }),
    o.map((c) => /* @__PURE__ */ n("option", { value: c.value, children: c.label }, c.value))
  ] }) });
}, Le = ({ label: e, value: t, onChange: a, placeholder: s, hint: l }) => {
  const i = et(t);
  return i.length > 1 ? /* @__PURE__ */ n(Ie, { label: e, value: i, domains: he, hint: l, onChange: (r) => a(r.length > 1 ? r : r[0]) }) : /* @__PURE__ */ n(ue, { label: e, value: i[0], domains: he, placeholder: s, hint: l, onChange: a });
}, Xa = ({ config: e, set: t, update: a }) => {
  const { options: s, status: l } = Ua(!0);
  if (!s)
    return /* @__PURE__ */ d(k, { children: [
      l === "loading" && /* @__PURE__ */ n("p", { className: "editor-hint", children: "Loading pools and filesystems from Prometheus…" }),
      l === "error" && /* @__PURE__ */ n("p", { className: "editor-hint", children: "Couldn’t load the pools and filesystems from Prometheus. Type them instead." }),
      /* @__PURE__ */ n(C, { label: "ZFS pool", value: e.pool, onChange: t("pool"), placeholder: "tank", hint: "Reads the pool from the storage scanner's metrics." }),
      /* @__PURE__ */ n(C, { label: "Filesystem target", value: e.target, onChange: t("target"), placeholder: "docker-node-01", hint: "Or a guest's filesystem, when no pool is set." }),
      /* @__PURE__ */ n(C, { label: "Mount", value: e.mount, onChange: t("mount"), placeholder: "/" })
    ] });
  const i = s.targets.find((r) => r.target === e.target)?.mounts ?? [];
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ n(
      Q,
      {
        label: "ZFS pool",
        value: e.pool,
        options: s.pools,
        none: "None",
        onChange: t("pool"),
        hint: "Reads the pool from the storage scanner's metrics."
      }
    ),
    !e.pool && /* @__PURE__ */ d(k, { children: [
      /* @__PURE__ */ n(
        Q,
        {
          label: "Filesystem target",
          value: e.target,
          options: s.targets.map((r) => r.target),
          none: "None",
          onChange: (r) => a({ target: r, mount: void 0 }),
          hint: "Or a guest's filesystem, when no pool is set."
        }
      ),
      e.target && /* @__PURE__ */ n(
        Q,
        {
          label: "Mount",
          value: e.mount ?? (i.includes("/") ? "/" : void 0),
          options: i,
          onChange: (r) => t("mount")(r === "/" ? void 0 : r)
        }
      )
    ] })
  ] });
}, en = ({ items: e, onChange: t }) => {
  const [a, s] = M(
    /** @type {number|null} */
    null
  ), l = (o, c) => t(e.map((u, h) => {
    if (h !== o) return u;
    const m = "entities" in c ? R(u, ["entity"], void 0) : u || {};
    return Object.entries(c).reduce((b, [p, y]) => R(b, [p], y), m);
  })), i = (o, c) => {
    const u = o + c, h = [...e];
    [h[o], h[u]] = [h[u], h[o]], t(h), a === o ? s(u) : a === u && s(o);
  }, r = (o) => {
    t(e.filter((c, u) => u !== o)), a === o ? s(null) : a !== null && a > o && s(a - 1);
  };
  return /* @__PURE__ */ d("section", { className: "editor-group", children: [
    /* @__PURE__ */ d("header", { className: "editor-group-header", children: [
      /* @__PURE__ */ d("h3", { className: "editor-group-title", children: [
        "Categories",
        e.length > 0 && /* @__PURE__ */ n("span", { className: "editor-group-count", children: e.length })
      ] }),
      /* @__PURE__ */ n("p", { className: "editor-group-description", children: "Sizes in any data unit Home Assistant reports, converted to GB." })
    ] }),
    /* @__PURE__ */ d("div", { className: "editor-group-body editor-items", children: [
      e.length === 0 && /* @__PURE__ */ n("p", { className: "editor-items-empty", children: "Nothing added yet." }),
      e.map((o, c) => {
        const u = et(o?.entities ?? o?.entity), h = o?.name || `New category ${c + 1}`, m = a === c;
        return /* @__PURE__ */ d("div", { className: `editor-item${m ? " open" : ""}`, children: [
          /* @__PURE__ */ d("div", { className: "editor-item-head", children: [
            /* @__PURE__ */ d("button", { type: "button", className: "button-reset editor-item-toggle", "aria-expanded": m, onClick: () => s(m ? null : c), children: [
              /* @__PURE__ */ n("span", { className: "editor-item-number", "aria-hidden": "true", children: c + 1 }),
              /* @__PURE__ */ d("span", { className: "editor-item-text", children: [
                /* @__PURE__ */ n("span", { className: `editor-item-title${o?.name ? "" : " empty"}`, children: h }),
                u.length > 0 && /* @__PURE__ */ n("span", { className: "editor-item-detail", children: u.length === 1 ? u[0] : `${u.length} entities` })
              ] }),
              /* @__PURE__ */ n(Et, { className: "editor-item-chevron", size: 18, "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ d("div", { className: "editor-item-actions", children: [
              /* @__PURE__ */ n("button", { type: "button", className: "button-reset editor-item-action", "aria-label": `Move ${h} up`, disabled: c === 0, onClick: () => i(c, -1), children: /* @__PURE__ */ n(Pt, { size: 16, "aria-hidden": "true" }) }),
              /* @__PURE__ */ n("button", { type: "button", className: "button-reset editor-item-action", "aria-label": `Move ${h} down`, disabled: c === e.length - 1, onClick: () => i(c, 1), children: /* @__PURE__ */ n(Tt, { size: 16, "aria-hidden": "true" }) }),
              /* @__PURE__ */ n("button", { type: "button", className: "button-reset editor-item-action destructive", "aria-label": `Remove ${h}`, onClick: () => r(c), children: /* @__PURE__ */ n(na, { size: 16, "aria-hidden": "true" }) })
            ] })
          ] }),
          m && /* @__PURE__ */ d("div", { className: "editor-item-fields", children: [
            /* @__PURE__ */ n(C, { label: "Name", value: o?.name, placeholder: "Media", onChange: (b) => l(c, { name: b }) }),
            /* @__PURE__ */ n(
              Ie,
              {
                label: "Entities",
                value: u,
                domains: he,
                hint: "Their sizes are added up.",
                onChange: (b) => l(c, { entities: b.length ? b : void 0 })
              }
            ),
            /* @__PURE__ */ n(
              Q,
              {
                label: "Color",
                value: o?.color,
                none: "Automatic",
                options: Za.map((b) => ({ value: b, label: Ja(b) })),
                onChange: (b) => l(c, { color: b })
              }
            )
          ] })
        ] }, c);
      }),
      /* @__PURE__ */ d(
        "button",
        {
          type: "button",
          className: "button-reset editor-add-button",
          onClick: () => {
            t([...e, {}]), s(e.length);
          },
          children: [
            /* @__PURE__ */ n(qt, { size: 16, "aria-hidden": "true" }),
            "Add category"
          ]
        }
      )
    ] })
  ] });
}, tn = ({ config: e, onChange: t }) => {
  const a = (o) => (c) => t(R(e, [o], c)), s = (o) => t(Object.entries(o).reduce((c, [u, h]) => R(c, [u], h), e)), [l, i] = M(typeof e.total == "number" ? "fixed" : "entity"), r = (o) => {
    i(o), o === "fixed" != (typeof e.total == "number") && a("total")(void 0);
  };
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ d(D, { title: "Card", children: [
      /* @__PURE__ */ n(C, { label: "Title", value: e.title, onChange: a("title"), placeholder: "Storage" }),
      /* @__PURE__ */ n(
        le,
        {
          label: "Bar",
          value: e.bar === "solid" ? "solid" : "dots",
          options: Ka,
          onChange: a("bar"),
          hint: "A matrix of dots, or flat blocks like the Graph card's bars."
        }
      )
    ] }),
    /* @__PURE__ */ d(D, { title: "Data", description: "Where the sizes come from. Until one is picked, the card shows sample data.", children: [
      /* @__PURE__ */ n(le, { label: "Source", value: e.source, options: qa, onChange: a("source") }),
      e.source === "prometheus" && /* @__PURE__ */ n(Xa, { config: e, set: a, update: s }),
      e.source === "homeassistant" && /* @__PURE__ */ d(k, { children: [
        /* @__PURE__ */ n(le, { label: "Total", value: l, options: Ya, onChange: r }),
        l === "fixed" ? /* @__PURE__ */ n(pt, { label: "Size in GB", value: e.total, min: 0, placeholder: "4000", onChange: a("total") }) : /* @__PURE__ */ n(
          Le,
          {
            label: "Size entity",
            value: e.total,
            placeholder: "sensor.nas_size",
            onChange: a("total"),
            hint: "An entity with the volume's size."
          }
        ),
        /* @__PURE__ */ n(
          Le,
          {
            label: "Used",
            value: e.used,
            placeholder: "sensor.nas_used",
            onChange: a("used"),
            hint: "Optional. What the categories leave out of it shows as Other."
          }
        )
      ] })
    ] }),
    e.source === "homeassistant" && /* @__PURE__ */ n(en, { items: Array.isArray(e.categories) ? e.categories : [], onChange: a("categories") })
  ] });
}, J = ["cpu", "ram", "storage", "network", "temp"], an = 70, tt = 85;
function at(e) {
  const t = Array.isArray(e?.sensors) ? e.sensors : Array.isArray(e?.data?.sensors) ? e.data.sensors : J;
  return J.filter((a) => t.includes(a));
}
function nn(e) {
  return Number.isFinite(e) ? e < 3600 ? `Up ${Math.max(1, Math.round(e / 60))} min` : e < 2 * 86400 ? `Up ${Math.round(e / 3600)} h` : `Up ${Math.floor(e / 86400)} days` : null;
}
function Te(e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0, [a, s] = t >= 1024 ** 2 ? [t / 1024 ** 2, "MB/s"] : t >= 1024 ? [t / 1024, "KB/s"] : [t, "B/s"];
  return `${a < 10 && s === "MB/s" ? a.toFixed(1) : Math.round(a)} ${s}`;
}
function sn(e, t) {
  if (!e) return [];
  const a = e.info?.hostname || "Server", s = [], l = e.temp?.[e.temp.length - 1];
  t.includes("temp") && Number.isFinite(l) && l >= tt && s.push({ level: "alert", title: `${a} is running hot (${Math.round(l)} °C)` });
  const { used: i, total: r } = e.storage || {};
  return t.includes("storage") && r > 0 && gt(i / r * 100) === "high" && s.push({ level: "alert", title: `${a} storage is ${Math.round(i / r * 100)} % full` }), s;
}
const ln = 15 * 1e3;
function rn(e, t) {
  const a = !!t && e !== void 0, { data: s, loading: l, error: i } = H(
    () => P("promstats", { card_id: e }),
    { interval: ln, backgroundInterval: ge, enabled: a, key: `${e}|${t}` }
  );
  return { stats: s, loading: a && l && !s, error: a ? i : null };
}
const X = ({ title: e, iconName: t, value: a, tone: s = "", children: l }) => /* @__PURE__ */ d("div", { className: "promstats-row", children: [
  /* @__PURE__ */ d("div", { className: "promstats-row-head", children: [
    /* @__PURE__ */ n(U, { icon: t, size: 16, className: "promstats-row-icon" }),
    /* @__PURE__ */ n("span", { className: "promstats-title", children: e }),
    /* @__PURE__ */ n("span", { className: `promstats-value ${s}`.trim(), children: a })
  ] }),
  l
] }), ce = ({ title: e, iconName: t, value: a, max: s, label: l }) => {
  const i = Number.isFinite(a) && s > 0, r = i ? a / s * 100 : 0;
  return /* @__PURE__ */ n(X, { title: e, iconName: t, value: i ? l || `${Math.round(r)}%` : "No data", children: /* @__PURE__ */ n(ft, { percent: r, label: e }) });
}, on = ({ network: e }) => /* @__PURE__ */ n(
  X,
  {
    title: "Network",
    iconName: "lu-Network",
    value: /* @__PURE__ */ d("span", { className: "promstats-network", children: [
      /* @__PURE__ */ n(U, { icon: "lu-ArrowDown", size: 13 }),
      " ",
      Te(e?.in),
      /* @__PURE__ */ n(U, { icon: "lu-ArrowUp", size: 13 }),
      " ",
      Te(e?.out)
    ] })
  }
), cn = ({ data: e }) => {
  if (!e.length) return /* @__PURE__ */ n(X, { title: "Temperature", iconName: "lu-Thermometer", value: "No data" });
  const t = e[e.length - 1], a = Math.max(...e, 60), s = Math.min(...e, 30), l = t >= tt ? "high" : t >= an ? "warn" : "";
  return /* @__PURE__ */ n(X, { title: "Temperature", iconName: "lu-Thermometer", value: `${t}°C`, tone: l, children: /* @__PURE__ */ n("div", { className: "promstats-history", "aria-hidden": "true", children: e.map((i, r) => /* @__PURE__ */ n("div", { style: { height: `${Math.max(10, (i - s) / (a - s || 1) * 100)}%` } }, r)) }) });
}, dn = ({ config: e }) => {
  const { stats: t, loading: a, error: s } = rn(e.id, e.instance), l = at(e);
  Fe(sn(t, l));
  const i = t?.info?.hostname || e.name || e.instance || "Server", r = e.instance ? t ? nn(t.uptime) || "Online" : a ? "Loading…" : "No data" : "No host";
  let o;
  return e.instance ? t ? o = /* @__PURE__ */ d("div", { className: "promstats-grid", children: [
    l.includes("cpu") && /* @__PURE__ */ n(ce, { title: "CPU Load", iconName: "lu-Cpu", value: t.cpu, max: 100 }),
    l.includes("ram") && /* @__PURE__ */ n(
      ce,
      {
        title: "RAM Usage",
        iconName: "lu-MemoryStick",
        value: t.ram?.used,
        max: t.ram?.total,
        label: t.ram && Ne(t.ram.used, t.ram.total)
      }
    ),
    l.includes("storage") && /* @__PURE__ */ n(
      ce,
      {
        title: "Storage",
        iconName: "lu-HardDrive",
        value: t.storage?.used,
        max: t.storage?.total,
        label: t.storage && Ne(t.storage.used, t.storage.total)
      }
    ),
    l.includes("network") && /* @__PURE__ */ n(on, { network: t.network }),
    l.includes("temp") && /* @__PURE__ */ n(cn, { data: t.temp || [] })
  ] }) : o = /* @__PURE__ */ n(B, { message: a ? "Loading…" : `Couldn't load the server${s ? `: ${s}` : ""}` }) : o = /* @__PURE__ */ n(B, { message: "Choose a host (its Prometheus instance) in the card settings." }), /* @__PURE__ */ n(
    Z,
    {
      className: `promstats-card col-span-${e.colSpan || 1}`,
      title: i,
      subtitle: r,
      icon: e.icon || "lu-Server",
      iconBackground: e.iconBackground,
      iconColor: e.iconColor,
      children: o
    }
  );
}, un = { cpu: "CPU load", ram: "RAM usage", storage: "Storage", network: "Network", temp: "Temperature" }, hn = ({ config: e, onChange: t }) => {
  const a = (i) => (r) => t(R(e, [i], r)), s = at(e), l = (i) => (r) => {
    const o = J.filter((b) => b === i ? r : s.includes(b)), { data: c, ...u } = e, { sensors: h, ...m } = c || {};
    t({ ...u, ...Object.keys(m).length ? { data: m } : {}, sensors: o });
  };
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ d(D, { title: "Host", description: "Read from Prometheus' node exporter metrics.", children: [
      /* @__PURE__ */ n(
        C,
        {
          label: "Instance",
          value: e.instance,
          onChange: a("instance"),
          placeholder: "docker-node-01",
          hint: "The host's instance label in Prometheus."
        }
      ),
      /* @__PURE__ */ n(C, { label: "Name", value: e.name, onChange: a("name"), placeholder: "Defaults to the instance" }),
      /* @__PURE__ */ n(C, { label: "Mount", value: e.mount, onChange: a("mount"), placeholder: "/", hint: "The filesystem the storage row shows." }),
      /* @__PURE__ */ n(
        C,
        {
          label: "Interfaces",
          value: e.interfaces,
          onChange: a("interfaces"),
          placeholder: "eth0|enp3s0",
          hint: "Optional. A regex of the network interfaces to add up; by default all but loopback, bridges and virtual ones."
        }
      )
    ] }),
    /* @__PURE__ */ n(D, { title: "Rows", children: J.map((i) => /* @__PURE__ */ n(yt, { label: un[i], checked: s.includes(i), onChange: l(i) }, i)) })
  ] });
}, mn = {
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
}, pn = {
  docked: ["Ready", "ok"],
  idle: ["Ready", "ok"],
  cleaning: ["Cleaning", "busy"],
  returning: ["Cleaning", "busy"],
  paused: ["Paused", "warn"],
  error: ["Error", "bad"],
  unavailable: ["Unavailable", "bad"],
  unknown: ["Unknown", "warn"]
}, ze = ["var(--system-orange)", "var(--system-purple)", "var(--system-teal)", "var(--system-pink)", "var(--system-green)", "var(--system-blue)"];
function fe(e) {
  const t = String(e?.status || "").toLowerCase(), [a, s] = mn[t] || pn[e?.state] || [e?.status || e?.state || "Unknown", "warn"];
  return t === "df1" ? { text: `${a} · 2 cycles left`, level: s } : t === "df2" ? { text: `${a} · 1 cycle left`, level: s } : { text: a, level: s };
}
const ye = (e) => fe(e).level === "busy", ve = (e) => e == null ? "" : e >= 90 ? "bad" : e >= 70 ? "warn" : "", nt = (e) => e == null ? "" : e <= 20 ? "bad" : e <= 40 ? "warn" : "", bn = (e) => (e || []).map((t, a) => ({ ...t, color: t.color || ze[a % ze.length] }));
function O(e, t = "") {
  if (e == null || !Number.isFinite(e)) return "–";
  const a = e.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return t ? `${a} ${t}` : a;
}
function T(e) {
  const t = new Date(typeof e == "string" ? Date.parse(e) : e ?? NaN);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" });
}
function gn(e) {
  const t = (e || []).filter((a) => a.weight !== null && a.weight !== void 0);
  return t.length === 0 ? null : t.reduce((a, s) => (Date.parse(s.weighed_at) || 0) > (Date.parse(a.weighed_at) || 0) ? s : a);
}
function st(e) {
  const t = (e || []).filter((a) => a.visits !== null && a.visits !== void 0);
  return t.length ? t.reduce((a, s) => a + s.visits, 0) : null;
}
function fn(e) {
  let t = null;
  return (e?.cats || []).forEach((a) => (a.visits || []).forEach((s) => {
    (!t || s > t.time) && (t = { time: s, index: a.index });
  })), t;
}
function ee(e) {
  const t = new Date(e);
  return (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()) / 86400;
}
function lt(e) {
  return !Array.isArray(e) || e.length < 2 ? null : e[e.length - 1].v - e[0].v;
}
function it(e, t = "") {
  return e === null || !Number.isFinite(e) ? "" : `${e < 0 ? "−" : "+"}${O(Math.abs(e), t)}`;
}
const yn = ({ cats: e, history: t, now: a }) => /* @__PURE__ */ d("div", { className: "lb-chart lb-today", children: [
  /* @__PURE__ */ n("div", { className: "lb-today-lanes", children: e.map((s) => {
    const l = t?.cats?.find((i) => i.index === s.index)?.visits || [];
    return /* @__PURE__ */ d("div", { className: "lb-lane", style: (
      /** @type {import('react').CSSProperties} */
      { "--cat": s.color }
    ), children: [
      /* @__PURE__ */ n("span", { className: "lb-lane-name", children: s.name }),
      /* @__PURE__ */ d("div", { className: "lb-lane-track", role: "img", "aria-label": `${s.name}: ${l.length ? l.map(T).join(", ") : "no visits yet"}`, children: [
        /* @__PURE__ */ n("span", { className: "lb-grid", style: { left: "25%" } }),
        /* @__PURE__ */ n("span", { className: "lb-grid", style: { left: "50%" } }),
        /* @__PURE__ */ n("span", { className: "lb-grid", style: { left: "75%" } }),
        l.map((i, r) => /* @__PURE__ */ n("span", { className: "lb-lane-visit", style: { left: `${ee(i) * 100}%` }, children: /* @__PURE__ */ n("span", { className: "lb-lane-time", children: T(i) }) }, `${i}-${r}`)),
        /* @__PURE__ */ n("span", { className: "lb-now", style: { left: `${ee(a) * 100}%` } })
      ] })
    ] }, s.index);
  }) }),
  /* @__PURE__ */ d("div", { className: "lb-axis lb-chart-axis", "aria-hidden": "true", children: [
    /* @__PURE__ */ n("span", { children: "00" }),
    /* @__PURE__ */ n("span", { children: "06" }),
    /* @__PURE__ */ n("span", { children: "12" }),
    /* @__PURE__ */ n("span", { children: "18" }),
    /* @__PURE__ */ n("span", { children: "24" })
  ] })
] }), vn = ({ cats: e, history: t }) => {
  const a = t?.start ?? null, s = e.map((o) => t?.cats?.find((c) => c.index === o.index)?.days || Array(7).fill(0)), l = Array.from({ length: 7 }, (o, c) => s.reduce((u, h) => u + (h[c] || 0), 0)), i = Math.max(4, ...l), r = (o) => {
    if (o === 6) return "Today";
    if (a === null) return "";
    const c = new Date(a);
    return c.setDate(c.getDate() + o), c.toLocaleDateString(void 0, { weekday: "short" });
  };
  return /* @__PURE__ */ n("div", { className: "lb-chart lb-week", role: "img", "aria-label": `Visits per day: ${l.map((o, c) => `${r(c)} ${o}`).join(", ")}`, children: l.map((o, c) => /* @__PURE__ */ d("div", { className: "lb-day", children: [
    /* @__PURE__ */ d("div", { className: "lb-day-bar", children: [
      /* @__PURE__ */ n("b", { className: "lb-day-total", children: o }),
      e.map((u, h) => {
        const m = s[h][c] || 0;
        return m > 0 && /* @__PURE__ */ n("span", { className: "lb-day-part", style: { height: `${m / i * 100}%`, background: u.color } }, u.index);
      })
    ] }),
    /* @__PURE__ */ n("span", { className: "lb-day-name", children: r(c) })
  ] }, c)) });
}, Nn = ({ cats: e, history: t }) => /* @__PURE__ */ n("div", { className: "lb-chart lb-weight", children: e.map((a) => {
  const s = t?.cats?.find((p) => p.index === a.index)?.points || [], l = lt(s), i = s.map((p) => p.v), r = i.length ? Math.min(...i) : 0, o = i.length ? Math.max(...i) : 1, c = Math.max((o - r) * 0.15, 0.05), u = s[0]?.t ?? 0, h = s[s.length - 1]?.t ?? 1, m = (p) => h > u ? (p - u) / (h - u) * 100 : 50, b = (p) => 100 - (p - (r - c)) / (o - r + c * 2) * 100;
  return /* @__PURE__ */ d("div", { className: "lb-weight-cat", style: (
    /** @type {import('react').CSSProperties} */
    { "--cat": a.color }
  ), children: [
    /* @__PURE__ */ d("div", { className: "lb-weight-head", children: [
      /* @__PURE__ */ n("b", { children: a.name }),
      /* @__PURE__ */ d("span", { children: [
        O(a.weight ?? i[i.length - 1] ?? null, a.weight_unit),
        l !== null && ` · ${it(l, a.weight_unit)} in 30 days`
      ] })
    ] }),
    s.length > 1 ? /* @__PURE__ */ d("div", { className: "lb-weight-plot", children: [
      /* @__PURE__ */ d("span", { className: "lb-weight-scale", "aria-hidden": "true", children: [
        /* @__PURE__ */ n("span", { style: { top: `${b(o)}%` }, children: O(o) }),
        o !== r && /* @__PURE__ */ n("span", { style: { top: `${b(r)}%` }, children: O(r) })
      ] }),
      /* @__PURE__ */ n("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", role: "img", "aria-label": `${a.name}'s weight over 30 days, from ${O(s[0].v, a.weight_unit)} to ${O(s[s.length - 1].v, a.weight_unit)}`, children: /* @__PURE__ */ n("polyline", { points: s.map((p) => `${m(p.t).toFixed(2)},${b(p.v).toFixed(2)}`).join(" "), vectorEffect: "non-scaling-stroke" }) })
    ] }) : /* @__PURE__ */ n("div", { className: "lb-chart-empty", children: t ? "No weights in the last 30 days" : "Loading…" })
  ] }, a.index);
}) }), kn = 5e3, $n = { today: 6e4, week: 5 * 6e4, weight: 10 * 6e4 }, wn = 800, _n = 4e3;
function Cn(e, t) {
  const { data: a, loading: s, error: l, updatedAt: i, refresh: r } = H(
    () => P("litterbox", { endpoint: "litterbox", card_id: e }),
    { interval: kn, backgroundInterval: xe, enabled: t && e !== void 0, key: String(e) }
  ), [o, c] = M(
    /** @type {Object|null} */
    null
  ), u = V(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  F(() => () => clearTimeout(u.current), []);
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
  const m = Re(async (p, y = {}, v = null) => {
    v && c(($) => ({ ...$?.until > Date.now() ? $ : {}, ...v, until: Date.now() + _n }));
    try {
      await P("litterbox", { endpoint: "litterbox_action", card_id: e, action: p, ...y }), clearTimeout(u.current), u.current = setTimeout(r, wn);
    } catch ($) {
      console.error(`Litter box ${p}:`, $), c(null);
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
function me(e, t, a) {
  const { data: s, loading: l, error: i } = H(
    () => P("litterbox", { endpoint: "litterbox_history", card_id: e, range: t }),
    { interval: $n[t] || 6e4, enabled: a && e !== void 0, key: `${e}|${t}` }
  );
  return { history: s || null, loading: l && !s, error: s ? null : i };
}
const Sn = 4e3, Mn = [["today", "Today"], ["week", "7 days"], ["weight", "Weight"]], An = {
  today: "From each cat's visits-today sensor.",
  week: "Visits per day, stacked by cat.",
  weight: "Weight per cat as the robot measured it."
}, I = (e) => e.stopPropagation(), x = ({ icon: e, name: t, children: a }) => /* @__PURE__ */ d("div", { className: "lb-set-row", children: [
  e,
  /* @__PURE__ */ n("span", { className: "lb-set-name", children: t }),
  a
] }), Pe = ({ label: e, select: t, onChange: a, format: s = (l) => l }) => /* @__PURE__ */ n("div", { className: "lb-seg", role: "group", "aria-label": e, children: t.options.map((l) => /* @__PURE__ */ n("button", { type: "button", className: "button-reset", "aria-pressed": t.value === l, onClick: () => a(l), children: s(l) }, l)) }), Oe = (e) => e && e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "), Ln = (e) => /^\d+$/.test(e) ? `${e} min` : e, Tn = ({ box: e, cats: t, cardId: a, run: s, onClose: l }) => {
  const i = V(
    /** @type {HTMLDialogElement|null} */
    null
  ), r = V(
    /** @type {HTMLButtonElement|null} */
    null
  ), o = V(!1), [c, u] = M(t.length ? "today" : null), [h, m] = M(!1), [b, p] = M(() => Date.now()), { history: y } = me(a, c || "today", !!c), v = y?.range === c ? y : null, $ = me(a, "weight", t.length > 0).history, f = fe(e), N = ye(e);
  F(() => {
    const g = setInterval(() => p(Date.now()), 6e4);
    return () => clearInterval(g);
  }, []), F(() => {
    if (!h) return;
    const g = setTimeout(() => m(!1), Sn);
    return () => clearTimeout(g);
  }, [h]), dt(() => {
    const g = i.current;
    if (!g) return;
    const L = (
      /** @type {HTMLElement|null} */
      document.activeElement
    );
    return g.open || (g.showModal ? g.showModal() : g.setAttribute("open", "")), r.current?.focus(), () => {
      g.open && g.close?.(), L?.focus?.();
    };
  }, []);
  const A = () => {
    if (!h) {
      m(!0);
      return;
    }
    m(!1), s.reset();
  }, S = [f.text, e.last_seen ? `last seen ${T(e.last_seen)}` : null].filter(Boolean).join(" · "), ae = e.clean_delay || e.globe_light || e.panel_lock !== null || e.sleep, ne = e.hopper || e.firmware || e.last_seen;
  return vt(
    /* @__PURE__ */ n(
      "dialog",
      {
        ref: i,
        className: "lb-overlay",
        "aria-labelledby": "lb-dialog-title",
        onCancel: (g) => {
          g.preventDefault(), l();
        },
        onKeyDown: I,
        onPointerUp: I,
        onTouchStart: I,
        onTouchMove: I,
        onTouchEnd: I,
        onContextMenu: I,
        onPointerDown: (g) => {
          g.stopPropagation(), o.current = g.target === g.currentTarget;
        },
        onClick: (g) => {
          g.stopPropagation(), g.target === g.currentTarget && o.current && l(), o.current = !1;
        },
        children: /* @__PURE__ */ d("div", { className: `lb-panel${c ? "" : " single"}`, children: [
          /* @__PURE__ */ n("div", { className: "lb-grabber", "aria-hidden": "true" }),
          /* @__PURE__ */ d("header", { className: "lb-head", children: [
            /* @__PURE__ */ n("span", { className: "lb-head-icon", "aria-hidden": "true", children: /* @__PURE__ */ n(U, { icon: "mdi:cat", size: 22 }) }),
            /* @__PURE__ */ d("div", { className: "lb-head-titles", children: [
              /* @__PURE__ */ n("h2", { id: "lb-dialog-title", className: "lb-head-title", children: e.name }),
              /* @__PURE__ */ n("div", { className: "lb-head-sub", children: S })
            ] }),
            /* @__PURE__ */ n("button", { type: "button", ref: r, className: "button-reset lb-round", "aria-label": "Close", onClick: l, children: /* @__PURE__ */ n(la, { size: 20, "aria-hidden": "true" }) })
          ] }),
          /* @__PURE__ */ d("div", { className: "lb-panes", children: [
            c && /* @__PURE__ */ d("div", { className: "lb-view-pane", children: [
              /* @__PURE__ */ n("div", { className: "lb-seg lb-tabs", role: "tablist", "aria-label": "History", children: Mn.map(([g, L]) => /* @__PURE__ */ n("button", { type: "button", role: "tab", className: "button-reset", "aria-selected": c === g, "aria-pressed": c === g, onClick: () => u(g), children: L }, g)) }),
              /* @__PURE__ */ d("div", { className: "lb-viewer", role: "tabpanel", children: [
                t.length > 1 && /* @__PURE__ */ n("div", { className: "lb-legend", children: t.map((g) => /* @__PURE__ */ n("span", { style: (
                  /** @type {import('react').CSSProperties} */
                  { "--cat": g.color }
                ), children: g.name }, g.index)) }),
                v ? c === "today" ? /* @__PURE__ */ n(yn, { cats: t, history: v, now: b }) : c === "week" ? /* @__PURE__ */ n(vn, { cats: t, history: v }) : /* @__PURE__ */ n(Nn, { cats: t, history: v }) : /* @__PURE__ */ n("div", { className: "lb-chart-empty", children: "Loading…" }),
                /* @__PURE__ */ n("div", { className: "lb-viewer-note", children: An[c] })
              ] })
            ] }),
            /* @__PURE__ */ d("div", { className: "lb-side", children: [
              /* @__PURE__ */ d("div", { className: "lb-side-scroll", children: [
                (e.waste !== null || e.litter !== null) && /* @__PURE__ */ d(k, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Levels" }),
                  e.waste !== null && /* @__PURE__ */ d("div", { className: `lb-part ${ve(e.waste)}`, children: [
                    /* @__PURE__ */ n("span", { className: "lb-part-name", children: "Waste drawer" }),
                    /* @__PURE__ */ d("span", { className: "lb-part-value", children: [
                      Math.round(e.waste),
                      "%",
                      e.waste >= 70 ? " · empty soon" : ""
                    ] }),
                    /* @__PURE__ */ n("div", { className: "lb-bar", children: /* @__PURE__ */ n("div", { style: { width: `${e.waste}%` } }) })
                  ] }),
                  e.litter !== null && /* @__PURE__ */ d("div", { className: `lb-part ${nt(e.litter)}`, children: [
                    /* @__PURE__ */ n("span", { className: "lb-part-name", children: "Litter" }),
                    /* @__PURE__ */ d("span", { className: "lb-part-value", children: [
                      Math.round(e.litter),
                      "%",
                      e.litter <= 40 ? " · top up" : ""
                    ] }),
                    /* @__PURE__ */ n("div", { className: "lb-bar", children: /* @__PURE__ */ n("div", { style: { width: `${e.litter}%` } }) })
                  ] })
                ] }),
                t.length > 0 && /* @__PURE__ */ d(k, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Cats" }),
                  t.map((g) => {
                    const L = lt($?.cats?.find((se) => se.index === g.index)?.points);
                    return /* @__PURE__ */ d("div", { className: "lb-cat-line", style: (
                      /** @type {import('react').CSSProperties} */
                      { "--cat": g.color }
                    ), children: [
                      /* @__PURE__ */ n("i", { "aria-hidden": "true" }),
                      /* @__PURE__ */ n("b", { children: g.name }),
                      /* @__PURE__ */ n("span", { className: "lb-cat-weight", children: O(g.weight, g.weight_unit) }),
                      /* @__PURE__ */ n("span", { className: "lb-cat-sub", children: g.visits !== null ? `${g.visits} ${g.visits === 1 ? "visit" : "visits"} today` : "" }),
                      /* @__PURE__ */ n("span", { className: "lb-cat-change", children: L !== null ? `${it(L, g.weight_unit)} / 30 d` : "" })
                    ] }, g.index);
                  })
                ] }),
                ae && /* @__PURE__ */ d(k, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Settings" }),
                  e.clean_delay && e.clean_delay.options.length > 0 && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(Ce, { size: 18, "aria-hidden": "true" }), name: "Clean after", children: /* @__PURE__ */ n(Pe, { label: "Clean after", select: e.clean_delay, onChange: s.setCleanDelay, format: Ln }) }),
                  e.globe_light && e.globe_light.options.length > 0 && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(qe, { size: 18, "aria-hidden": "true" }), name: "Globe light", children: /* @__PURE__ */ n(Pe, { label: "Globe light", select: e.globe_light, onChange: s.setGlobeLight, format: Oe }) }),
                  e.panel_lock !== null && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(Ut, { size: 18, "aria-hidden": "true" }), name: "Panel lock", children: /* @__PURE__ */ n(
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
                  e.sleep && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(It, { size: 18, "aria-hidden": "true" }), name: "Sleep mode", children: /* @__PURE__ */ d("span", { className: "lb-set-value", children: [
                    T(e.sleep.start),
                    " – ",
                    T(e.sleep.end)
                  ] }) })
                ] }),
                ne && /* @__PURE__ */ d(k, { children: [
                  /* @__PURE__ */ n("div", { className: "lb-section", children: "Device" }),
                  e.hopper && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(Xt, { size: 18, "aria-hidden": "true" }), name: "Hopper", children: /* @__PURE__ */ n("span", { className: "lb-set-value", children: Oe(e.hopper) }) }),
                  e.firmware && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(Rt, { size: 18, "aria-hidden": "true" }), name: "Firmware", children: /* @__PURE__ */ n("span", { className: `lb-set-value${e.firmware.update ? " lb-update" : ""}`, children: e.firmware.update ? `Update to ${e.firmware.latest || "new version"}` : e.firmware.installed ? `${e.firmware.installed} · up to date` : "Up to date" }) }),
                  e.last_seen && /* @__PURE__ */ n(x, { icon: /* @__PURE__ */ n(Ce, { size: 18, "aria-hidden": "true" }), name: "Last seen", children: /* @__PURE__ */ n("span", { className: "lb-set-value", children: T(e.last_seen) }) })
                ] })
              ] }),
              /* @__PURE__ */ n("div", { className: "lb-primary", children: /* @__PURE__ */ d("div", { className: `lb-actions${e.resettable ? "" : " single"}`, children: [
                /* @__PURE__ */ d("button", { type: "button", className: "button-reset lb-action accent", disabled: N || e.state === "unavailable", onClick: s.clean, children: [
                  /* @__PURE__ */ n(Ye, { size: 18, "aria-hidden": "true" }),
                  N ? `${f.text}…` : "Clean now"
                ] }),
                e.resettable && /* @__PURE__ */ d("button", { type: "button", className: `button-reset lb-action${h ? " confirm" : ""}`, onClick: A, children: [
                  /* @__PURE__ */ n(Zt, { size: 18, "aria-hidden": "true" }),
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
}, zn = ({ box: e, cats: t, today: a }) => {
  const s = st(t), l = gn(t), i = fn(a);
  return /* @__PURE__ */ d("div", { className: "lb-stats", children: [
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ n("span", { className: "lb-stat-name", children: "Visits today" }),
      /* @__PURE__ */ n("b", { children: s ?? "–" })
    ] }),
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ n("span", { className: "lb-stat-name", children: l && t.length > 1 ? `${l.name}'s weight` : "Cat weight" }),
      /* @__PURE__ */ d("b", { children: [
        l ? O(l.weight) : "–",
        l?.weight_unit && /* @__PURE__ */ n("small", { children: l.weight_unit })
      ] })
    ] }),
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ n("span", { className: "lb-stat-name", children: "Last visit" }),
      /* @__PURE__ */ n("b", { children: i ? T(i.time) : e.last_seen && !t.length ? T(e.last_seen) : "–" })
    ] })
  ] });
}, Ee = ({ name: e, value: t, level: a }) => /* @__PURE__ */ d("div", { className: `lb-level ${a}`, children: [
  /* @__PURE__ */ d("div", { className: "lb-level-head", children: [
    /* @__PURE__ */ n("span", { children: e }),
    /* @__PURE__ */ n("b", { children: t === null ? "–" : `${Math.round(t)}%` })
  ] }),
  /* @__PURE__ */ n("div", { className: "lb-bar", role: "meter", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t ?? void 0, children: /* @__PURE__ */ n("div", { style: { width: `${t ?? 0}%` } }) })
] }), Pn = ({ box: e }) => {
  const t = [
    e.waste !== null && /* @__PURE__ */ n(Ee, { name: "Waste drawer", value: e.waste, level: ve(e.waste) }, "waste"),
    e.litter !== null && /* @__PURE__ */ n(Ee, { name: "Litter", value: e.litter, level: nt(e.litter) }, "litter")
  ].filter(Boolean);
  return t.length ? /* @__PURE__ */ n("div", { className: "lb-levels", children: t }) : null;
}, On = ({ cats: e, today: t, now: a }) => {
  const s = `${ee(a) * 100}%`;
  return /* @__PURE__ */ d("div", { className: "lb-timelines", style: (
    /** @type {import('react').CSSProperties} */
    { "--rows": e.length }
  ), children: [
    /* @__PURE__ */ n("span", { className: "lb-timelines-title", children: "Today" }),
    e.map((l) => {
      const i = t?.cats?.find((r) => r.index === l.index)?.visits || [];
      return /* @__PURE__ */ d("div", { className: "lb-cat-row", style: (
        /** @type {import('react').CSSProperties} */
        { "--cat": l.color }
      ), children: [
        /* @__PURE__ */ n("b", { className: "lb-cat-name", children: l.name }),
        /* @__PURE__ */ d("div", { className: "lb-track", role: "img", "aria-label": `${l.name}: ${i.length ? i.map(T).join(", ") : "no visits yet"} today`, children: [
          i.map((r, o) => /* @__PURE__ */ n("span", { className: "lb-visit", style: { left: `${ee(r) * 100}%` } }, `${r}-${o}`)),
          /* @__PURE__ */ n("span", { className: "lb-now", style: { left: s } })
        ] }),
        /* @__PURE__ */ n("span", { className: "lb-cat-count", children: l.visits !== null ? `${l.visits} ${l.visits === 1 ? "visit" : "visits"}` : "" })
      ] }, l.index);
    }),
    /* @__PURE__ */ d("div", { className: "lb-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ n("span", { children: "00" }),
      /* @__PURE__ */ n("span", { children: "06" }),
      /* @__PURE__ */ n("span", { children: "12" }),
      /* @__PURE__ */ n("span", { children: "18" }),
      /* @__PURE__ */ n("span", { children: "24" })
    ] })
  ] });
}, En = ({ box: e, onClean: t }) => {
  const a = ye(e);
  return /* @__PURE__ */ n(
    "button",
    {
      type: "button",
      className: "button-reset two-tone-header-action lb-clean",
      "aria-label": "Clean now",
      title: "Clean now",
      disabled: a || e.state === "unavailable",
      onClick: t,
      children: /* @__PURE__ */ n(Ye, { size: 19, "aria-hidden": "true" })
    }
  );
}, Be = "mdi:cat", Bn = "linear-gradient(180deg, #d58cf7, #9b3fd6)", Dn = { "": "var(--system-purple)", warn: "var(--system-orange)", bad: "var(--system-red)" }, Rn = ({ config: e }) => {
  const t = e.tileSize === "quarter" || e.tileSize === "half" ? e.tileSize : "full", { box: a, loading: s, error: l, run: i } = Cn(e.id, !!e.entity_id), r = bn(a?.cats), { history: o } = me(e.id, "today", !!a && r.some((f) => f.visits !== null) && t !== "quarter"), [c, u] = M(!1), [h, m] = M(() => Date.now());
  F(() => {
    if (t !== "full") return;
    const f = setInterval(() => m(Date.now()), 6e4);
    return () => clearInterval(f);
  }, [t]);
  const b = a ? fe(a) : null, p = c && a && /* @__PURE__ */ n(Tn, { box: a, cats: r, cardId: e.id, run: i, onClose: () => u(!1) });
  if (t === "quarter") {
    const f = e.title || a?.name || "Litter box", N = a ? ve(a.waste) : "", A = a ? ye(a) : !1, S = a ? A || b.level === "bad" || a.waste === null ? b.text : `Drawer ${Math.round(a.waste)}%` : s ? "Loading…" : "Unavailable";
    return /* @__PURE__ */ d("div", { className: "ha-control-card litterbox-tile", children: [
      /* @__PURE__ */ d("div", { className: `ha-tile has-dialog ${A ? "on" : "off"}`, children: [
        /* @__PURE__ */ n(
          "button",
          {
            type: "button",
            className: "button-reset ha-tile-open",
            "aria-haspopup": "dialog",
            "aria-label": `${f}, ${S}. Show details`,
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
              { "--p": a?.waste ?? 0, "--c": Dn[N] }
            ),
            "aria-label": `${f}: clean now`,
            disabled: !a || A,
            onClick: i.clean,
            children: /* @__PURE__ */ n(U, { icon: e.icon || Be, size: 18 })
          }
        ),
        /* @__PURE__ */ d("div", { className: "ha-tile-content", children: [
          /* @__PURE__ */ n("div", { className: "ha-tile-name", title: f, children: f }),
          /* @__PURE__ */ n("div", { className: "ha-tile-state", children: S })
        ] })
      ] }),
      p
    ] });
  }
  let y;
  if (!e.entity_id) y = /* @__PURE__ */ n(B, { message: "Choose the litter box's vacuum entity in the card settings." });
  else if (!a) y = /* @__PURE__ */ n(B, { message: s ? "Loading…" : `Couldn't load the litter box${l ? `: ${l}` : ""}` });
  else {
    const f = t === "full" && r.some((N) => N.visits !== null);
    y = /* @__PURE__ */ d(k, { children: [
      /* @__PURE__ */ n(zn, { box: a, cats: r, today: o }),
      /* @__PURE__ */ n(Pn, { box: a }),
      f && /* @__PURE__ */ n(On, { cats: r.filter((N) => N.visits !== null), today: o, now: h })
    ] });
  }
  const v = a ? st(r) : null, $ = a ? [b.text, a.last_seen ? `last seen ${T(a.last_seen)}` : v !== null ? `${v} visits today` : null].filter(Boolean).join(" · ") : void 0;
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ n(
      Z,
      {
        className: `litterbox-card size-${t} status-${b?.level || "none"}`,
        title: e.title || a?.name || "Litter box",
        subtitle: $,
        icon: e.icon || Be,
        iconBackground: e.iconBackground || Bn,
        iconColor: e.iconColor || "#fff",
        onHeaderClick: a ? () => u(!0) : void 0,
        headerLabel: a ? `${a.name} details` : void 0,
        actions: a && /* @__PURE__ */ n(En, { box: a, onClean: i.clean }),
        children: /* @__PURE__ */ n("div", { className: "lb-body", children: y })
      }
    ),
    p
  ] });
}, rt = [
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
], xn = (e, t) => {
  const a = { ...e, entity_id: t }, s = /^vacuum\.(.+?)_litter_box$/.exec(t || "")?.[1];
  if (!s) return a;
  for (const { key: l, pattern: i } of rt)
    a[l] || (a[l] = i.replace("<p>", s));
  return a;
}, Fn = ({ config: e, onChange: t }) => {
  const a = (s) => (l) => t(R(e, [s], l));
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ d(D, { title: "Litter box", children: [
      /* @__PURE__ */ n(
        ue,
        {
          label: "Vacuum entity",
          value: e.entity_id,
          onChange: (s) => t(xn(e, s)),
          domains: ["vacuum"],
          placeholder: "vacuum.litter_robot_4_litter_box",
          clearable: !1,
          hint: "For a Litter-Robot, the other entities below are filled in for you."
        }
      ),
      /* @__PURE__ */ n(C, { label: "Name", value: e.name, onChange: a("name"), placeholder: "From Home Assistant" })
    ] }),
    /* @__PURE__ */ n(D, { title: "Entities", description: "Optional entities of the litter box. Those left empty are hidden.", children: rt.map(({ key: s, label: l, domains: i, pattern: r }) => /* @__PURE__ */ n(ue, { label: l, domains: i, value: e[s], onChange: a(s), placeholder: r.replace("<p>", "litter_robot_4") }, s)) }),
    /* @__PURE__ */ n(
      pe,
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
}, E = {
  ok: { rank: 0, label: "OK", tone: "green" },
  unknown: { rank: 1, label: "Unknown", tone: "gray" },
  stale: { rank: 2, label: "Stale", tone: "orange" },
  warn: { rank: 2, label: "Filling up", tone: "orange" },
  failed: { rank: 3, label: "Failed", tone: "red" }
}, W = 3600, te = 24 * W;
function Un(e) {
  return e < 60 ? "just now" : e < W ? `${Math.round(e / 60)} min ago` : e < 2 * te ? `${Math.round(e / W)} h ago` : `${Math.round(e / te)} d ago`;
}
function jn(e) {
  return e < W ? `in ${Math.max(1, Math.round(e / 60))} min` : e < 2 * te ? `in ${Math.round(e / W)} h` : `in ${Math.round(e / te)} d`;
}
function K(e) {
  const t = ["B", "kB", "MB", "GB", "TB", "PB"];
  let a = Math.max(0, e), s = 0;
  for (; a >= 1e3 && s < t.length - 1; )
    a /= 1e3, s += 1;
  return `${a >= 10 || s === 0 ? Math.round(a) : a.toFixed(1)} ${t[s]}`;
}
function In(e, t) {
  const a = e.type || null, s = { name: e.name, kind: e.kind === "usage" ? "usage" : "age", icon: e.icon || null, type: a, section: e.section === "maintenance" ? "maintenance" : "backups", last: null }, l = (...u) => [a, ...u].filter(Boolean).join(" · ");
  if (e.error) return { ...s, state: "unknown", value: "–", detail: l(e.error) };
  if (e.kind === "usage") {
    if (!(e.total > 0) || e.used == null) return { ...s, state: "unknown", value: "–", detail: l("No data yet") };
    const u = e.used / e.total * 100, h = u > e.failAbove ? "failed" : u > e.warnAbove ? "warn" : "ok";
    return { ...s, state: h, percent: u, usage: `${K(e.used)} of ${K(e.total)} used`, value: `${Math.round(u)} %`, detail: l(`${K(e.total - e.used)} free of ${K(e.total)}`) };
  }
  const i = [];
  if (e.count != null && i.push(e.count === 1 ? "1 snapshot" : `${Math.round(e.count)} snapshots`), e.size != null && i.push(K(e.size)), e.next != null && e.next > t && i.push(`next ${jn(e.next - t)}`), e.last == null)
    return { ...s, state: e.failed ? "failed" : "unknown", value: "–", detail: l(e.failed ? "Last run failed" : "No backup yet") };
  const r = Math.max(0, t - e.last), o = e.failed ? "failed" : r > e.staleAfter * W ? "stale" : "ok", c = e.failed ? ["Last run failed", ...i] : i;
  return { ...s, last: e.last, state: o, value: Un(r), detail: l(...c) };
}
function Gn(e, t, a = !1) {
  const s = (Array.isArray(e?.rows) ? e.rows : []).map((m) => In(m, t)), l = (m) => a ? [...m].sort((b, p) => E[p.state].rank - E[b.state].rank) : m, i = l(s.filter((m) => m.section === "backups")), r = l(s.filter((m) => m.section === "maintenance")), o = s.find((m) => m.kind === "usage") || null, c = Object.fromEntries(Object.keys(E).map((m) => [m, 0]));
  s.forEach((m) => {
    c[m.state] += 1;
  });
  const u = s.length ? s.reduce((m, b) => E[b.state].rank > E[m].rank ? b.state : m, "ok") : "unknown", h = i.filter((m) => m.state === "ok").length;
  return { rows: [...i, ...r], backups: i, maintenance: r, datastore: o, healthy: h, worst: u, counts: c };
}
function Vn(e) {
  const t = e.backups.length;
  return t ? `${e.healthy}/${t} ${t === 1 ? "backup" : "backups"} healthy` : "No backups";
}
const Wn = 60 * 1e3;
function Hn(e, t, a) {
  const s = e !== void 0 && a, { data: l, loading: i, error: r } = H(
    () => P("backups", { card_id: e }),
    { interval: Wn, backgroundInterval: ge, enabled: s, key: `${e}|${t}` }
  );
  return { data: l, loading: s && i && !l, error: s ? r : null };
}
const Kn = "linear-gradient(180deg, #34c759, #248a3d)", qn = ({ row: e }) => /* @__PURE__ */ d("li", { className: `backups-row is-${e.state}`, children: [
  /* @__PURE__ */ n("span", { className: "backups-dot", "aria-hidden": "true" }),
  e.icon && /* @__PURE__ */ n(U, { icon: e.icon, size: 16, className: "backups-icon" }),
  /* @__PURE__ */ d("span", { className: "backups-text", children: [
    /* @__PURE__ */ n("span", { className: "backups-name", children: e.name }),
    e.detail && /* @__PURE__ */ n("span", { className: "backups-detail", title: e.detail, children: e.detail })
  ] }),
  e.state !== "ok" && /* @__PURE__ */ n(Ge, { tone: E[e.state].tone, className: "backups-pill", children: E[e.state].label }),
  /* @__PURE__ */ n(
    "span",
    {
      className: "backups-value",
      title: e.last ? `Last good backup ${Ue(new Date(e.last * 1e3).toISOString())}` : void 0,
      children: e.value
    }
  )
] }), Yn = ({ config: e }) => {
  const t = [
    ...Array.isArray(e.items) ? e.items : [],
    ...Array.isArray(e.maintenance) ? e.maintenance : []
  ], { data: a, loading: s, error: l } = Hn(e.id, JSON.stringify(t), t.length > 0), i = je(), r = Gn(a, i.getTime() / 1e3, e.problemsFirst !== !1), o = Math.min(3, Math.max(1, Number(e.colSpan) || 1)), c = E[r.worst], u = r.datastore, h = t.length ? a ? null : s ? "Loading…" : `Couldn't load the backups${l ? `: ${l}` : ""}` : "Add the backups to show in the settings", m = h ? null : u ? /* @__PURE__ */ d("span", { className: `backups-percent is-${u.state}`, title: `${u.name}: ${u.detail}`, children: [
    u.percent != null ? Math.round(u.percent) : "–",
    /* @__PURE__ */ n("small", { children: "%" })
  ] }) : /* @__PURE__ */ n(Ge, { tone: c.tone, children: c.label }), b = h ? s ? "Loading…" : "No data" : [Vn(r), u?.usage].filter(Boolean).join(" · "), p = (y) => /* @__PURE__ */ n("ul", { className: "backups-list", style: { "--list-cols": o }, children: y.map((v, $) => /* @__PURE__ */ n(qn, { row: v }, `${$}-${v.name}`)) });
  return /* @__PURE__ */ n(
    Z,
    {
      className: `backups-card is-${r.worst}`,
      title: e.title || "Backups",
      subtitle: b,
      icon: e.icon || "lu-DatabaseBackup",
      iconBackground: e.iconBackground || Kn,
      iconColor: e.iconColor || "#fff",
      url: e.url,
      actions: m,
      children: h ? /* @__PURE__ */ n(B, { message: h }) : /* @__PURE__ */ d(k, { children: [
        p(r.backups),
        r.maintenance.length > 0 && /* @__PURE__ */ d("section", { className: "backups-section", children: [
          /* @__PURE__ */ n("h3", { className: "backups-section-title", children: e.maintenanceTitle || "Maintenance" }),
          p(r.maintenance)
        ] })
      ] })
    }
  );
}, Zn = ({ config: e, onChange: t }) => {
  const a = (s) => (l) => t(R(e, [s], l));
  return /* @__PURE__ */ d(k, { children: [
    /* @__PURE__ */ n(D, { title: "Card", children: /* @__PURE__ */ n(C, { label: "Title", value: e.title, onChange: a("title"), placeholder: "Backups" }) }),
    /* @__PURE__ */ n(
      pe,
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
}, ts = {
  id: "glassboard-cards",
  name: "Glassboard Cards",
  register(e) {
    e.registerCard("printer", {
      Component: ga,
      headerIcon: !0,
      name: "3D Printer",
      description: "Progress, temperatures, spools and controls of a Bambu Lab printer",
      icon: "mdi:printer-3d-nozzle",
      sizes: ["half", "1"],
      defaults: { printer: "" },
      Editor: ya
    }), e.registerCard("storage", {
      Component: Ha,
      headerIcon: !0,
      name: "Storage",
      description: "How full a volume is and what takes the space",
      icon: "lu-HardDrive",
      sizes: ["half", "1", "2", "3"],
      defaults: { colSpan: 2 },
      Editor: tn
    }), e.registerCard("promstats", {
      Component: dn,
      headerIcon: !0,
      name: "Server Stats (Prometheus)",
      description: "CPU, memory, storage, network and temperature of a host, from Prometheus",
      icon: "lu-Gauge",
      defaults: { colSpan: 2, instance: "", sensors: ["cpu", "ram", "storage", "network", "temp"] },
      Editor: hn
    }), e.registerCard("litterbox", {
      Component: Rn,
      headerIcon: !0,
      name: "Litter box",
      description: "Waste drawer, litter level, visits and weight of each cat",
      icon: "mdi:cat",
      sizes: ["quarter", "half", "1"],
      defaults: { entity_id: "" },
      Editor: Fn
    }), e.registerCard("backups", {
      Component: Yn,
      headerIcon: !0,
      rows: !0,
      name: "Backups",
      description: "How old the last good backup of each source is, and whether it failed",
      icon: "lu-DatabaseBackup",
      sizes: ["1", "2", "3"],
      defaults: { items: [] },
      Editor: Zn
    });
  }
};
export {
  ts as default
};
