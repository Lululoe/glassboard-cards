import { jsx as a, Fragment as $, jsxs as d } from "react/jsx-runtime";
import { forwardRef as ze, createElement as re, useState as M, useRef as I, useEffect as D, useCallback as Ae, useId as nt, useLayoutEffect as at } from "react";
import { usePolling as H, callService as E, BACKGROUND_FAST as Pe, useCardNotice as Ee, TwoToneBase as Q, EmptyState as R, Group as x, TextField as S, ListField as Oe, setIn as F, Icon as G, formatRelativeTime as st, formatFullTime as lt, chartColor as rt, useElementSize as de, useTheme as it, BACKGROUND_SLOW as De, useNow as ot, SegmentedField as te, NumberField as ct, EntityListPicker as Re, EntityPicker as ie, Field as dt, usageLevel as ut, formatUsage as pe, UsageBar as ht, ToggleField as mt } from "@glassboard/sdk";
import { createPortal as pt } from "react-dom";
const ge = {
  running: { kind: "running", label: "Printing" },
  prepare: { kind: "running", label: "Preparing" },
  slicing: { kind: "running", label: "Slicing" },
  init: { kind: "running", label: "Starting" },
  pause: { kind: "paused", label: "Paused" },
  failed: { kind: "failed", label: "Failed" },
  finish: { kind: "finished", label: "Finished" },
  idle: { kind: "idle", label: "Ready" }
}, gt = { kind: "offline", label: "Offline" }, bt = /* @__PURE__ */ new Set(["idle", "printing", "unknown", "offline", "paused_user"]), be = { paused_filament_runout: "Filament ran out" };
function B(e) {
  return Object.hasOwn(ge, e) ? ge[e] : gt;
}
function ft(e) {
  if (e == null) return "";
  const t = Math.max(1, Math.round(e)), n = Math.floor(t / 60);
  return n === 0 ? `${t}m` : t % 60 ? `${n}h ${t % 60}m` : `${n}h`;
}
function ne(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e || NaN);
  if (Number.isNaN(n.getTime())) return "";
  const s = n.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return n.toDateString() === t.toDateString() ? s : `${n.toLocaleDateString(void 0, { weekday: "short" })} ${s}`;
}
function xe(e) {
  if (!e || bt.has(e)) return "";
  if (Object.hasOwn(be, e)) return be[e];
  const t = e.replace(/^paused_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const V = (...e) => e.filter(Boolean).join(" · ");
function Fe(e) {
  const { kind: t } = B(e.status);
  return t === "idle" || t === "offline" ? 0 : t === "finished" ? 100 : Math.min(100, Math.max(0, Math.round(e.progress ?? 0)));
}
function Be(e, t = /* @__PURE__ */ new Date()) {
  const { kind: n } = B(e.status), s = `${Fe(e)}%`, r = ft(e.remaining), l = xe(e.stage);
  switch (n) {
    case "running": {
      const o = ne(e.endTime, t), i = e.status !== "running";
      return {
        big: s,
        time: i && l || (r ? `${r} left` : l || "Printing"),
        detail: o ? `Done at ${o}` : ""
      };
    }
    case "paused":
      return { big: s, time: l || "Paused", detail: r ? `${r} still to go` : "" };
    case "failed": {
      const o = ne(e.changedAt, t);
      return { big: s, time: e.error || l || "Print failed", detail: o ? `Stopped at ${o}` : "" };
    }
    case "finished": {
      const o = ne(e.endTime, t);
      return {
        big: "100%",
        time: o ? `Finished at ${o}` : "Finished",
        detail: V(e.weight !== null && `${Math.round(e.weight)} g`, e.length !== null && `${e.length} m`)
      };
    }
    case "idle":
      return { big: "Ready", time: "Nothing printing", detail: e.humidity !== null ? `AMS at ${e.humidity}% humidity` : "" };
    default:
      return { big: "Offline", time: "Can't reach the printer", detail: "" };
  }
}
const fe = (e) => V(e.slot, e.empty ? "empty" : e.name, e.active && "in use").replace(/ · /g, ", ");
function yt(e) {
  if (!e) return [];
  const { kind: t } = B(e.status), n = e.name || "Printer", s = e.job ? ` ${e.job}` : "", r = t === "paused" && /^paused_/.test(e.stage || "") && e.stage !== "paused_user";
  if (t === "failed" || r || e.error && t !== "idle" && t !== "finished") {
    const l = e.error || xe(e.stage) || (t === "failed" ? "Print failed" : "");
    return [{ level: "alert", title: `${n}: ${l || "Print stopped"}` }];
  }
  if (t === "paused") return [{ level: "todo", title: `${n}: print paused` }];
  if (t === "running") {
    const l = Number.isFinite(e.progress) ? ` · ${Math.round(e.progress)} %` : "";
    return [{ level: "activity", title: `${n}: printing${s}${l}` }];
  }
  return [];
}
const vt = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Nt = (e) => e.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (t, n, s) => s ? s.toUpperCase() : n.toLowerCase()
), ye = (e) => {
  const t = Nt(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, Ue = (...e) => e.filter((t, n, s) => !!t && t.trim() !== "" && s.indexOf(t) === n).join(" ").trim(), wt = (e) => {
  for (const t in e)
    if (t.startsWith("aria-") || t === "role" || t === "title")
      return !0;
};
var $t = {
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
const kt = ze(
  ({
    color: e = "currentColor",
    size: t = 24,
    strokeWidth: n = 2,
    absoluteStrokeWidth: s,
    className: r = "",
    children: l,
    iconNode: o,
    ...i
  }, c) => re(
    "svg",
    {
      ref: c,
      ...$t,
      width: t,
      height: t,
      stroke: e,
      strokeWidth: s ? Number(n) * 24 / Number(t) : n,
      className: Ue("lucide", r),
      ...!l && !wt(i) && { "aria-hidden": "true" },
      ...i
    },
    [
      ...o.map(([u, h]) => re(u, h)),
      ...Array.isArray(l) ? l : [l]
    ]
  )
);
const k = (e, t) => {
  const n = ze(
    ({ className: s, ...r }, l) => re(kt, {
      ref: l,
      iconNode: t,
      className: Ue(
        `lucide-${vt(ye(e))}`,
        `lucide-${e}`,
        s
      ),
      ...r
    })
  );
  return n.displayName = ye(e), n;
};
const _t = [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
], Ct = k("arrow-down", _t);
const St = [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
], Mt = k("arrow-up", St);
const Lt = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], Tt = k("chevron-down", Lt);
const zt = [
  ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
], ve = k("clock", zt);
const At = [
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
], Pt = k("cpu", At);
const Et = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
], je = k("lightbulb", Et);
const Ot = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], Dt = k("lock", Ot);
const Rt = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], xt = k("moon", Rt);
const Ft = [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
], Bt = k("pause", Ft);
const Ut = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], jt = k("play", Ut);
const It = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
], Gt = k("plus", It);
const Wt = [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
], Vt = k("power", Wt);
const Ht = [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
], Ie = k("rotate-cw", Ht);
const Kt = [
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
], qt = k("sparkles", Kt);
const Yt = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], Zt = k("square", Yt);
const Qt = [
  ["path", { d: "M10 11v6", key: "nco0om" }],
  ["path", { d: "M14 11v6", key: "outv1u" }],
  ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
], Xt = k("trash-2", Qt);
const Jt = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], en = k("x", Jt), tn = 3e3, nn = 800, an = 2500;
function sn(e, t) {
  const { data: n, loading: s, error: r, updatedAt: l, refresh: o } = H(
    () => E("printer", { endpoint: "printer", card_id: e }),
    { interval: tn, backgroundInterval: Pe, enabled: t && e !== void 0, key: String(e) }
  ), [i, c] = M(
    /** @type {Object|null} */
    null
  ), u = I(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  D(() => () => clearTimeout(u.current), []);
  const h = n && i && i.until > l ? { ...n, ...i.values } : n, m = Ae(async (g, y) => {
    c({ values: y, until: Date.now() + an });
    try {
      await E("printer", { endpoint: "action", card_id: e, action: g }), clearTimeout(u.current), u.current = setTimeout(o, nn);
    } catch (v) {
      console.error(`Printer ${g}:`, v), c(null);
    }
  }, [e, o]);
  return { printer: h, loading: s && !n, error: n ? null : r, run: {
    pause: () => m("pause", { status: "pause" }),
    resume: () => m("resume", { status: "running" }),
    stop: () => m("stop", { status: "idle" }),
    toggleLight: () => h?.light === "on" ? m("light_off", { light: "off" }) : m("light_on", { light: "on" })
  } };
}
const ln = "linear-gradient(180deg, #5ee07f, #24b04a)", rn = 3e3, on = {
  running: "var(--system-green)",
  paused: "var(--system-orange)",
  failed: "var(--system-red)",
  finished: "var(--system-green)"
}, W = (e) => e === null ? "–" : `${Math.round(e)}°`, cn = ({ printer: e, run: t }) => {
  const [n, s] = M(!1), r = I(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  D(() => () => clearTimeout(r.current), []);
  const { kind: l } = B(e.status), o = () => {
    clearTimeout(r.current), s(!n), n ? t.stop() : r.current = setTimeout(() => s(!1), rn);
  }, i = l === "running" || l === "paused";
  return /* @__PURE__ */ d("div", { className: "printer-buttons", children: [
    l === "running" && e.controls.pause && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Pause print", title: "Pause print", onClick: t.pause, children: /* @__PURE__ */ a(Bt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    l === "paused" && e.controls.resume && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Resume print", title: "Resume print", onClick: t.resume, children: /* @__PURE__ */ a(jt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    i && e.controls.stop && /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${n ? " printer-confirm" : ""}`,
        "aria-label": n ? "Confirm stopping the print" : "Stop print",
        title: n ? "Confirm stopping the print" : "Stop print",
        onClick: o,
        children: n ? "Stop?" : /* @__PURE__ */ a(Zt, { size: 18, fill: "currentColor", stroke: "none" })
      }
    ),
    e.light !== null && /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${e.light === "on" ? " printer-light-on" : ""}`,
        "aria-label": e.light === "on" ? "Turn chamber light off" : "Turn chamber light on",
        "aria-pressed": e.light === "on",
        title: e.light === "on" ? "Turn chamber light off" : "Turn chamber light on",
        onClick: t.toggleLight,
        children: /* @__PURE__ */ a(je, { size: 20, fill: e.light === "on" ? "currentColor" : "none", "aria-hidden": "true" })
      }
    )
  ] });
}, Ge = ({ printer: e }) => {
  const t = Fe(e);
  return /* @__PURE__ */ a("div", { className: "printer-bar", role: "progressbar", "aria-label": "Print progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t, children: /* @__PURE__ */ a("i", { style: { width: `${t}%`, background: on[B(e.status).kind] } }) });
}, We = ({ printer: e }) => e.spools.length === 0 ? null : /* @__PURE__ */ a("div", { className: "printer-spools", children: e.spools.map((t) => /* @__PURE__ */ a(
  "div",
  {
    className: `printer-spool${t.active ? " active" : ""}${t.empty ? " empty" : ""}`,
    style: t.empty || !t.color ? void 0 : (
      /** @type {Object} */
      { "--spool": t.color }
    ),
    role: "img",
    "aria-label": fe(t),
    title: fe(t)
  },
  t.entity_id
)) }), ae = ({ name: e, value: t, target: n = null }) => /* @__PURE__ */ d("div", { className: "printer-tile", children: [
  /* @__PURE__ */ a("b", { children: W(t) }),
  /* @__PURE__ */ a("span", { children: n ? `${e} / ${W(n)}` : e })
] }), dn = ({ printer: e }) => {
  const { kind: t } = B(e.status), { big: n, time: s, detail: r } = Be(e), l = t !== "idle" && t !== "offline", o = l && e.layer && e.totalLayers ? `Layer ${e.layer} of ${e.totalLayers}` : "", i = e.humidity !== null ? `AMS ${e.humidity}%` : "", c = l ? e.job : e.job && `Last print: ${e.job}`;
  return /* @__PURE__ */ d("div", { className: "printer-body", children: [
    /* @__PURE__ */ a("div", { className: "printer-job", children: c }),
    /* @__PURE__ */ d("div", { className: "printer-main", children: [
      /* @__PURE__ */ a("div", { className: "printer-big", children: n }),
      /* @__PURE__ */ d("div", { className: "printer-time", children: [
        s,
        /* @__PURE__ */ a("small", { children: r })
      ] })
    ] }),
    /* @__PURE__ */ a(Ge, { printer: e }),
    /* @__PURE__ */ d("div", { className: "printer-temps", children: [
      /* @__PURE__ */ a(ae, { name: "Nozzle", value: e.nozzle.value, target: e.nozzle.target }),
      /* @__PURE__ */ a(ae, { name: "Bed", value: e.bed.value, target: e.bed.target }),
      /* @__PURE__ */ a(ae, { name: "Chamber", value: e.chamber })
    ] }),
    /* @__PURE__ */ d("div", { className: "printer-foot", children: [
      /* @__PURE__ */ a(We, { printer: e }),
      /* @__PURE__ */ a("span", { children: o || i })
    ] })
  ] });
}, un = ({ printer: e }) => {
  const { big: t, time: n, detail: s } = Be(e);
  return /* @__PURE__ */ d("div", { className: "printer-body", children: [
    /* @__PURE__ */ d("div", { className: "printer-half-main", children: [
      /* @__PURE__ */ a("b", { children: t }),
      /* @__PURE__ */ a("span", { children: V(n, s) })
    ] }),
    /* @__PURE__ */ a(Ge, { printer: e }),
    /* @__PURE__ */ d("div", { className: "printer-half-foot", children: [
      /* @__PURE__ */ a("span", { children: V(
        `Nozzle ${W(e.nozzle.value)}`,
        `Bed ${W(e.bed.value)}`,
        `Chamber ${W(e.chamber)}`
      ) }),
      /* @__PURE__ */ a(We, { printer: e })
    ] })
  ] });
}, hn = ({ config: e }) => {
  const t = e.tileSize === "half", { printer: n, loading: s, error: r, run: l } = sn(e.id, !!e.printer);
  Ee(yt(n));
  let o;
  e.printer ? n ? o = t ? /* @__PURE__ */ a(un, { printer: n }) : /* @__PURE__ */ a(dn, { printer: n }) : o = /* @__PURE__ */ a(R, { message: s ? "Loading…" : `Couldn't load the printer${r ? `: ${r}` : ""}` }) : o = /* @__PURE__ */ a(R, { message: "Choose a printer in the card settings." });
  const i = n ? B(n.status) : null, c = i && i.kind !== "idle" && i.kind !== "offline", u = i && /* @__PURE__ */ a($, { children: /* @__PURE__ */ a("span", { className: "printer-status", children: V(i.label, t && c && n.job) }) });
  return /* @__PURE__ */ a(
    Q,
    {
      className: `printer-card${t ? " half" : ""}`,
      title: e.title || n?.name || "3D Printer",
      subtitle: u || void 0,
      icon: e.icon || "mdi:printer-3d-nozzle",
      iconBackground: e.iconBackground || ln,
      iconColor: e.iconColor || "#fff",
      actions: n && /* @__PURE__ */ a(cn, { printer: n, run: l }),
      children: o
    }
  );
}, mn = (e) => (Array.isArray(e) ? e : []).map((t) => typeof t == "string" ? { entity_id: t } : t), pn = ({ config: e, onChange: t }) => {
  const n = (s) => (r) => t(F(e, [s], r));
  return /* @__PURE__ */ d($, { children: [
    /* @__PURE__ */ d(x, { title: "Printer", children: [
      /* @__PURE__ */ a(
        S,
        {
          label: "Printer",
          value: e.printer,
          onChange: n("printer"),
          placeholder: "p2s",
          hint: "The start of its entity ids: p2s for sensor.p2s_print_status."
        }
      ),
      /* @__PURE__ */ a(S, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" }),
      /* @__PURE__ */ a(
        S,
        {
          label: "AMS",
          value: e.ams,
          onChange: n("ams"),
          placeholder: "ams",
          hint: "The start of its entity ids: ams for sensor.ams_tray_1."
        }
      )
    ] }),
    /* @__PURE__ */ a(
      Oe,
      {
        label: "Spools",
        items: mn(e.trays),
        onChange: n("trays"),
        columns: [{ key: "entity_id", label: "Tray", placeholder: "sensor.ams_2_tray_1", entity: ["sensor"] }],
        addLabel: "Add spool",
        hint: "Optional, for example with several AMS units. Without any, the AMS's four trays and a loaded external spool show."
      }
    )
  ] });
}, gn = ({ updated: e, now: t }) => /* @__PURE__ */ d("span", { className: "stale-note", title: `Last updated ${lt(e)}`, children: [
  /* @__PURE__ */ a(G, { icon: "lu-Clock3", size: 13 }),
  "Updated ",
  st(e, t)
] }), bn = ["dots", "solid"], fn = {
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
function yn(e, t) {
  return typeof e == "string" && /^(cyan|gray)$/i.test(e) ? `var(--system-${e.toLowerCase()})` : rt(e, t);
}
function vn(e) {
  return e.tileSize === "half" ? "half" : String(Math.min(3, Math.max(1, Number(e.colSpan) || 1)));
}
function Nn(e) {
  const t = e?.categories?.length ? e : fn, n = t.categories.map((l, o) => ({
    name: String(l.name || `Category ${o + 1}`),
    ...l.description ? { description: String(l.description) } : {},
    size: Math.max(0, Number(l.size) || 0),
    color: yn(l.color, o)
  })).filter((l) => l.size > 0), s = n.reduce((l, o) => l + o.size, 0), r = Math.max(Number(t.total) || 0, s, 1);
  return {
    total: r,
    used: s,
    free: r - s,
    percent: Math.round(s / r * 100),
    categories: n.map((l) => ({ ...l, share: l.size / r })),
    updated: Cn(t.updated)
  };
}
function j(e) {
  return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 1 : 2).replace(/\.?0+$/, "")} TB` : e >= 100 ? `${Math.round(e)} GB` : `${(Math.round(e * 10) / 10).toString()} GB`;
}
function wn(e, t, n) {
  if (n <= 0 || t <= 0) return e.map(() => 0);
  const s = e.map((i) => i / t * n), r = s.map((i) => Math.floor(i));
  let l = Math.min(n, Math.round(s.reduce((i, c) => i + c, 0))) - r.reduce((i, c) => i + c, 0);
  const o = s.map((i, c) => c).sort((i, c) => s[c] - r[c] - (s[i] - r[i]));
  for (const i of o) {
    if (l <= 0) break;
    r[i] += 1, l -= 1;
  }
  return e.forEach((i, c) => {
    if (i > 0 && r[c] === 0) {
      const u = r.indexOf(Math.max(...r));
      r[u] > 1 && (r[u] -= 1, r[c] = 1);
    }
  }), r;
}
function $n(e, t) {
  const n = [...e].sort((l, o) => o.size - l.size);
  if (n.length <= t) return n;
  const s = n.slice(t - 1), r = s.reduce((l, o) => l + o.size, 0);
  return [
    ...n.slice(0, t - 1),
    { name: "Other", size: r, color: "var(--system-gray)", share: s.reduce((l, o) => l + o.share, 0), members: s.map((l) => l.name) }
  ];
}
function kn(e) {
  return e.reduce((t, n) => !t || n.size > t.size ? n : t, void 0);
}
function _n(e, t, n) {
  let s = Math.imul(e + 2654435769 | 0, 2246822507);
  return s ^= Math.imul(t + 1663821227 | 0, 3266489909), s = Math.imul(s ^ s >>> 15, 739982445), s ^= Math.imul(n + 2135587861 | 0, 668265263), s = Math.imul(s ^ s >>> 13, 374761393), s ^= s >>> 16, (s >>> 0) / 4294967296;
}
function Cn(e) {
  if (e == null || e === "") return;
  const t = typeof e == "number" ? e : /^\d+(\.\d+)?$/.test(String(e)) ? Number(e) : NaN, n = Number.isFinite(t) ? new Date(t < 1e12 ? t * 1e3 : t) : new Date(String(e));
  return Number.isNaN(n.getTime()) ? void 0 : n.toISOString();
}
function Sn(e, t, n = /* @__PURE__ */ new Date()) {
  return !e || !(t > 0) ? !1 : n.getTime() - new Date(e).getTime() > t * 6e4;
}
const Mn = 180, Ne = 28, Ln = (e, t) => e > 0 ? Math.max(1, Math.min(t, Math.floor((e + Ne) / (Mn + Ne)))) : t, Ve = (e) => e < 5e-3 ? "<1%" : `${Math.round(e * 100)}%`, A = 5;
function se(e, t, n, s, r) {
  return e.map(([l, o]) => {
    const i = t + (l + 0.5) * A, c = n + (o + 0.5) * A;
    return r ? `M${i - s} ${c - s}h${2 * s}v${2 * s}h${-2 * s}z` : `M${i - s} ${c}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`;
  }).join("");
}
function Tn(e, t, n, s, r = () => !0) {
  const l = [], o = [], i = [];
  for (let c = 0; c < e; c += 1)
    for (let u = 0; u < t; u += 1) {
      if (!r(c, u)) continue;
      const h = _n(n, c, u);
      h < s * 0.25 ? i.push([c, u]) : h < s ? o.push([c, u]) : l.push([c, u]);
    }
  return { base: l, lit: o, twinkle: i };
}
function we({ x: e, y: t, cols: n, rows: s, color: r, seed: l, density: o = 0.3, square: i, free: c, inside: u, title: h, state: m, onPointerEnter: b }) {
  const g = n * A, y = s * A, v = Tn(n, s, l, c ? 0 : m === "active" ? 0.72 : o, u), _ = i ? 0 : Math.min(4, g / 2);
  return /* @__PURE__ */ d("g", { className: `dot-area${c ? " is-free" : ""}${m ? ` is-${m}` : ""}`, style: { color: r }, onPointerEnter: b, children: [
    h && /* @__PURE__ */ a("title", { children: h }),
    !u && /* @__PURE__ */ a("rect", { className: "dot-area-fill", x: e + 0.5, y: t + 0.5, width: g - 1, height: y - 1, rx: _ }),
    /* @__PURE__ */ a("path", { className: "dot-area-base", d: se(v.base, e, t, i ? 0.9 : 0.95, i) }),
    /* @__PURE__ */ a("path", { className: "dot-area-lit", d: se(v.lit, e, t, i ? 1.3 : 1.35, i) }),
    /* @__PURE__ */ a(
      "path",
      {
        className: "dot-area-twinkle",
        d: se(v.twinkle, e, t, i ? 1.3 : 1.35, i),
        style: { animationDelay: `${-((l * 0.73 + e * 0.011) % 3)}s` }
      }
    ),
    !u && /* @__PURE__ */ a("rect", { className: "dot-area-edge", x: e + 0.5, y: t + 0.5, width: g - 1, height: y - 1, rx: _ })
  ] });
}
const zn = ({ segments: e, total: t, rows: n, format: s = String, active: r = null, onHover: l, className: o = "" }) => {
  const [{ width: i }, c] = de(), { style: u } = it(), h = u === "terminal", m = Math.floor(i / A), b = wn(e.map((f) => f.size), t, m), g = m - b.reduce((f, N) => f + N, 0), y = Math.floor((i - m * A) / 2), v = n * A, _ = b.map((f, N) => b.slice(0, N).reduce((L, C) => L + C, 0));
  return /* @__PURE__ */ a("div", { className: `dot-matrix ${o}`, ref: c, style: { height: v }, children: m > 0 && /* @__PURE__ */ d(
    "svg",
    {
      width: i,
      height: v,
      role: "img",
      "aria-label": e.map((f) => `${f.name} ${s(f.size)}`).join(", "),
      onPointerLeave: l && (() => l(null)),
      children: [
        g > 0 && /* @__PURE__ */ a(
          we,
          {
            x: y + (m - g) * A,
            y: 0,
            cols: g,
            rows: n,
            color: "var(--text-primary)",
            seed: 0,
            square: h,
            free: !0,
            title: l ? void 0 : `Free ${s(t - e.reduce((f, N) => f + N.size, 0))}`,
            state: r ? "dim" : void 0,
            onPointerEnter: l && (() => l(null))
          }
        ),
        e.map((f, N) => {
          const L = y + _[N] * A, C = f.group || f.name;
          return b[N] > 0 && /* @__PURE__ */ a(
            we,
            {
              x: L,
              y: 0,
              cols: b[N],
              rows: n,
              color: f.color,
              seed: N + 1,
              square: h,
              title: l ? void 0 : `${f.name} ${s(f.size)}`,
              state: r == null ? void 0 : r === C ? "active" : "dim",
              onPointerEnter: l && (() => l(C))
            },
            f.name
          );
        })
      ]
    }
  ) });
}, An = 64, Pn = ({ segments: e, total: t, height: n, format: s, active: r = null, onHover: l }) => {
  const [{ width: o }, i] = de(), c = Math.max(0, t - e.reduce((h, m) => h + m.size, 0)), u = n >= 36;
  return /* @__PURE__ */ d(
    "div",
    {
      className: "solid-bar",
      ref: i,
      style: { height: n },
      role: "img",
      "aria-label": e.map((h) => `${h.name} ${s(h.size)}`).join(", "),
      onPointerLeave: l && (() => l(null)),
      children: [
        e.map((h) => {
          const m = h.group || h.name, b = r == null ? "" : r === m ? " is-active" : " is-dim";
          return /* @__PURE__ */ a(
            "span",
            {
              className: `solid-bar-segment${b}`,
              style: { "--cat": h.color, flexGrow: h.size },
              title: l ? void 0 : `${h.name} ${s(h.size)}`,
              onPointerEnter: l && (() => l(m)),
              children: u && o * h.size / t >= An && /* @__PURE__ */ d($, { children: [
                /* @__PURE__ */ a("b", { children: h.name }),
                /* @__PURE__ */ a("small", { children: s(h.size) })
              ] })
            },
            h.name
          );
        }),
        c > 0 && /* @__PURE__ */ a(
          "span",
          {
            className: `solid-bar-free${r ? " is-dim" : ""}`,
            style: { flexGrow: c },
            title: l ? void 0 : `Free ${s(c)}`,
            onPointerEnter: l && (() => l(null))
          }
        )
      ]
    }
  );
}, En = ({ variant: e, segments: t, total: n, rows: s, height: r, format: l, active: o, onHover: i }) => e === "solid" ? /* @__PURE__ */ a(Pn, { segments: t, total: n, height: r, format: l, active: o, onHover: i }) : /* @__PURE__ */ a(zn, { segments: t, total: n, rows: s, format: l, active: o, onHover: i }), On = 60 * 1e3, He = ["prometheus", "homeassistant"];
function Dn(e, t) {
  const n = He.includes(t) && e !== void 0, { data: s, loading: r, error: l } = H(
    () => E("storage", { card_id: e }),
    { interval: On, backgroundInterval: De, enabled: n, key: `${e}|${t}` }
  );
  return { volume: s, loading: n && r && !s, error: n ? l : null };
}
function Rn(e) {
  const [t, n] = M({ options: null, status: "idle" });
  return D(() => {
    let s = !0;
    return n((r) => r.options ? r : { options: null, status: "loading" }), E("storage", { endpoint: "options" }).then((r) => s && n({ options: r, status: "ready" })).catch(() => s && n({ options: null, status: "error" })), () => {
      s = !1;
    };
  }, [e]), t;
}
const xn = "linear-gradient(180deg, #8e9bff, #5a5ce6)", Fn = { half: 6, 1: 10, 2: 14, 3: 16 }, Bn = { half: 14, 1: 24, 2: 44, 3: 44 }, Un = 1560, $e = { 1: [4, 1], 2: [4, 2], 3: [3, 3] }, jn = ({ item: e }) => /* @__PURE__ */ d("span", { className: "storage-hover-sub", style: { "--cat": e.color }, children: [
  /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
  /* @__PURE__ */ a("b", { children: e.name }),
  /* @__PURE__ */ a("span", { children: j(e.size) }),
  /* @__PURE__ */ a("span", { className: "storage-hover-note", children: e.description || `${Ve(e.share)} of the disk` })
] }), In = ({ config: e }) => {
  const [t, n] = M(
    /** @type {string|null} */
    null
  ), [{ width: s }, r] = de(), l = He.includes(e.source), { volume: o, loading: i, error: c } = Dn(e.id, e.source), u = Nn(l ? o : void 0), h = vn(e), m = bn.includes(e.bar) ? e.bar : "dots", b = h === "half", [g, y] = $e[h] || $e[1], v = Ln(s, y), _ = g * v, f = ot(), N = Sn(u.updated, e.staleAfter ?? Un, f), L = `${j(u.used)} of ${j(u.total)} used`, C = b ? u.categories : $n(u.categories, _), X = Object.fromEntries(C.flatMap((w) => (w.members || [w.name]).map((tt) => [tt, w.name]))), J = u.categories.map((w) => ({ ...w, group: X[w.name] })), p = C.find((w) => w.name === t), T = l && !o, ee = T ? i ? "Loading…" : "No data" : p ? /* @__PURE__ */ a(jn, { item: p }) : N ? /* @__PURE__ */ a(gn, { updated: u.updated, now: f }) : L;
  return /* @__PURE__ */ a(
    Q,
    {
      className: `storage-card storage-twotone storage-${m} size-${h}${t ? " has-active" : ""}`,
      title: e.title || "Storage",
      subtitle: ee,
      icon: e.icon || "lu-HardDrive",
      iconBackground: e.iconBackground || xn,
      iconColor: e.iconColor || "#fff",
      actions: T ? null : /* @__PURE__ */ d("span", { className: "storage-percent", children: [
        u.percent,
        /* @__PURE__ */ a("small", { children: "%" })
      ] }),
      children: T ? /* @__PURE__ */ a(R, { message: i ? "Loading…" : `Couldn't load the storage${c ? `: ${c}` : ""}` }) : /* @__PURE__ */ d($, { children: [
        /* @__PURE__ */ a(
          En,
          {
            variant: m,
            segments: J,
            total: u.total,
            rows: Fn[h],
            height: Bn[h],
            format: j,
            active: t,
            onHover: n
          }
        ),
        b ? /* @__PURE__ */ d("p", { className: "storage-caption", children: [
          /* @__PURE__ */ d("span", { children: [
            j(u.free),
            " free"
          ] }),
          /* @__PURE__ */ d("span", { children: [
            kn(u.categories)?.name,
            " is largest"
          ] })
        ] }) : /* @__PURE__ */ a("ul", { ref: r, className: "storage-list", style: { "--list-cols": v }, onPointerLeave: () => n(null), children: C.map((w) => /* @__PURE__ */ d(
          "li",
          {
            style: { "--cat": w.color },
            className: t === w.name ? "is-active" : void 0,
            tabIndex: 0,
            onPointerEnter: () => n(w.name),
            onFocus: () => n(w.name),
            onBlur: () => n(null),
            children: [
              /* @__PURE__ */ a("span", { className: "storage-list-dot" }),
              /* @__PURE__ */ a("span", { className: "storage-list-name", children: w.name }),
              /* @__PURE__ */ a("span", { className: "storage-list-share", children: Ve(w.share) }),
              /* @__PURE__ */ a("span", { className: "storage-list-size", children: j(w.size) })
            ]
          },
          w.name
        )) })
      ] })
    }
  );
}, Gn = [{ value: "dots", label: "Dots" }, { value: "solid", label: "Solid" }], Wn = [
  { value: "prometheus", label: "Prometheus" },
  { value: "homeassistant", label: "Home Assistant" }
], Vn = [{ value: "entity", label: "From an entity" }, { value: "fixed", label: "Fixed size" }], Hn = ["blue", "orange", "green", "purple", "teal", "pink", "yellow", "red", "indigo", "cyan", "gray"], oe = ["sensor"], Kn = /^[a-z_]+\.[\w-]+$/, qn = (e) => e.charAt(0).toUpperCase() + e.slice(1), Ke = (e) => (Array.isArray(e) ? e : [e]).flatMap((t) => typeof t == "string" ? t.split(",") : []).map((t) => t.trim()).filter((t) => Kn.test(t)), K = ({ label: e, value: t, options: n, onChange: s, none: r, hint: l }) => {
  const o = nt(), i = n.map((c) => typeof c == "string" ? { value: c, label: c } : c);
  return t && !i.some((c) => c.value === t) && i.unshift({ value: t, label: `${t} (not found)` }), /* @__PURE__ */ a(dt, { label: e, hint: l, htmlFor: o, children: /* @__PURE__ */ d("select", { id: o, className: "editor-input", value: t ?? "", onChange: (c) => s(c.target.value || void 0), children: [
    (r !== void 0 || !t) && /* @__PURE__ */ a("option", { value: "", children: r ?? "Choose…" }),
    i.map((c) => /* @__PURE__ */ a("option", { value: c.value, children: c.label }, c.value))
  ] }) });
}, ke = ({ label: e, value: t, onChange: n, placeholder: s, hint: r }) => {
  const l = Ke(t);
  return l.length > 1 ? /* @__PURE__ */ a(Re, { label: e, value: l, domains: oe, hint: r, onChange: (o) => n(o.length > 1 ? o : o[0]) }) : /* @__PURE__ */ a(ie, { label: e, value: l[0], domains: oe, placeholder: s, hint: r, onChange: n });
}, Yn = ({ config: e, set: t, update: n }) => {
  const { options: s, status: r } = Rn(!0);
  if (!s)
    return /* @__PURE__ */ d($, { children: [
      r === "loading" && /* @__PURE__ */ a("p", { className: "editor-hint", children: "Loading pools and filesystems from Prometheus…" }),
      r === "error" && /* @__PURE__ */ a("p", { className: "editor-hint", children: "Couldn’t load the pools and filesystems from Prometheus. Type them instead." }),
      /* @__PURE__ */ a(S, { label: "ZFS pool", value: e.pool, onChange: t("pool"), placeholder: "tank", hint: "Reads the pool from the storage scanner's metrics." }),
      /* @__PURE__ */ a(S, { label: "Filesystem target", value: e.target, onChange: t("target"), placeholder: "docker-node-01", hint: "Or a guest's filesystem, when no pool is set." }),
      /* @__PURE__ */ a(S, { label: "Mount", value: e.mount, onChange: t("mount"), placeholder: "/" })
    ] });
  const l = s.targets.find((o) => o.target === e.target)?.mounts ?? [];
  return /* @__PURE__ */ d($, { children: [
    /* @__PURE__ */ a(
      K,
      {
        label: "ZFS pool",
        value: e.pool,
        options: s.pools,
        none: "None",
        onChange: t("pool"),
        hint: "Reads the pool from the storage scanner's metrics."
      }
    ),
    !e.pool && /* @__PURE__ */ d($, { children: [
      /* @__PURE__ */ a(
        K,
        {
          label: "Filesystem target",
          value: e.target,
          options: s.targets.map((o) => o.target),
          none: "None",
          onChange: (o) => n({ target: o, mount: void 0 }),
          hint: "Or a guest's filesystem, when no pool is set."
        }
      ),
      e.target && /* @__PURE__ */ a(
        K,
        {
          label: "Mount",
          value: e.mount ?? (l.includes("/") ? "/" : void 0),
          options: l,
          onChange: (o) => t("mount")(o === "/" ? void 0 : o)
        }
      )
    ] })
  ] });
}, Zn = ({ items: e, onChange: t }) => {
  const [n, s] = M(
    /** @type {number|null} */
    null
  ), r = (i, c) => t(e.map((u, h) => {
    if (h !== i) return u;
    const m = "entities" in c ? F(u, ["entity"], void 0) : u || {};
    return Object.entries(c).reduce((b, [g, y]) => F(b, [g], y), m);
  })), l = (i, c) => {
    const u = i + c, h = [...e];
    [h[i], h[u]] = [h[u], h[i]], t(h), n === i ? s(u) : n === u && s(i);
  }, o = (i) => {
    t(e.filter((c, u) => u !== i)), n === i ? s(null) : n !== null && n > i && s(n - 1);
  };
  return /* @__PURE__ */ d("section", { className: "editor-group", children: [
    /* @__PURE__ */ d("header", { className: "editor-group-header", children: [
      /* @__PURE__ */ d("h3", { className: "editor-group-title", children: [
        "Categories",
        e.length > 0 && /* @__PURE__ */ a("span", { className: "editor-group-count", children: e.length })
      ] }),
      /* @__PURE__ */ a("p", { className: "editor-group-description", children: "Sizes in any data unit Home Assistant reports, converted to GB." })
    ] }),
    /* @__PURE__ */ d("div", { className: "editor-group-body editor-items", children: [
      e.length === 0 && /* @__PURE__ */ a("p", { className: "editor-items-empty", children: "Nothing added yet." }),
      e.map((i, c) => {
        const u = Ke(i?.entities ?? i?.entity), h = i?.name || `New category ${c + 1}`, m = n === c;
        return /* @__PURE__ */ d("div", { className: `editor-item${m ? " open" : ""}`, children: [
          /* @__PURE__ */ d("div", { className: "editor-item-head", children: [
            /* @__PURE__ */ d("button", { type: "button", className: "button-reset editor-item-toggle", "aria-expanded": m, onClick: () => s(m ? null : c), children: [
              /* @__PURE__ */ a("span", { className: "editor-item-number", "aria-hidden": "true", children: c + 1 }),
              /* @__PURE__ */ d("span", { className: "editor-item-text", children: [
                /* @__PURE__ */ a("span", { className: `editor-item-title${i?.name ? "" : " empty"}`, children: h }),
                u.length > 0 && /* @__PURE__ */ a("span", { className: "editor-item-detail", children: u.length === 1 ? u[0] : `${u.length} entities` })
              ] }),
              /* @__PURE__ */ a(Tt, { className: "editor-item-chevron", size: 18, "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ d("div", { className: "editor-item-actions", children: [
              /* @__PURE__ */ a("button", { type: "button", className: "button-reset editor-item-action", "aria-label": `Move ${h} up`, disabled: c === 0, onClick: () => l(c, -1), children: /* @__PURE__ */ a(Mt, { size: 16, "aria-hidden": "true" }) }),
              /* @__PURE__ */ a("button", { type: "button", className: "button-reset editor-item-action", "aria-label": `Move ${h} down`, disabled: c === e.length - 1, onClick: () => l(c, 1), children: /* @__PURE__ */ a(Ct, { size: 16, "aria-hidden": "true" }) }),
              /* @__PURE__ */ a("button", { type: "button", className: "button-reset editor-item-action destructive", "aria-label": `Remove ${h}`, onClick: () => o(c), children: /* @__PURE__ */ a(Xt, { size: 16, "aria-hidden": "true" }) })
            ] })
          ] }),
          m && /* @__PURE__ */ d("div", { className: "editor-item-fields", children: [
            /* @__PURE__ */ a(S, { label: "Name", value: i?.name, placeholder: "Media", onChange: (b) => r(c, { name: b }) }),
            /* @__PURE__ */ a(
              Re,
              {
                label: "Entities",
                value: u,
                domains: oe,
                hint: "Their sizes are added up.",
                onChange: (b) => r(c, { entities: b.length ? b : void 0 })
              }
            ),
            /* @__PURE__ */ a(
              K,
              {
                label: "Color",
                value: i?.color,
                none: "Automatic",
                options: Hn.map((b) => ({ value: b, label: qn(b) })),
                onChange: (b) => r(c, { color: b })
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
            /* @__PURE__ */ a(Gt, { size: 16, "aria-hidden": "true" }),
            "Add category"
          ]
        }
      )
    ] })
  ] });
}, Qn = ({ config: e, onChange: t }) => {
  const n = (i) => (c) => t(F(e, [i], c)), s = (i) => t(Object.entries(i).reduce((c, [u, h]) => F(c, [u], h), e)), [r, l] = M(typeof e.total == "number" ? "fixed" : "entity"), o = (i) => {
    l(i), i === "fixed" != (typeof e.total == "number") && n("total")(void 0);
  };
  return /* @__PURE__ */ d($, { children: [
    /* @__PURE__ */ d(x, { title: "Card", children: [
      /* @__PURE__ */ a(S, { label: "Title", value: e.title, onChange: n("title"), placeholder: "Storage" }),
      /* @__PURE__ */ a(
        te,
        {
          label: "Bar",
          value: e.bar === "solid" ? "solid" : "dots",
          options: Gn,
          onChange: n("bar"),
          hint: "A matrix of dots, or flat blocks like the Graph card's bars."
        }
      )
    ] }),
    /* @__PURE__ */ d(x, { title: "Data", description: "Where the sizes come from. Until one is picked, the card shows sample data.", children: [
      /* @__PURE__ */ a(te, { label: "Source", value: e.source, options: Wn, onChange: n("source") }),
      e.source === "prometheus" && /* @__PURE__ */ a(Yn, { config: e, set: n, update: s }),
      e.source === "homeassistant" && /* @__PURE__ */ d($, { children: [
        /* @__PURE__ */ a(te, { label: "Total", value: r, options: Vn, onChange: o }),
        r === "fixed" ? /* @__PURE__ */ a(ct, { label: "Size in GB", value: e.total, min: 0, placeholder: "4000", onChange: n("total") }) : /* @__PURE__ */ a(
          ke,
          {
            label: "Size entity",
            value: e.total,
            placeholder: "sensor.nas_size",
            onChange: n("total"),
            hint: "An entity with the volume's size."
          }
        ),
        /* @__PURE__ */ a(
          ke,
          {
            label: "Used",
            value: e.used,
            placeholder: "sensor.nas_used",
            onChange: n("used"),
            hint: "Optional. What the categories leave out of it shows as Other."
          }
        )
      ] })
    ] }),
    e.source === "homeassistant" && /* @__PURE__ */ a(Zn, { items: Array.isArray(e.categories) ? e.categories : [], onChange: n("categories") })
  ] });
}, q = ["cpu", "ram", "storage", "network", "temp"], Xn = 70, qe = 85;
function Ye(e) {
  const t = Array.isArray(e?.sensors) ? e.sensors : Array.isArray(e?.data?.sensors) ? e.data.sensors : q;
  return q.filter((n) => t.includes(n));
}
function Jn(e) {
  return Number.isFinite(e) ? e < 3600 ? `Up ${Math.max(1, Math.round(e / 60))} min` : e < 2 * 86400 ? `Up ${Math.round(e / 3600)} h` : `Up ${Math.floor(e / 86400)} days` : null;
}
function _e(e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0, [n, s] = t >= 1024 ** 2 ? [t / 1024 ** 2, "MB/s"] : t >= 1024 ? [t / 1024, "KB/s"] : [t, "B/s"];
  return `${n < 10 && s === "MB/s" ? n.toFixed(1) : Math.round(n)} ${s}`;
}
function ea(e, t) {
  if (!e) return [];
  const n = e.info?.hostname || "Server", s = [], r = e.temp?.[e.temp.length - 1];
  t.includes("temp") && Number.isFinite(r) && r >= qe && s.push({ level: "alert", title: `${n} is running hot (${Math.round(r)} °C)` });
  const { used: l, total: o } = e.storage || {};
  return t.includes("storage") && o > 0 && ut(l / o * 100) === "high" && s.push({ level: "alert", title: `${n} storage is ${Math.round(l / o * 100)} % full` }), s;
}
const ta = 15 * 1e3;
function na(e, t) {
  const n = !!t && e !== void 0, { data: s, loading: r, error: l } = H(
    () => E("promstats", { card_id: e }),
    { interval: ta, backgroundInterval: De, enabled: n, key: `${e}|${t}` }
  );
  return { stats: s, loading: n && r && !s, error: n ? l : null };
}
const Y = ({ title: e, iconName: t, value: n, tone: s = "", children: r }) => /* @__PURE__ */ d("div", { className: "promstats-row", children: [
  /* @__PURE__ */ d("div", { className: "promstats-row-head", children: [
    /* @__PURE__ */ a(G, { icon: t, size: 16, className: "promstats-row-icon" }),
    /* @__PURE__ */ a("span", { className: "promstats-title", children: e }),
    /* @__PURE__ */ a("span", { className: `promstats-value ${s}`.trim(), children: n })
  ] }),
  r
] }), le = ({ title: e, iconName: t, value: n, max: s, label: r }) => {
  const l = Number.isFinite(n) && s > 0, o = l ? n / s * 100 : 0;
  return /* @__PURE__ */ a(Y, { title: e, iconName: t, value: l ? r || `${Math.round(o)}%` : "No data", children: /* @__PURE__ */ a(ht, { percent: o, label: e }) });
}, aa = ({ network: e }) => /* @__PURE__ */ a(
  Y,
  {
    title: "Network",
    iconName: "lu-Network",
    value: /* @__PURE__ */ d("span", { className: "promstats-network", children: [
      /* @__PURE__ */ a(G, { icon: "lu-ArrowDown", size: 13 }),
      " ",
      _e(e?.in),
      /* @__PURE__ */ a(G, { icon: "lu-ArrowUp", size: 13 }),
      " ",
      _e(e?.out)
    ] })
  }
), sa = ({ data: e }) => {
  if (!e.length) return /* @__PURE__ */ a(Y, { title: "Temperature", iconName: "lu-Thermometer", value: "No data" });
  const t = e[e.length - 1], n = Math.max(...e, 60), s = Math.min(...e, 30), r = t >= qe ? "high" : t >= Xn ? "warn" : "";
  return /* @__PURE__ */ a(Y, { title: "Temperature", iconName: "lu-Thermometer", value: `${t}°C`, tone: r, children: /* @__PURE__ */ a("div", { className: "promstats-history", "aria-hidden": "true", children: e.map((l, o) => /* @__PURE__ */ a("div", { style: { height: `${Math.max(10, (l - s) / (n - s || 1) * 100)}%` } }, o)) }) });
}, la = ({ config: e }) => {
  const { stats: t, loading: n, error: s } = na(e.id, e.instance), r = Ye(e);
  Ee(ea(t, r));
  const l = t?.info?.hostname || e.name || e.instance || "Server", o = e.instance ? t ? Jn(t.uptime) || "Online" : n ? "Loading…" : "No data" : "No host";
  let i;
  return e.instance ? t ? i = /* @__PURE__ */ d("div", { className: "promstats-grid", children: [
    r.includes("cpu") && /* @__PURE__ */ a(le, { title: "CPU Load", iconName: "lu-Cpu", value: t.cpu, max: 100 }),
    r.includes("ram") && /* @__PURE__ */ a(
      le,
      {
        title: "RAM Usage",
        iconName: "lu-MemoryStick",
        value: t.ram?.used,
        max: t.ram?.total,
        label: t.ram && pe(t.ram.used, t.ram.total)
      }
    ),
    r.includes("storage") && /* @__PURE__ */ a(
      le,
      {
        title: "Storage",
        iconName: "lu-HardDrive",
        value: t.storage?.used,
        max: t.storage?.total,
        label: t.storage && pe(t.storage.used, t.storage.total)
      }
    ),
    r.includes("network") && /* @__PURE__ */ a(aa, { network: t.network }),
    r.includes("temp") && /* @__PURE__ */ a(sa, { data: t.temp || [] })
  ] }) : i = /* @__PURE__ */ a(R, { message: n ? "Loading…" : `Couldn't load the server${s ? `: ${s}` : ""}` }) : i = /* @__PURE__ */ a(R, { message: "Choose a host (its Prometheus instance) in the card settings." }), /* @__PURE__ */ a(
    Q,
    {
      className: `promstats-card col-span-${e.colSpan || 1}`,
      title: l,
      subtitle: o,
      icon: e.icon || "lu-Server",
      iconBackground: e.iconBackground,
      iconColor: e.iconColor,
      children: i
    }
  );
}, ra = { cpu: "CPU load", ram: "RAM usage", storage: "Storage", network: "Network", temp: "Temperature" }, ia = ({ config: e, onChange: t }) => {
  const n = (l) => (o) => t(F(e, [l], o)), s = Ye(e), r = (l) => (o) => {
    const i = q.filter((b) => b === l ? o : s.includes(b)), { data: c, ...u } = e, { sensors: h, ...m } = c || {};
    t({ ...u, ...Object.keys(m).length ? { data: m } : {}, sensors: i });
  };
  return /* @__PURE__ */ d($, { children: [
    /* @__PURE__ */ d(x, { title: "Host", description: "Read from Prometheus' node exporter metrics.", children: [
      /* @__PURE__ */ a(
        S,
        {
          label: "Instance",
          value: e.instance,
          onChange: n("instance"),
          placeholder: "docker-node-01",
          hint: "The host's instance label in Prometheus."
        }
      ),
      /* @__PURE__ */ a(S, { label: "Name", value: e.name, onChange: n("name"), placeholder: "Defaults to the instance" }),
      /* @__PURE__ */ a(S, { label: "Mount", value: e.mount, onChange: n("mount"), placeholder: "/", hint: "The filesystem the storage row shows." }),
      /* @__PURE__ */ a(
        S,
        {
          label: "Interfaces",
          value: e.interfaces,
          onChange: n("interfaces"),
          placeholder: "eth0|enp3s0",
          hint: "Optional. A regex of the network interfaces to add up; by default all but loopback, bridges and virtual ones."
        }
      )
    ] }),
    /* @__PURE__ */ a(x, { title: "Rows", children: q.map((l) => /* @__PURE__ */ a(mt, { label: ra[l], checked: s.includes(l), onChange: r(l) }, l)) })
  ] });
}, oa = {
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
}, ca = {
  docked: ["Ready", "ok"],
  idle: ["Ready", "ok"],
  cleaning: ["Cleaning", "busy"],
  returning: ["Cleaning", "busy"],
  paused: ["Paused", "warn"],
  error: ["Error", "bad"],
  unavailable: ["Unavailable", "bad"],
  unknown: ["Unknown", "warn"]
}, Ce = ["var(--system-orange)", "var(--system-purple)", "var(--system-teal)", "var(--system-pink)", "var(--system-green)", "var(--system-blue)"];
function ue(e) {
  const t = String(e?.status || "").toLowerCase(), [n, s] = oa[t] || ca[e?.state] || [e?.status || e?.state || "Unknown", "warn"];
  return t === "df1" ? { text: `${n} · 2 cycles left`, level: s } : t === "df2" ? { text: `${n} · 1 cycle left`, level: s } : { text: n, level: s };
}
const he = (e) => ue(e).level === "busy", me = (e) => e == null ? "" : e >= 90 ? "bad" : e >= 70 ? "warn" : "", Ze = (e) => e == null ? "" : e <= 20 ? "bad" : e <= 40 ? "warn" : "", da = (e) => (e || []).map((t, n) => ({ ...t, color: t.color || Ce[n % Ce.length] }));
function P(e, t = "") {
  if (e == null || !Number.isFinite(e)) return "–";
  const n = e.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return t ? `${n} ${t}` : n;
}
function z(e) {
  const t = new Date(typeof e == "string" ? Date.parse(e) : e ?? NaN);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" });
}
function ua(e) {
  const t = (e || []).filter((n) => n.weight !== null && n.weight !== void 0);
  return t.length === 0 ? null : t.reduce((n, s) => (Date.parse(s.weighed_at) || 0) > (Date.parse(n.weighed_at) || 0) ? s : n);
}
function Qe(e) {
  const t = (e || []).filter((n) => n.visits !== null && n.visits !== void 0);
  return t.length ? t.reduce((n, s) => n + s.visits, 0) : null;
}
function ha(e) {
  let t = null;
  return (e?.cats || []).forEach((n) => (n.visits || []).forEach((s) => {
    (!t || s > t.time) && (t = { time: s, index: n.index });
  })), t;
}
function Z(e) {
  const t = new Date(e);
  return (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()) / 86400;
}
function Xe(e) {
  return !Array.isArray(e) || e.length < 2 ? null : e[e.length - 1].v - e[0].v;
}
function Je(e, t = "") {
  return e === null || !Number.isFinite(e) ? "" : `${e < 0 ? "−" : "+"}${P(Math.abs(e), t)}`;
}
const ma = ({ cats: e, history: t, now: n }) => /* @__PURE__ */ d("div", { className: "lb-chart lb-today", children: [
  /* @__PURE__ */ a("div", { className: "lb-today-lanes", children: e.map((s) => {
    const r = t?.cats?.find((l) => l.index === s.index)?.visits || [];
    return /* @__PURE__ */ d("div", { className: "lb-lane", style: (
      /** @type {import('react').CSSProperties} */
      { "--cat": s.color }
    ), children: [
      /* @__PURE__ */ a("span", { className: "lb-lane-name", children: s.name }),
      /* @__PURE__ */ d("div", { className: "lb-lane-track", role: "img", "aria-label": `${s.name}: ${r.length ? r.map(z).join(", ") : "no visits yet"}`, children: [
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "25%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "50%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "75%" } }),
        r.map((l, o) => /* @__PURE__ */ a("span", { className: "lb-lane-visit", style: { left: `${Z(l) * 100}%` }, children: /* @__PURE__ */ a("span", { className: "lb-lane-time", children: z(l) }) }, `${l}-${o}`)),
        /* @__PURE__ */ a("span", { className: "lb-now", style: { left: `${Z(n) * 100}%` } })
      ] })
    ] }, s.index);
  }) }),
  /* @__PURE__ */ d("div", { className: "lb-axis lb-chart-axis", "aria-hidden": "true", children: [
    /* @__PURE__ */ a("span", { children: "00" }),
    /* @__PURE__ */ a("span", { children: "06" }),
    /* @__PURE__ */ a("span", { children: "12" }),
    /* @__PURE__ */ a("span", { children: "18" }),
    /* @__PURE__ */ a("span", { children: "24" })
  ] })
] }), pa = ({ cats: e, history: t }) => {
  const n = t?.start ?? null, s = e.map((i) => t?.cats?.find((c) => c.index === i.index)?.days || Array(7).fill(0)), r = Array.from({ length: 7 }, (i, c) => s.reduce((u, h) => u + (h[c] || 0), 0)), l = Math.max(4, ...r), o = (i) => {
    if (i === 6) return "Today";
    if (n === null) return "";
    const c = new Date(n);
    return c.setDate(c.getDate() + i), c.toLocaleDateString(void 0, { weekday: "short" });
  };
  return /* @__PURE__ */ a("div", { className: "lb-chart lb-week", role: "img", "aria-label": `Visits per day: ${r.map((i, c) => `${o(c)} ${i}`).join(", ")}`, children: r.map((i, c) => /* @__PURE__ */ d("div", { className: "lb-day", children: [
    /* @__PURE__ */ d("div", { className: "lb-day-bar", children: [
      /* @__PURE__ */ a("b", { className: "lb-day-total", children: i }),
      e.map((u, h) => {
        const m = s[h][c] || 0;
        return m > 0 && /* @__PURE__ */ a("span", { className: "lb-day-part", style: { height: `${m / l * 100}%`, background: u.color } }, u.index);
      })
    ] }),
    /* @__PURE__ */ a("span", { className: "lb-day-name", children: o(c) })
  ] }, c)) });
}, ga = ({ cats: e, history: t }) => /* @__PURE__ */ a("div", { className: "lb-chart lb-weight", children: e.map((n) => {
  const s = t?.cats?.find((g) => g.index === n.index)?.points || [], r = Xe(s), l = s.map((g) => g.v), o = l.length ? Math.min(...l) : 0, i = l.length ? Math.max(...l) : 1, c = Math.max((i - o) * 0.15, 0.05), u = s[0]?.t ?? 0, h = s[s.length - 1]?.t ?? 1, m = (g) => h > u ? (g - u) / (h - u) * 100 : 50, b = (g) => 100 - (g - (o - c)) / (i - o + c * 2) * 100;
  return /* @__PURE__ */ d("div", { className: "lb-weight-cat", style: (
    /** @type {import('react').CSSProperties} */
    { "--cat": n.color }
  ), children: [
    /* @__PURE__ */ d("div", { className: "lb-weight-head", children: [
      /* @__PURE__ */ a("b", { children: n.name }),
      /* @__PURE__ */ d("span", { children: [
        P(n.weight ?? l[l.length - 1] ?? null, n.weight_unit),
        r !== null && ` · ${Je(r, n.weight_unit)} in 30 days`
      ] })
    ] }),
    s.length > 1 ? /* @__PURE__ */ d("div", { className: "lb-weight-plot", children: [
      /* @__PURE__ */ d("span", { className: "lb-weight-scale", "aria-hidden": "true", children: [
        /* @__PURE__ */ a("span", { style: { top: `${b(i)}%` }, children: P(i) }),
        i !== o && /* @__PURE__ */ a("span", { style: { top: `${b(o)}%` }, children: P(o) })
      ] }),
      /* @__PURE__ */ a("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", role: "img", "aria-label": `${n.name}'s weight over 30 days, from ${P(s[0].v, n.weight_unit)} to ${P(s[s.length - 1].v, n.weight_unit)}`, children: /* @__PURE__ */ a("polyline", { points: s.map((g) => `${m(g.t).toFixed(2)},${b(g.v).toFixed(2)}`).join(" "), vectorEffect: "non-scaling-stroke" }) })
    ] }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: t ? "No weights in the last 30 days" : "Loading…" })
  ] }, n.index);
}) }), ba = 5e3, fa = { today: 6e4, week: 5 * 6e4, weight: 10 * 6e4 }, ya = 800, va = 4e3;
function Na(e, t) {
  const { data: n, loading: s, error: r, updatedAt: l, refresh: o } = H(
    () => E("litterbox", { endpoint: "litterbox", card_id: e }),
    { interval: ba, backgroundInterval: Pe, enabled: t && e !== void 0, key: String(e) }
  ), [i, c] = M(
    /** @type {Object|null} */
    null
  ), u = I(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  D(() => () => clearTimeout(u.current), []);
  let h = n || null;
  if (h && i && i.until > l) {
    const { until: g, ...y } = i;
    h = {
      ...h,
      ...y,
      clean_delay: y.clean_delay !== void 0 && h.clean_delay ? { ...h.clean_delay, value: y.clean_delay } : h.clean_delay,
      globe_light: y.globe_light !== void 0 && h.globe_light ? { ...h.globe_light, value: y.globe_light } : h.globe_light
    };
  }
  const m = Ae(async (g, y = {}, v = null) => {
    v && c((_) => ({ ..._?.until > Date.now() ? _ : {}, ...v, until: Date.now() + va }));
    try {
      await E("litterbox", { endpoint: "litterbox_action", card_id: e, action: g, ...y }), clearTimeout(u.current), u.current = setTimeout(o, ya);
    } catch (_) {
      console.error(`Litter box ${g}:`, _), c(null);
    }
  }, [e, o]);
  return { box: h, loading: s && !n, error: n ? null : r, run: {
    clean: () => m("clean", {}, { status: "ccp" }),
    reset: () => m("reset"),
    setCleanDelay: (g) => m("set_clean_delay", { value: g }, { clean_delay: g }),
    setGlobeLight: (g) => m("set_globe_light", { value: g }, { globe_light: g }),
    setPanelLock: (g) => m("set_panel_lock", { value: g }, { panel_lock: g })
  } };
}
function ce(e, t, n) {
  const { data: s, loading: r, error: l } = H(
    () => E("litterbox", { endpoint: "litterbox_history", card_id: e, range: t }),
    { interval: fa[t] || 6e4, enabled: n && e !== void 0, key: `${e}|${t}` }
  );
  return { history: s || null, loading: r && !s, error: s ? null : l };
}
const wa = 4e3, $a = [["today", "Today"], ["week", "7 days"], ["weight", "Weight"]], ka = {
  today: "From each cat's visits-today sensor.",
  week: "Visits per day, stacked by cat.",
  weight: "Weight per cat as the robot measured it."
}, U = (e) => e.stopPropagation(), O = ({ icon: e, name: t, children: n }) => /* @__PURE__ */ d("div", { className: "lb-set-row", children: [
  e,
  /* @__PURE__ */ a("span", { className: "lb-set-name", children: t }),
  n
] }), Se = ({ label: e, select: t, onChange: n, format: s = (r) => r }) => /* @__PURE__ */ a("div", { className: "lb-seg", role: "group", "aria-label": e, children: t.options.map((r) => /* @__PURE__ */ a("button", { type: "button", className: "button-reset", "aria-pressed": t.value === r, onClick: () => n(r), children: s(r) }, r)) }), Me = (e) => e && e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "), _a = (e) => /^\d+$/.test(e) ? `${e} min` : e, Ca = ({ box: e, cats: t, cardId: n, run: s, onClose: r }) => {
  const l = I(
    /** @type {HTMLDialogElement|null} */
    null
  ), o = I(
    /** @type {HTMLButtonElement|null} */
    null
  ), i = I(!1), [c, u] = M(t.length ? "today" : null), [h, m] = M(!1), [b, g] = M(() => Date.now()), { history: y } = ce(n, c || "today", !!c), v = y?.range === c ? y : null, _ = ce(n, "weight", t.length > 0).history, f = ue(e), N = he(e);
  D(() => {
    const p = setInterval(() => g(Date.now()), 6e4);
    return () => clearInterval(p);
  }, []), D(() => {
    if (!h) return;
    const p = setTimeout(() => m(!1), wa);
    return () => clearTimeout(p);
  }, [h]), at(() => {
    const p = l.current;
    if (!p) return;
    const T = (
      /** @type {HTMLElement|null} */
      document.activeElement
    );
    return p.open || (p.showModal ? p.showModal() : p.setAttribute("open", "")), o.current?.focus(), () => {
      p.open && p.close?.(), T?.focus?.();
    };
  }, []);
  const L = () => {
    if (!h) {
      m(!0);
      return;
    }
    m(!1), s.reset();
  }, C = [f.text, e.last_seen ? `last seen ${z(e.last_seen)}` : null].filter(Boolean).join(" · "), X = e.clean_delay || e.globe_light || e.panel_lock !== null || e.sleep, J = e.hopper || e.firmware || e.last_seen;
  return pt(
    /* @__PURE__ */ a(
      "dialog",
      {
        ref: l,
        className: "lb-overlay",
        "aria-labelledby": "lb-dialog-title",
        onCancel: (p) => {
          p.preventDefault(), r();
        },
        onKeyDown: U,
        onPointerUp: U,
        onTouchStart: U,
        onTouchMove: U,
        onTouchEnd: U,
        onContextMenu: U,
        onPointerDown: (p) => {
          p.stopPropagation(), i.current = p.target === p.currentTarget;
        },
        onClick: (p) => {
          p.stopPropagation(), p.target === p.currentTarget && i.current && r(), i.current = !1;
        },
        children: /* @__PURE__ */ d("div", { className: `lb-panel${c ? "" : " single"}`, children: [
          /* @__PURE__ */ a("div", { className: "lb-grabber", "aria-hidden": "true" }),
          /* @__PURE__ */ d("header", { className: "lb-head", children: [
            /* @__PURE__ */ a("span", { className: "lb-head-icon", "aria-hidden": "true", children: /* @__PURE__ */ a(G, { icon: "mdi:cat", size: 22 }) }),
            /* @__PURE__ */ d("div", { className: "lb-head-titles", children: [
              /* @__PURE__ */ a("h2", { id: "lb-dialog-title", className: "lb-head-title", children: e.name }),
              /* @__PURE__ */ a("div", { className: "lb-head-sub", children: C })
            ] }),
            /* @__PURE__ */ a("button", { type: "button", ref: o, className: "button-reset lb-round", "aria-label": "Close", onClick: r, children: /* @__PURE__ */ a(en, { size: 20, "aria-hidden": "true" }) })
          ] }),
          /* @__PURE__ */ d("div", { className: "lb-panes", children: [
            c && /* @__PURE__ */ d("div", { className: "lb-view-pane", children: [
              /* @__PURE__ */ a("div", { className: "lb-seg lb-tabs", role: "tablist", "aria-label": "History", children: $a.map(([p, T]) => /* @__PURE__ */ a("button", { type: "button", role: "tab", className: "button-reset", "aria-selected": c === p, "aria-pressed": c === p, onClick: () => u(p), children: T }, p)) }),
              /* @__PURE__ */ d("div", { className: "lb-viewer", role: "tabpanel", children: [
                t.length > 1 && /* @__PURE__ */ a("div", { className: "lb-legend", children: t.map((p) => /* @__PURE__ */ a("span", { style: (
                  /** @type {import('react').CSSProperties} */
                  { "--cat": p.color }
                ), children: p.name }, p.index)) }),
                v ? c === "today" ? /* @__PURE__ */ a(ma, { cats: t, history: v, now: b }) : c === "week" ? /* @__PURE__ */ a(pa, { cats: t, history: v }) : /* @__PURE__ */ a(ga, { cats: t, history: v }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: "Loading…" }),
                /* @__PURE__ */ a("div", { className: "lb-viewer-note", children: ka[c] })
              ] })
            ] }),
            /* @__PURE__ */ d("div", { className: "lb-side", children: [
              /* @__PURE__ */ d("div", { className: "lb-side-scroll", children: [
                (e.waste !== null || e.litter !== null) && /* @__PURE__ */ d($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Levels" }),
                  e.waste !== null && /* @__PURE__ */ d("div", { className: `lb-part ${me(e.waste)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Waste drawer" }),
                    /* @__PURE__ */ d("span", { className: "lb-part-value", children: [
                      Math.round(e.waste),
                      "%",
                      e.waste >= 70 ? " · empty soon" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.waste}%` } }) })
                  ] }),
                  e.litter !== null && /* @__PURE__ */ d("div", { className: `lb-part ${Ze(e.litter)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Litter" }),
                    /* @__PURE__ */ d("span", { className: "lb-part-value", children: [
                      Math.round(e.litter),
                      "%",
                      e.litter <= 40 ? " · top up" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.litter}%` } }) })
                  ] })
                ] }),
                t.length > 0 && /* @__PURE__ */ d($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Cats" }),
                  t.map((p) => {
                    const T = Xe(_?.cats?.find((ee) => ee.index === p.index)?.points);
                    return /* @__PURE__ */ d("div", { className: "lb-cat-line", style: (
                      /** @type {import('react').CSSProperties} */
                      { "--cat": p.color }
                    ), children: [
                      /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
                      /* @__PURE__ */ a("b", { children: p.name }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-weight", children: P(p.weight, p.weight_unit) }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-sub", children: p.visits !== null ? `${p.visits} ${p.visits === 1 ? "visit" : "visits"} today` : "" }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-change", children: T !== null ? `${Je(T, p.weight_unit)} / 30 d` : "" })
                    ] }, p.index);
                  })
                ] }),
                X && /* @__PURE__ */ d($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Settings" }),
                  e.clean_delay && e.clean_delay.options.length > 0 && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(ve, { size: 18, "aria-hidden": "true" }), name: "Clean after", children: /* @__PURE__ */ a(Se, { label: "Clean after", select: e.clean_delay, onChange: s.setCleanDelay, format: _a }) }),
                  e.globe_light && e.globe_light.options.length > 0 && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(je, { size: 18, "aria-hidden": "true" }), name: "Globe light", children: /* @__PURE__ */ a(Se, { label: "Globe light", select: e.globe_light, onChange: s.setGlobeLight, format: Me }) }),
                  e.panel_lock !== null && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(Dt, { size: 18, "aria-hidden": "true" }), name: "Panel lock", children: /* @__PURE__ */ a(
                    "button",
                    {
                      type: "button",
                      role: "switch",
                      className: "button-reset lb-switch-hit",
                      "aria-checked": e.panel_lock,
                      "aria-label": "Panel lock",
                      onClick: () => s.setPanelLock(!e.panel_lock),
                      children: /* @__PURE__ */ a("span", { className: "lb-switch" })
                    }
                  ) }),
                  e.sleep && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(xt, { size: 18, "aria-hidden": "true" }), name: "Sleep mode", children: /* @__PURE__ */ d("span", { className: "lb-set-value", children: [
                    z(e.sleep.start),
                    " – ",
                    z(e.sleep.end)
                  ] }) })
                ] }),
                J && /* @__PURE__ */ d($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Device" }),
                  e.hopper && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(qt, { size: 18, "aria-hidden": "true" }), name: "Hopper", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: Me(e.hopper) }) }),
                  e.firmware && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(Pt, { size: 18, "aria-hidden": "true" }), name: "Firmware", children: /* @__PURE__ */ a("span", { className: `lb-set-value${e.firmware.update ? " lb-update" : ""}`, children: e.firmware.update ? `Update to ${e.firmware.latest || "new version"}` : e.firmware.installed ? `${e.firmware.installed} · up to date` : "Up to date" }) }),
                  e.last_seen && /* @__PURE__ */ a(O, { icon: /* @__PURE__ */ a(ve, { size: 18, "aria-hidden": "true" }), name: "Last seen", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: z(e.last_seen) }) })
                ] })
              ] }),
              /* @__PURE__ */ a("div", { className: "lb-primary", children: /* @__PURE__ */ d("div", { className: `lb-actions${e.resettable ? "" : " single"}`, children: [
                /* @__PURE__ */ d("button", { type: "button", className: "button-reset lb-action accent", disabled: N || e.state === "unavailable", onClick: s.clean, children: [
                  /* @__PURE__ */ a(Ie, { size: 18, "aria-hidden": "true" }),
                  N ? `${f.text}…` : "Clean now"
                ] }),
                e.resettable && /* @__PURE__ */ d("button", { type: "button", className: `button-reset lb-action${h ? " confirm" : ""}`, onClick: L, children: [
                  /* @__PURE__ */ a(Vt, { size: 18, "aria-hidden": "true" }),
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
}, Sa = ({ box: e, cats: t, today: n }) => {
  const s = Qe(t), r = ua(t), l = ha(n);
  return /* @__PURE__ */ d("div", { className: "lb-stats", children: [
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Visits today" }),
      /* @__PURE__ */ a("b", { children: s ?? "–" })
    ] }),
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: r && t.length > 1 ? `${r.name}'s weight` : "Cat weight" }),
      /* @__PURE__ */ d("b", { children: [
        r ? P(r.weight) : "–",
        r?.weight_unit && /* @__PURE__ */ a("small", { children: r.weight_unit })
      ] })
    ] }),
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Last visit" }),
      /* @__PURE__ */ a("b", { children: l ? z(l.time) : e.last_seen && !t.length ? z(e.last_seen) : "–" })
    ] })
  ] });
}, Le = ({ name: e, value: t, level: n }) => /* @__PURE__ */ d("div", { className: `lb-level ${n}`, children: [
  /* @__PURE__ */ d("div", { className: "lb-level-head", children: [
    /* @__PURE__ */ a("span", { children: e }),
    /* @__PURE__ */ a("b", { children: t === null ? "–" : `${Math.round(t)}%` })
  ] }),
  /* @__PURE__ */ a("div", { className: "lb-bar", role: "meter", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t ?? void 0, children: /* @__PURE__ */ a("div", { style: { width: `${t ?? 0}%` } }) })
] }), Ma = ({ box: e }) => {
  const t = [
    e.waste !== null && /* @__PURE__ */ a(Le, { name: "Waste drawer", value: e.waste, level: me(e.waste) }, "waste"),
    e.litter !== null && /* @__PURE__ */ a(Le, { name: "Litter", value: e.litter, level: Ze(e.litter) }, "litter")
  ].filter(Boolean);
  return t.length ? /* @__PURE__ */ a("div", { className: "lb-levels", children: t }) : null;
}, La = ({ cats: e, today: t, now: n }) => {
  const s = `${Z(n) * 100}%`;
  return /* @__PURE__ */ d("div", { className: "lb-timelines", style: (
    /** @type {import('react').CSSProperties} */
    { "--rows": e.length }
  ), children: [
    /* @__PURE__ */ a("span", { className: "lb-timelines-title", children: "Today" }),
    e.map((r) => {
      const l = t?.cats?.find((o) => o.index === r.index)?.visits || [];
      return /* @__PURE__ */ d("div", { className: "lb-cat-row", style: (
        /** @type {import('react').CSSProperties} */
        { "--cat": r.color }
      ), children: [
        /* @__PURE__ */ a("b", { className: "lb-cat-name", children: r.name }),
        /* @__PURE__ */ d("div", { className: "lb-track", role: "img", "aria-label": `${r.name}: ${l.length ? l.map(z).join(", ") : "no visits yet"} today`, children: [
          l.map((o, i) => /* @__PURE__ */ a("span", { className: "lb-visit", style: { left: `${Z(o) * 100}%` } }, `${o}-${i}`)),
          /* @__PURE__ */ a("span", { className: "lb-now", style: { left: s } })
        ] }),
        /* @__PURE__ */ a("span", { className: "lb-cat-count", children: r.visits !== null ? `${r.visits} ${r.visits === 1 ? "visit" : "visits"}` : "" })
      ] }, r.index);
    }),
    /* @__PURE__ */ d("div", { className: "lb-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ a("span", { children: "00" }),
      /* @__PURE__ */ a("span", { children: "06" }),
      /* @__PURE__ */ a("span", { children: "12" }),
      /* @__PURE__ */ a("span", { children: "18" }),
      /* @__PURE__ */ a("span", { children: "24" })
    ] })
  ] });
}, Ta = ({ box: e, onClean: t }) => {
  const n = he(e);
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      className: "button-reset two-tone-header-action lb-clean",
      "aria-label": "Clean now",
      title: "Clean now",
      disabled: n || e.state === "unavailable",
      onClick: t,
      children: /* @__PURE__ */ a(Ie, { size: 19, "aria-hidden": "true" })
    }
  );
}, Te = "mdi:cat", za = "linear-gradient(180deg, #d58cf7, #9b3fd6)", Aa = { "": "var(--system-purple)", warn: "var(--system-orange)", bad: "var(--system-red)" }, Pa = ({ config: e }) => {
  const t = e.tileSize === "quarter" || e.tileSize === "half" ? e.tileSize : "full", { box: n, loading: s, error: r, run: l } = Na(e.id, !!e.entity_id), o = da(n?.cats), { history: i } = ce(e.id, "today", !!n && o.some((f) => f.visits !== null) && t !== "quarter"), [c, u] = M(!1), [h, m] = M(() => Date.now());
  D(() => {
    if (t !== "full") return;
    const f = setInterval(() => m(Date.now()), 6e4);
    return () => clearInterval(f);
  }, [t]);
  const b = n ? ue(n) : null, g = c && n && /* @__PURE__ */ a(Ca, { box: n, cats: o, cardId: e.id, run: l, onClose: () => u(!1) });
  if (t === "quarter") {
    const f = e.title || n?.name || "Litter box", N = n ? me(n.waste) : "", L = n ? he(n) : !1, C = n ? L || b.level === "bad" || n.waste === null ? b.text : `Drawer ${Math.round(n.waste)}%` : s ? "Loading…" : "Unavailable";
    return /* @__PURE__ */ d("div", { className: "ha-control-card litterbox-tile", children: [
      /* @__PURE__ */ d("div", { className: `ha-tile has-dialog ${L ? "on" : "off"}`, children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "button-reset ha-tile-open",
            "aria-haspopup": "dialog",
            "aria-label": `${f}, ${C}. Show details`,
            disabled: !n,
            onClick: () => u(!0)
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "button-reset lb-ring",
            style: (
              /** @type {import('react').CSSProperties} */
              { "--p": n?.waste ?? 0, "--c": Aa[N] }
            ),
            "aria-label": `${f}: clean now`,
            disabled: !n || L,
            onClick: l.clean,
            children: /* @__PURE__ */ a(G, { icon: e.icon || Te, size: 18 })
          }
        ),
        /* @__PURE__ */ d("div", { className: "ha-tile-content", children: [
          /* @__PURE__ */ a("div", { className: "ha-tile-name", title: f, children: f }),
          /* @__PURE__ */ a("div", { className: "ha-tile-state", children: C })
        ] })
      ] }),
      g
    ] });
  }
  let y;
  if (!e.entity_id) y = /* @__PURE__ */ a(R, { message: "Choose the litter box's vacuum entity in the card settings." });
  else if (!n) y = /* @__PURE__ */ a(R, { message: s ? "Loading…" : `Couldn't load the litter box${r ? `: ${r}` : ""}` });
  else {
    const f = t === "full" && o.some((N) => N.visits !== null);
    y = /* @__PURE__ */ d($, { children: [
      /* @__PURE__ */ a(Sa, { box: n, cats: o, today: i }),
      /* @__PURE__ */ a(Ma, { box: n }),
      f && /* @__PURE__ */ a(La, { cats: o.filter((N) => N.visits !== null), today: i, now: h })
    ] });
  }
  const v = n ? Qe(o) : null, _ = n ? [b.text, n.last_seen ? `last seen ${z(n.last_seen)}` : v !== null ? `${v} visits today` : null].filter(Boolean).join(" · ") : void 0;
  return /* @__PURE__ */ d($, { children: [
    /* @__PURE__ */ a(
      Q,
      {
        className: `litterbox-card size-${t} status-${b?.level || "none"}`,
        title: e.title || n?.name || "Litter box",
        subtitle: _,
        icon: e.icon || Te,
        iconBackground: e.iconBackground || za,
        iconColor: e.iconColor || "#fff",
        onHeaderClick: n ? () => u(!0) : void 0,
        headerLabel: n ? `${n.name} details` : void 0,
        actions: n && /* @__PURE__ */ a(Ta, { box: n, onClean: l.clean }),
        children: /* @__PURE__ */ a("div", { className: "lb-body", children: y })
      }
    ),
    g
  ] });
}, et = [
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
], Ea = (e, t) => {
  const n = { ...e, entity_id: t }, s = /^vacuum\.(.+?)_litter_box$/.exec(t || "")?.[1];
  if (!s) return n;
  for (const { key: r, pattern: l } of et)
    n[r] || (n[r] = l.replace("<p>", s));
  return n;
}, Oa = ({ config: e, onChange: t }) => {
  const n = (s) => (r) => t(F(e, [s], r));
  return /* @__PURE__ */ d($, { children: [
    /* @__PURE__ */ d(x, { title: "Litter box", children: [
      /* @__PURE__ */ a(
        ie,
        {
          label: "Vacuum entity",
          value: e.entity_id,
          onChange: (s) => t(Ea(e, s)),
          domains: ["vacuum"],
          placeholder: "vacuum.litter_robot_4_litter_box",
          clearable: !1,
          hint: "For a Litter-Robot, the other entities below are filled in for you."
        }
      ),
      /* @__PURE__ */ a(S, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" })
    ] }),
    /* @__PURE__ */ a(x, { title: "Entities", description: "Optional entities of the litter box. Those left empty are hidden.", children: et.map(({ key: s, label: r, domains: l, pattern: o }) => /* @__PURE__ */ a(ie, { label: r, domains: l, value: e[s], onChange: n(s), placeholder: o.replace("<p>", "litter_robot_4") }, s)) }),
    /* @__PURE__ */ a(
      Oe,
      {
        label: "Cats",
        items: Array.isArray(e.cats) ? e.cats : [],
        onChange: n("cats"),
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
}, Ba = {
  id: "glassboard-cards",
  name: "Glassboard Cards",
  register(e) {
    e.registerCard("printer", {
      Component: hn,
      headerIcon: !0,
      name: "3D Printer",
      description: "Progress, temperatures, spools and controls of a Bambu Lab printer",
      icon: "mdi:printer-3d-nozzle",
      sizes: ["half", "1"],
      defaults: { printer: "" },
      Editor: pn
    }), e.registerCard("storage", {
      Component: In,
      headerIcon: !0,
      name: "Storage",
      description: "How full a volume is and what takes the space",
      icon: "lu-HardDrive",
      sizes: ["half", "1", "2", "3"],
      defaults: { colSpan: 2 },
      Editor: Qn
    }), e.registerCard("promstats", {
      Component: la,
      headerIcon: !0,
      name: "Server Stats (Prometheus)",
      description: "CPU, memory, storage, network and temperature of a host, from Prometheus",
      icon: "lu-Gauge",
      defaults: { colSpan: 2, instance: "", sensors: ["cpu", "ram", "storage", "network", "temp"] },
      Editor: ia
    }), e.registerCard("litterbox", {
      Component: Pa,
      headerIcon: !0,
      name: "Litter box",
      description: "Waste drawer, litter level, visits and weight of each cat",
      icon: "mdi:cat",
      sizes: ["quarter", "half", "1"],
      defaults: { entity_id: "" },
      Editor: Oa
    });
  }
};
export {
  Ba as default
};
