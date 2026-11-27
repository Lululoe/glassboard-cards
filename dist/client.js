import { jsx as a, Fragment as $, jsxs as c } from "react/jsx-runtime";
import { forwardRef as $e, createElement as X, useState as A, useRef as R, useEffect as B, useCallback as ke, useLayoutEffect as Ue } from "react";
import { usePolling as V, callService as F, BACKGROUND_FAST as Ce, useCardNotice as We, TwoToneBase as ee, EmptyState as G, Group as I, TextField as L, ListField as te, setIn as ne, Icon as ae, formatRelativeTime as Ve, formatFullTime as He, chartColor as Ke, useElementSize as se, useTheme as qe, BACKGROUND_SLOW as Ye, useNow as Ze, SegmentedField as oe, EntityPicker as ce } from "@glassboard/sdk";
import { createPortal as Qe } from "react-dom";
const de = {
  running: { kind: "running", label: "Printing" },
  prepare: { kind: "running", label: "Preparing" },
  slicing: { kind: "running", label: "Slicing" },
  init: { kind: "running", label: "Starting" },
  pause: { kind: "paused", label: "Paused" },
  failed: { kind: "failed", label: "Failed" },
  finish: { kind: "finished", label: "Finished" },
  idle: { kind: "idle", label: "Ready" }
}, Xe = { kind: "offline", label: "Offline" }, Je = /* @__PURE__ */ new Set(["idle", "printing", "unknown", "offline", "paused_user"]), ue = { paused_filament_runout: "Filament ran out" };
function E(e) {
  return Object.hasOwn(de, e) ? de[e] : Xe;
}
function et(e) {
  if (e == null) return "";
  const t = Math.max(1, Math.round(e)), n = Math.floor(t / 60);
  return n === 0 ? `${t}m` : t % 60 ? `${n}h ${t % 60}m` : `${n}h`;
}
function Y(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e || NaN);
  if (Number.isNaN(n.getTime())) return "";
  const s = n.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return n.toDateString() === t.toDateString() ? s : `${n.toLocaleDateString(void 0, { weekday: "short" })} ${s}`;
}
function Se(e) {
  if (!e || Je.has(e)) return "";
  if (Object.hasOwn(ue, e)) return ue[e];
  const t = e.replace(/^paused_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const U = (...e) => e.filter(Boolean).join(" · ");
function Me(e) {
  const { kind: t } = E(e.status);
  return t === "idle" || t === "offline" ? 0 : t === "finished" ? 100 : Math.min(100, Math.max(0, Math.round(e.progress ?? 0)));
}
function Le(e, t = /* @__PURE__ */ new Date()) {
  const { kind: n } = E(e.status), s = `${Me(e)}%`, i = et(e.remaining), l = Se(e.stage);
  switch (n) {
    case "running": {
      const o = Y(e.endTime, t), r = e.status !== "running";
      return {
        big: s,
        time: r && l || (i ? `${i} left` : l || "Printing"),
        detail: o ? `Done at ${o}` : ""
      };
    }
    case "paused":
      return { big: s, time: l || "Paused", detail: i ? `${i} still to go` : "" };
    case "failed": {
      const o = Y(e.changedAt, t);
      return { big: s, time: e.error || l || "Print failed", detail: o ? `Stopped at ${o}` : "" };
    }
    case "finished": {
      const o = Y(e.endTime, t);
      return {
        big: "100%",
        time: o ? `Finished at ${o}` : "Finished",
        detail: U(e.weight !== null && `${Math.round(e.weight)} g`, e.length !== null && `${e.length} m`)
      };
    }
    case "idle":
      return { big: "Ready", time: "Nothing printing", detail: e.humidity !== null ? `AMS at ${e.humidity}% humidity` : "" };
    default:
      return { big: "Offline", time: "Can't reach the printer", detail: "" };
  }
}
const he = (e) => U(e.slot, e.empty ? "empty" : e.name, e.active && "in use").replace(/ · /g, ", ");
function tt(e) {
  if (!e) return [];
  const { kind: t } = E(e.status), n = e.name || "Printer", s = e.job ? ` ${e.job}` : "", i = t === "paused" && /^paused_/.test(e.stage || "") && e.stage !== "paused_user";
  if (t === "failed" || i || e.error && t !== "idle" && t !== "finished") {
    const l = e.error || Se(e.stage) || (t === "failed" ? "Print failed" : "");
    return [{ level: "alert", title: `${n}: ${l || "Print stopped"}` }];
  }
  if (t === "paused") return [{ level: "todo", title: `${n}: print paused` }];
  if (t === "running") {
    const l = Number.isFinite(e.progress) ? ` · ${Math.round(e.progress)} %` : "";
    return [{ level: "activity", title: `${n}: printing${s}${l}` }];
  }
  return [];
}
const nt = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), at = (e) => e.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (t, n, s) => s ? s.toUpperCase() : n.toLowerCase()
), me = (e) => {
  const t = at(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, ze = (...e) => e.filter((t, n, s) => !!t && t.trim() !== "" && s.indexOf(t) === n).join(" ").trim(), st = (e) => {
  for (const t in e)
    if (t.startsWith("aria-") || t === "role" || t === "title")
      return !0;
};
var lt = {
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
const it = $e(
  ({
    color: e = "currentColor",
    size: t = 24,
    strokeWidth: n = 2,
    absoluteStrokeWidth: s,
    className: i = "",
    children: l,
    iconNode: o,
    ...r
  }, d) => X(
    "svg",
    {
      ref: d,
      ...lt,
      width: t,
      height: t,
      stroke: e,
      strokeWidth: s ? Number(n) * 24 / Number(t) : n,
      className: ze("lucide", i),
      ...!l && !st(r) && { "aria-hidden": "true" },
      ...r
    },
    [
      ...o.map(([h, u]) => X(h, u)),
      ...Array.isArray(l) ? l : [l]
    ]
  )
);
const C = (e, t) => {
  const n = $e(
    ({ className: s, ...i }, l) => X(it, {
      ref: l,
      iconNode: t,
      className: ze(
        `lucide-${nt(me(e))}`,
        `lucide-${e}`,
        s
      ),
      ...i
    })
  );
  return n.displayName = me(e), n;
};
const rt = [
  ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
], pe = C("clock", rt);
const ot = [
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
], ct = C("cpu", ot);
const dt = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
], Te = C("lightbulb", dt);
const ut = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], ht = C("lock", ut);
const mt = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], pt = C("moon", mt);
const bt = [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
], gt = C("pause", bt);
const ft = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], yt = C("play", ft);
const vt = [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
], wt = C("power", vt);
const Nt = [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
], Ae = C("rotate-cw", Nt);
const _t = [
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
], $t = C("sparkles", _t);
const kt = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], Ct = C("square", kt);
const St = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], Mt = C("x", St), Lt = 3e3, zt = 800, Tt = 2500;
function At(e, t) {
  const { data: n, loading: s, error: i, updatedAt: l, refresh: o } = V(
    () => F("printer", { endpoint: "printer", card_id: e }),
    { interval: Lt, backgroundInterval: Ce, enabled: t && e !== void 0, key: String(e) }
  ), [r, d] = A(
    /** @type {Object|null} */
    null
  ), h = R(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  B(() => () => clearTimeout(h.current), []);
  const u = n && r && r.until > l ? { ...n, ...r.values } : n, b = ke(async (p, y) => {
    d({ values: y, until: Date.now() + Tt });
    try {
      await F("printer", { endpoint: "action", card_id: e, action: p }), clearTimeout(h.current), h.current = setTimeout(o, zt);
    } catch (v) {
      console.error(`Printer ${p}:`, v), d(null);
    }
  }, [e, o]);
  return { printer: u, loading: s && !n, error: n ? null : i, run: {
    pause: () => b("pause", { status: "pause" }),
    resume: () => b("resume", { status: "running" }),
    stop: () => b("stop", { status: "idle" }),
    toggleLight: () => u?.light === "on" ? b("light_off", { light: "off" }) : b("light_on", { light: "on" })
  } };
}
const Dt = "linear-gradient(180deg, #5ee07f, #24b04a)", Pt = 3e3, Et = {
  running: "var(--system-green)",
  paused: "var(--system-orange)",
  failed: "var(--system-red)",
  finished: "var(--system-green)"
}, j = (e) => e === null ? "–" : `${Math.round(e)}°`, xt = ({ printer: e, run: t }) => {
  const [n, s] = A(!1), i = R(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  B(() => () => clearTimeout(i.current), []);
  const { kind: l } = E(e.status), o = () => {
    clearTimeout(i.current), s(!n), n ? t.stop() : i.current = setTimeout(() => s(!1), Pt);
  }, r = l === "running" || l === "paused";
  return /* @__PURE__ */ c("div", { className: "printer-buttons", children: [
    l === "running" && e.controls.pause && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Pause print", title: "Pause print", onClick: t.pause, children: /* @__PURE__ */ a(gt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    l === "paused" && e.controls.resume && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Resume print", title: "Resume print", onClick: t.resume, children: /* @__PURE__ */ a(yt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    r && e.controls.stop && /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${n ? " printer-confirm" : ""}`,
        "aria-label": n ? "Confirm stopping the print" : "Stop print",
        title: n ? "Confirm stopping the print" : "Stop print",
        onClick: o,
        children: n ? "Stop?" : /* @__PURE__ */ a(Ct, { size: 18, fill: "currentColor", stroke: "none" })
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
        children: /* @__PURE__ */ a(Te, { size: 20, fill: e.light === "on" ? "currentColor" : "none", "aria-hidden": "true" })
      }
    )
  ] });
}, De = ({ printer: e }) => {
  const t = Me(e);
  return /* @__PURE__ */ a("div", { className: "printer-bar", role: "progressbar", "aria-label": "Print progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t, children: /* @__PURE__ */ a("i", { style: { width: `${t}%`, background: Et[E(e.status).kind] } }) });
}, Pe = ({ printer: e }) => e.spools.length === 0 ? null : /* @__PURE__ */ a("div", { className: "printer-spools", children: e.spools.map((t) => /* @__PURE__ */ a(
  "div",
  {
    className: `printer-spool${t.active ? " active" : ""}${t.empty ? " empty" : ""}`,
    style: t.empty || !t.color ? void 0 : (
      /** @type {Object} */
      { "--spool": t.color }
    ),
    role: "img",
    "aria-label": he(t),
    title: he(t)
  },
  t.entity_id
)) }), Z = ({ name: e, value: t, target: n = null }) => /* @__PURE__ */ c("div", { className: "printer-tile", children: [
  /* @__PURE__ */ a("b", { children: j(t) }),
  /* @__PURE__ */ a("span", { children: n ? `${e} / ${j(n)}` : e })
] }), Ot = ({ printer: e }) => {
  const { kind: t } = E(e.status), { big: n, time: s, detail: i } = Le(e), l = t !== "idle" && t !== "offline", o = l && e.layer && e.totalLayers ? `Layer ${e.layer} of ${e.totalLayers}` : "", r = e.humidity !== null ? `AMS ${e.humidity}%` : "", d = l ? e.job : e.job && `Last print: ${e.job}`;
  return /* @__PURE__ */ c("div", { className: "printer-body", children: [
    /* @__PURE__ */ a("div", { className: "printer-job", children: d }),
    /* @__PURE__ */ c("div", { className: "printer-main", children: [
      /* @__PURE__ */ a("div", { className: "printer-big", children: n }),
      /* @__PURE__ */ c("div", { className: "printer-time", children: [
        s,
        /* @__PURE__ */ a("small", { children: i })
      ] })
    ] }),
    /* @__PURE__ */ a(De, { printer: e }),
    /* @__PURE__ */ c("div", { className: "printer-temps", children: [
      /* @__PURE__ */ a(Z, { name: "Nozzle", value: e.nozzle.value, target: e.nozzle.target }),
      /* @__PURE__ */ a(Z, { name: "Bed", value: e.bed.value, target: e.bed.target }),
      /* @__PURE__ */ a(Z, { name: "Chamber", value: e.chamber })
    ] }),
    /* @__PURE__ */ c("div", { className: "printer-foot", children: [
      /* @__PURE__ */ a(Pe, { printer: e }),
      /* @__PURE__ */ a("span", { children: o || r })
    ] })
  ] });
}, Rt = ({ printer: e }) => {
  const { big: t, time: n, detail: s } = Le(e);
  return /* @__PURE__ */ c("div", { className: "printer-body", children: [
    /* @__PURE__ */ c("div", { className: "printer-half-main", children: [
      /* @__PURE__ */ a("b", { children: t }),
      /* @__PURE__ */ a("span", { children: U(n, s) })
    ] }),
    /* @__PURE__ */ a(De, { printer: e }),
    /* @__PURE__ */ c("div", { className: "printer-half-foot", children: [
      /* @__PURE__ */ a("span", { children: U(
        `Nozzle ${j(e.nozzle.value)}`,
        `Bed ${j(e.bed.value)}`,
        `Chamber ${j(e.chamber)}`
      ) }),
      /* @__PURE__ */ a(Pe, { printer: e })
    ] })
  ] });
}, Bt = ({ config: e }) => {
  const t = e.tileSize === "half", { printer: n, loading: s, error: i, run: l } = At(e.id, !!e.printer);
  We(tt(n));
  let o;
  e.printer ? n ? o = t ? /* @__PURE__ */ a(Rt, { printer: n }) : /* @__PURE__ */ a(Ot, { printer: n }) : o = /* @__PURE__ */ a(G, { message: s ? "Loading…" : `Couldn't load the printer${i ? `: ${i}` : ""}` }) : o = /* @__PURE__ */ a(G, { message: "Choose a printer in the card settings." });
  const r = n ? E(n.status) : null, d = r && r.kind !== "idle" && r.kind !== "offline", h = r && /* @__PURE__ */ a($, { children: /* @__PURE__ */ a("span", { className: "printer-status", children: U(r.label, t && d && n.job) }) });
  return /* @__PURE__ */ a(
    ee,
    {
      className: `printer-card${t ? " half" : ""}`,
      title: e.title || n?.name || "3D Printer",
      subtitle: h || void 0,
      icon: e.icon || "mdi:printer-3d-nozzle",
      iconBackground: e.iconBackground || Dt,
      iconColor: e.iconColor || "#fff",
      actions: n && /* @__PURE__ */ a(xt, { printer: n, run: l }),
      children: o
    }
  );
}, Ft = (e) => (Array.isArray(e) ? e : []).map((t) => typeof t == "string" ? { entity_id: t } : t), jt = ({ config: e, onChange: t }) => {
  const n = (s) => (i) => t(ne(e, [s], i));
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ c(I, { title: "Printer", children: [
      /* @__PURE__ */ a(
        L,
        {
          label: "Printer",
          value: e.printer,
          onChange: n("printer"),
          placeholder: "p2s",
          hint: "The start of its entity ids: p2s for sensor.p2s_print_status."
        }
      ),
      /* @__PURE__ */ a(L, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" }),
      /* @__PURE__ */ a(
        L,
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
      te,
      {
        label: "Spools",
        items: Ft(e.trays),
        onChange: n("trays"),
        columns: [{ key: "entity_id", label: "Tray", placeholder: "sensor.ams_2_tray_1", entity: ["sensor"] }],
        addLabel: "Add spool",
        hint: "Optional, for example with several AMS units. Without any, the AMS's four trays and a loaded external spool show."
      }
    )
  ] });
}, Gt = ({ updated: e, now: t }) => /* @__PURE__ */ c("span", { className: "stale-note", title: `Last updated ${He(e)}`, children: [
  /* @__PURE__ */ a(ae, { icon: "lu-Clock3", size: 13 }),
  "Updated ",
  Ve(e, t)
] }), It = ["dots", "solid"], Ut = {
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
function Wt(e, t) {
  return typeof e == "string" && /^(cyan|gray)$/i.test(e) ? `var(--system-${e.toLowerCase()})` : Ke(e, t);
}
function Vt(e) {
  return e.tileSize === "half" ? "half" : String(Math.min(3, Math.max(1, Number(e.colSpan) || 1)));
}
function Ht(e) {
  const t = e?.categories?.length ? e : Ut, n = t.categories.map((l, o) => ({
    name: String(l.name || `Category ${o + 1}`),
    ...l.description ? { description: String(l.description) } : {},
    size: Math.max(0, Number(l.size) || 0),
    color: Wt(l.color, o)
  })).filter((l) => l.size > 0), s = n.reduce((l, o) => l + o.size, 0), i = Math.max(Number(t.total) || 0, s, 1);
  return {
    total: i,
    used: s,
    free: i - s,
    percent: Math.round(s / i * 100),
    categories: n.map((l) => ({ ...l, share: l.size / i })),
    updated: Qt(t.updated)
  };
}
function O(e) {
  return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 1 : 2).replace(/\.?0+$/, "")} TB` : e >= 100 ? `${Math.round(e)} GB` : `${(Math.round(e * 10) / 10).toString()} GB`;
}
function Kt(e, t, n) {
  if (n <= 0 || t <= 0) return e.map(() => 0);
  const s = e.map((r) => r / t * n), i = s.map((r) => Math.floor(r));
  let l = Math.min(n, Math.round(s.reduce((r, d) => r + d, 0))) - i.reduce((r, d) => r + d, 0);
  const o = s.map((r, d) => d).sort((r, d) => s[d] - i[d] - (s[r] - i[r]));
  for (const r of o) {
    if (l <= 0) break;
    i[r] += 1, l -= 1;
  }
  return e.forEach((r, d) => {
    if (r > 0 && i[d] === 0) {
      const h = i.indexOf(Math.max(...i));
      i[h] > 1 && (i[h] -= 1, i[d] = 1);
    }
  }), i;
}
function qt(e, t) {
  const n = [...e].sort((l, o) => o.size - l.size);
  if (n.length <= t) return n;
  const s = n.slice(t - 1), i = s.reduce((l, o) => l + o.size, 0);
  return [
    ...n.slice(0, t - 1),
    { name: "Other", size: i, color: "var(--system-gray)", share: s.reduce((l, o) => l + o.share, 0), members: s.map((l) => l.name) }
  ];
}
function Yt(e) {
  return e.reduce((t, n) => !t || n.size > t.size ? n : t, void 0);
}
function Zt(e, t, n) {
  let s = Math.imul(e + 2654435769 | 0, 2246822507);
  return s ^= Math.imul(t + 1663821227 | 0, 3266489909), s = Math.imul(s ^ s >>> 15, 739982445), s ^= Math.imul(n + 2135587861 | 0, 668265263), s = Math.imul(s ^ s >>> 13, 374761393), s ^= s >>> 16, (s >>> 0) / 4294967296;
}
function Qt(e) {
  if (e == null || e === "") return;
  const t = typeof e == "number" ? e : /^\d+(\.\d+)?$/.test(String(e)) ? Number(e) : NaN, n = Number.isFinite(t) ? new Date(t < 1e12 ? t * 1e3 : t) : new Date(String(e));
  return Number.isNaN(n.getTime()) ? void 0 : n.toISOString();
}
function Xt(e, t, n = /* @__PURE__ */ new Date()) {
  return !e || !(t > 0) ? !1 : n.getTime() - new Date(e).getTime() > t * 6e4;
}
const Jt = 180, be = 28, en = (e, t) => e > 0 ? Math.max(1, Math.min(t, Math.floor((e + be) / (Jt + be)))) : t, Ee = (e) => e < 5e-3 ? "<1%" : `${Math.round(e * 100)}%`, T = 5;
function Q(e, t, n, s, i) {
  return e.map(([l, o]) => {
    const r = t + (l + 0.5) * T, d = n + (o + 0.5) * T;
    return i ? `M${r - s} ${d - s}h${2 * s}v${2 * s}h${-2 * s}z` : `M${r - s} ${d}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`;
  }).join("");
}
function tn(e, t, n, s, i = () => !0) {
  const l = [], o = [], r = [];
  for (let d = 0; d < e; d += 1)
    for (let h = 0; h < t; h += 1) {
      if (!i(d, h)) continue;
      const u = Zt(n, d, h);
      u < s * 0.25 ? r.push([d, h]) : u < s ? o.push([d, h]) : l.push([d, h]);
    }
  return { base: l, lit: o, twinkle: r };
}
function ge({ x: e, y: t, cols: n, rows: s, color: i, seed: l, density: o = 0.3, square: r, free: d, inside: h, title: u, state: b, onPointerEnter: f }) {
  const p = n * T, y = s * T, v = tn(n, s, l, d ? 0 : b === "active" ? 0.72 : o, h), _ = r ? 0 : Math.min(4, p / 2);
  return /* @__PURE__ */ c("g", { className: `dot-area${d ? " is-free" : ""}${b ? ` is-${b}` : ""}`, style: { color: i }, onPointerEnter: f, children: [
    u && /* @__PURE__ */ a("title", { children: u }),
    !h && /* @__PURE__ */ a("rect", { className: "dot-area-fill", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: _ }),
    /* @__PURE__ */ a("path", { className: "dot-area-base", d: Q(v.base, e, t, r ? 0.9 : 0.95, r) }),
    /* @__PURE__ */ a("path", { className: "dot-area-lit", d: Q(v.lit, e, t, r ? 1.3 : 1.35, r) }),
    /* @__PURE__ */ a(
      "path",
      {
        className: "dot-area-twinkle",
        d: Q(v.twinkle, e, t, r ? 1.3 : 1.35, r),
        style: { animationDelay: `${-((l * 0.73 + e * 0.011) % 3)}s` }
      }
    ),
    !h && /* @__PURE__ */ a("rect", { className: "dot-area-edge", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: _ })
  ] });
}
const nn = ({ segments: e, total: t, rows: n, format: s = String, active: i = null, onHover: l, className: o = "" }) => {
  const [{ width: r }, d] = se(), { style: h } = qe(), u = h === "terminal", b = Math.floor(r / T), f = Kt(e.map((g) => g.size), t, b), p = b - f.reduce((g, w) => g + w, 0), y = Math.floor((r - b * T) / 2), v = n * T, _ = f.map((g, w) => f.slice(0, w).reduce((S, k) => S + k, 0));
  return /* @__PURE__ */ a("div", { className: `dot-matrix ${o}`, ref: d, style: { height: v }, children: b > 0 && /* @__PURE__ */ c(
    "svg",
    {
      width: r,
      height: v,
      role: "img",
      "aria-label": e.map((g) => `${g.name} ${s(g.size)}`).join(", "),
      onPointerLeave: l && (() => l(null)),
      children: [
        p > 0 && /* @__PURE__ */ a(
          ge,
          {
            x: y + (b - p) * T,
            y: 0,
            cols: p,
            rows: n,
            color: "var(--text-primary)",
            seed: 0,
            square: u,
            free: !0,
            title: l ? void 0 : `Free ${s(t - e.reduce((g, w) => g + w.size, 0))}`,
            state: i ? "dim" : void 0,
            onPointerEnter: l && (() => l(null))
          }
        ),
        e.map((g, w) => {
          const S = y + _[w] * T, k = g.group || g.name;
          return f[w] > 0 && /* @__PURE__ */ a(
            ge,
            {
              x: S,
              y: 0,
              cols: f[w],
              rows: n,
              color: g.color,
              seed: w + 1,
              square: u,
              title: l ? void 0 : `${g.name} ${s(g.size)}`,
              state: i == null ? void 0 : i === k ? "active" : "dim",
              onPointerEnter: l && (() => l(k))
            },
            g.name
          );
        })
      ]
    }
  ) });
}, an = 64, sn = ({ segments: e, total: t, height: n, format: s, active: i = null, onHover: l }) => {
  const [{ width: o }, r] = se(), d = Math.max(0, t - e.reduce((u, b) => u + b.size, 0)), h = n >= 36;
  return /* @__PURE__ */ c(
    "div",
    {
      className: "solid-bar",
      ref: r,
      style: { height: n },
      role: "img",
      "aria-label": e.map((u) => `${u.name} ${s(u.size)}`).join(", "),
      onPointerLeave: l && (() => l(null)),
      children: [
        e.map((u) => {
          const b = u.group || u.name, f = i == null ? "" : i === b ? " is-active" : " is-dim";
          return /* @__PURE__ */ a(
            "span",
            {
              className: `solid-bar-segment${f}`,
              style: { "--cat": u.color, flexGrow: u.size },
              title: l ? void 0 : `${u.name} ${s(u.size)}`,
              onPointerEnter: l && (() => l(b)),
              children: h && o * u.size / t >= an && /* @__PURE__ */ c($, { children: [
                /* @__PURE__ */ a("b", { children: u.name }),
                /* @__PURE__ */ a("small", { children: s(u.size) })
              ] })
            },
            u.name
          );
        }),
        d > 0 && /* @__PURE__ */ a(
          "span",
          {
            className: `solid-bar-free${i ? " is-dim" : ""}`,
            style: { flexGrow: d },
            title: l ? void 0 : `Free ${s(d)}`,
            onPointerEnter: l && (() => l(null))
          }
        )
      ]
    }
  );
}, ln = ({ variant: e, segments: t, total: n, rows: s, height: i, format: l, active: o, onHover: r }) => e === "solid" ? /* @__PURE__ */ a(sn, { segments: t, total: n, height: i, format: l, active: o, onHover: r }) : /* @__PURE__ */ a(nn, { segments: t, total: n, rows: s, format: l, active: o, onHover: r }), rn = 60 * 1e3, xe = ["prometheus", "homeassistant"];
function on(e, t) {
  const n = xe.includes(t) && e !== void 0, { data: s, loading: i, error: l } = V(
    () => F("storage", { card_id: e }),
    { interval: rn, backgroundInterval: Ye, enabled: n, key: `${e}|${t}` }
  );
  return { volume: s, loading: n && i && !s, error: n ? l : null };
}
const cn = "linear-gradient(180deg, #8e9bff, #5a5ce6)", dn = { half: 6, 1: 10, 2: 14, 3: 16 }, un = { half: 14, 1: 24, 2: 44, 3: 44 }, hn = 1560, fe = { 1: [4, 1], 2: [4, 2], 3: [3, 3] }, mn = ({ item: e }) => /* @__PURE__ */ c("span", { className: "storage-hover-sub", style: { "--cat": e.color }, children: [
  /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
  /* @__PURE__ */ a("b", { children: e.name }),
  /* @__PURE__ */ a("span", { children: O(e.size) }),
  /* @__PURE__ */ a("span", { className: "storage-hover-note", children: e.description || `${Ee(e.share)} of the disk` })
] }), pn = ({ config: e }) => {
  const [t, n] = A(
    /** @type {string|null} */
    null
  ), [{ width: s }, i] = se(), l = xe.includes(e.source), { volume: o, loading: r, error: d } = on(e.id, e.source), h = Ht(l ? o : void 0), u = Vt(e), b = It.includes(e.bar) ? e.bar : "dots", f = u === "half", [p, y] = fe[u] || fe[1], v = en(s, y), _ = p * v, g = Ze(), w = Xt(h.updated, e.staleAfter ?? hn, g), S = `${O(h.used)} of ${O(h.total)} used`, k = f ? h.categories : qt(h.categories, _), H = Object.fromEntries(k.flatMap((N) => (N.members || [N.name]).map((Ie) => [Ie, N.name]))), K = h.categories.map((N) => ({ ...N, group: H[N.name] })), m = k.find((N) => N.name === t), M = l && !o, q = M ? r ? "Loading…" : "No data" : m ? /* @__PURE__ */ a(mn, { item: m }) : w ? /* @__PURE__ */ a(Gt, { updated: h.updated, now: g }) : S;
  return /* @__PURE__ */ a(
    ee,
    {
      className: `storage-card storage-twotone storage-${b} size-${u}${t ? " has-active" : ""}`,
      title: e.title || "Storage",
      subtitle: q,
      icon: e.icon || "lu-HardDrive",
      iconBackground: e.iconBackground || cn,
      iconColor: e.iconColor || "#fff",
      actions: M ? null : /* @__PURE__ */ c("span", { className: "storage-percent", children: [
        h.percent,
        /* @__PURE__ */ a("small", { children: "%" })
      ] }),
      children: M ? /* @__PURE__ */ a(G, { message: r ? "Loading…" : `Couldn't load the storage${d ? `: ${d}` : ""}` }) : /* @__PURE__ */ c($, { children: [
        /* @__PURE__ */ a(
          ln,
          {
            variant: b,
            segments: K,
            total: h.total,
            rows: dn[u],
            height: un[u],
            format: O,
            active: t,
            onHover: n
          }
        ),
        f ? /* @__PURE__ */ c("p", { className: "storage-caption", children: [
          /* @__PURE__ */ c("span", { children: [
            O(h.free),
            " free"
          ] }),
          /* @__PURE__ */ c("span", { children: [
            Yt(h.categories)?.name,
            " is largest"
          ] })
        ] }) : /* @__PURE__ */ a("ul", { ref: i, className: "storage-list", style: { "--list-cols": v }, onPointerLeave: () => n(null), children: k.map((N) => /* @__PURE__ */ c(
          "li",
          {
            style: { "--cat": N.color },
            className: t === N.name ? "is-active" : void 0,
            tabIndex: 0,
            onPointerEnter: () => n(N.name),
            onFocus: () => n(N.name),
            onBlur: () => n(null),
            children: [
              /* @__PURE__ */ a("span", { className: "storage-list-dot" }),
              /* @__PURE__ */ a("span", { className: "storage-list-name", children: N.name }),
              /* @__PURE__ */ a("span", { className: "storage-list-share", children: Ee(N.share) }),
              /* @__PURE__ */ a("span", { className: "storage-list-size", children: O(N.size) })
            ]
          },
          N.name
        )) })
      ] })
    }
  );
}, bn = [{ value: "dots", label: "Dots" }, { value: "solid", label: "Solid" }], gn = [
  { value: "prometheus", label: "Prometheus" },
  { value: "homeassistant", label: "Home Assistant" }
], Oe = (e) => Array.isArray(e) ? e.join(", ") : e, fn = (e) => (Array.isArray(e) ? e : []).map((t) => ({ ...t, entities: Oe(t?.entities ?? t?.entity) })), yn = ({ config: e, onChange: t }) => {
  const n = (i) => (l) => t(ne(e, [i], l)), s = typeof e.total == "number" ? String(e.total) : e.total;
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ c(I, { title: "Card", children: [
      /* @__PURE__ */ a(L, { label: "Title", value: e.title, onChange: n("title"), placeholder: "Storage" }),
      /* @__PURE__ */ a(
        oe,
        {
          label: "Bar",
          value: e.bar === "solid" ? "solid" : "dots",
          options: bn,
          onChange: n("bar"),
          hint: "A matrix of dots, or flat blocks like the Graph card's bars."
        }
      )
    ] }),
    /* @__PURE__ */ c(I, { title: "Data", description: "Where the sizes come from. Until one is picked, the card shows sample data.", children: [
      /* @__PURE__ */ a(oe, { label: "Source", value: e.source, options: gn, onChange: n("source") }),
      e.source === "prometheus" && /* @__PURE__ */ c($, { children: [
        /* @__PURE__ */ a(
          L,
          {
            label: "ZFS pool",
            value: e.pool,
            onChange: n("pool"),
            placeholder: "tank",
            hint: "Reads the pool from the storage scanner's metrics."
          }
        ),
        /* @__PURE__ */ a(
          L,
          {
            label: "Filesystem target",
            value: e.target,
            onChange: n("target"),
            placeholder: "docker-node-01",
            hint: "Or a guest's filesystem, when no pool is set."
          }
        ),
        /* @__PURE__ */ a(L, { label: "Mount", value: e.mount, onChange: n("mount"), placeholder: "/" })
      ] }),
      e.source === "homeassistant" && /* @__PURE__ */ c($, { children: [
        /* @__PURE__ */ a(
          L,
          {
            label: "Total",
            value: s,
            placeholder: "sensor.nas_size or 4000",
            onChange: (i) => n("total")(i !== void 0 && i.trim() !== "" && !Number.isNaN(Number(i)) ? Number(i) : i),
            hint: "An entity with the volume's size, or its size in GB."
          }
        ),
        /* @__PURE__ */ a(
          L,
          {
            label: "Used",
            value: Oe(e.used),
            onChange: n("used"),
            placeholder: "sensor.nas_used",
            hint: "Optional. What the categories leave out of it shows as Other."
          }
        )
      ] })
    ] }),
    e.source === "homeassistant" && /* @__PURE__ */ a(
      te,
      {
        label: "Categories",
        items: fn(e.categories),
        onChange: n("categories"),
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
}, vn = {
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
}, wn = {
  docked: ["Ready", "ok"],
  idle: ["Ready", "ok"],
  cleaning: ["Cleaning", "busy"],
  returning: ["Cleaning", "busy"],
  paused: ["Paused", "warn"],
  error: ["Error", "bad"],
  unavailable: ["Unavailable", "bad"],
  unknown: ["Unknown", "warn"]
}, ye = ["var(--system-orange)", "var(--system-purple)", "var(--system-teal)", "var(--system-pink)", "var(--system-green)", "var(--system-blue)"];
function le(e) {
  const t = String(e?.status || "").toLowerCase(), [n, s] = vn[t] || wn[e?.state] || [e?.status || e?.state || "Unknown", "warn"];
  return t === "df1" ? { text: `${n} · 2 cycles left`, level: s } : t === "df2" ? { text: `${n} · 1 cycle left`, level: s } : { text: n, level: s };
}
const ie = (e) => le(e).level === "busy", re = (e) => e == null ? "" : e >= 90 ? "bad" : e >= 70 ? "warn" : "", Re = (e) => e == null ? "" : e <= 20 ? "bad" : e <= 40 ? "warn" : "", Nn = (e) => (e || []).map((t, n) => ({ ...t, color: t.color || ye[n % ye.length] }));
function D(e, t = "") {
  if (e == null || !Number.isFinite(e)) return "–";
  const n = e.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return t ? `${n} ${t}` : n;
}
function z(e) {
  const t = new Date(typeof e == "string" ? Date.parse(e) : e ?? NaN);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" });
}
function _n(e) {
  const t = (e || []).filter((n) => n.weight !== null && n.weight !== void 0);
  return t.length === 0 ? null : t.reduce((n, s) => (Date.parse(s.weighed_at) || 0) > (Date.parse(n.weighed_at) || 0) ? s : n);
}
function Be(e) {
  const t = (e || []).filter((n) => n.visits !== null && n.visits !== void 0);
  return t.length ? t.reduce((n, s) => n + s.visits, 0) : null;
}
function $n(e) {
  let t = null;
  return (e?.cats || []).forEach((n) => (n.visits || []).forEach((s) => {
    (!t || s > t.time) && (t = { time: s, index: n.index });
  })), t;
}
function W(e) {
  const t = new Date(e);
  return (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()) / 86400;
}
function Fe(e) {
  return !Array.isArray(e) || e.length < 2 ? null : e[e.length - 1].v - e[0].v;
}
function je(e, t = "") {
  return e === null || !Number.isFinite(e) ? "" : `${e < 0 ? "−" : "+"}${D(Math.abs(e), t)}`;
}
const kn = ({ cats: e, history: t, now: n }) => /* @__PURE__ */ c("div", { className: "lb-chart lb-today", children: [
  /* @__PURE__ */ a("div", { className: "lb-today-lanes", children: e.map((s) => {
    const i = t?.cats?.find((l) => l.index === s.index)?.visits || [];
    return /* @__PURE__ */ c("div", { className: "lb-lane", style: (
      /** @type {import('react').CSSProperties} */
      { "--cat": s.color }
    ), children: [
      /* @__PURE__ */ a("span", { className: "lb-lane-name", children: s.name }),
      /* @__PURE__ */ c("div", { className: "lb-lane-track", role: "img", "aria-label": `${s.name}: ${i.length ? i.map(z).join(", ") : "no visits yet"}`, children: [
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "25%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "50%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "75%" } }),
        i.map((l, o) => /* @__PURE__ */ a("span", { className: "lb-lane-visit", style: { left: `${W(l) * 100}%` }, children: /* @__PURE__ */ a("span", { className: "lb-lane-time", children: z(l) }) }, `${l}-${o}`)),
        /* @__PURE__ */ a("span", { className: "lb-now", style: { left: `${W(n) * 100}%` } })
      ] })
    ] }, s.index);
  }) }),
  /* @__PURE__ */ c("div", { className: "lb-axis lb-chart-axis", "aria-hidden": "true", children: [
    /* @__PURE__ */ a("span", { children: "00" }),
    /* @__PURE__ */ a("span", { children: "06" }),
    /* @__PURE__ */ a("span", { children: "12" }),
    /* @__PURE__ */ a("span", { children: "18" }),
    /* @__PURE__ */ a("span", { children: "24" })
  ] })
] }), Cn = ({ cats: e, history: t }) => {
  const n = t?.start ?? null, s = e.map((r) => t?.cats?.find((d) => d.index === r.index)?.days || Array(7).fill(0)), i = Array.from({ length: 7 }, (r, d) => s.reduce((h, u) => h + (u[d] || 0), 0)), l = Math.max(4, ...i), o = (r) => {
    if (r === 6) return "Today";
    if (n === null) return "";
    const d = new Date(n);
    return d.setDate(d.getDate() + r), d.toLocaleDateString(void 0, { weekday: "short" });
  };
  return /* @__PURE__ */ a("div", { className: "lb-chart lb-week", role: "img", "aria-label": `Visits per day: ${i.map((r, d) => `${o(d)} ${r}`).join(", ")}`, children: i.map((r, d) => /* @__PURE__ */ c("div", { className: "lb-day", children: [
    /* @__PURE__ */ c("div", { className: "lb-day-bar", children: [
      /* @__PURE__ */ a("b", { className: "lb-day-total", children: r }),
      e.map((h, u) => {
        const b = s[u][d] || 0;
        return b > 0 && /* @__PURE__ */ a("span", { className: "lb-day-part", style: { height: `${b / l * 100}%`, background: h.color } }, h.index);
      })
    ] }),
    /* @__PURE__ */ a("span", { className: "lb-day-name", children: o(d) })
  ] }, d)) });
}, Sn = ({ cats: e, history: t }) => /* @__PURE__ */ a("div", { className: "lb-chart lb-weight", children: e.map((n) => {
  const s = t?.cats?.find((p) => p.index === n.index)?.points || [], i = Fe(s), l = s.map((p) => p.v), o = l.length ? Math.min(...l) : 0, r = l.length ? Math.max(...l) : 1, d = Math.max((r - o) * 0.15, 0.05), h = s[0]?.t ?? 0, u = s[s.length - 1]?.t ?? 1, b = (p) => u > h ? (p - h) / (u - h) * 100 : 50, f = (p) => 100 - (p - (o - d)) / (r - o + d * 2) * 100;
  return /* @__PURE__ */ c("div", { className: "lb-weight-cat", style: (
    /** @type {import('react').CSSProperties} */
    { "--cat": n.color }
  ), children: [
    /* @__PURE__ */ c("div", { className: "lb-weight-head", children: [
      /* @__PURE__ */ a("b", { children: n.name }),
      /* @__PURE__ */ c("span", { children: [
        D(n.weight ?? l[l.length - 1] ?? null, n.weight_unit),
        i !== null && ` · ${je(i, n.weight_unit)} in 30 days`
      ] })
    ] }),
    s.length > 1 ? /* @__PURE__ */ c("div", { className: "lb-weight-plot", children: [
      /* @__PURE__ */ c("span", { className: "lb-weight-scale", "aria-hidden": "true", children: [
        /* @__PURE__ */ a("span", { style: { top: `${f(r)}%` }, children: D(r) }),
        r !== o && /* @__PURE__ */ a("span", { style: { top: `${f(o)}%` }, children: D(o) })
      ] }),
      /* @__PURE__ */ a("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", role: "img", "aria-label": `${n.name}'s weight over 30 days, from ${D(s[0].v, n.weight_unit)} to ${D(s[s.length - 1].v, n.weight_unit)}`, children: /* @__PURE__ */ a("polyline", { points: s.map((p) => `${b(p.t).toFixed(2)},${f(p.v).toFixed(2)}`).join(" "), vectorEffect: "non-scaling-stroke" }) })
    ] }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: t ? "No weights in the last 30 days" : "Loading…" })
  ] }, n.index);
}) }), Mn = 5e3, Ln = { today: 6e4, week: 5 * 6e4, weight: 10 * 6e4 }, zn = 800, Tn = 4e3;
function An(e, t) {
  const { data: n, loading: s, error: i, updatedAt: l, refresh: o } = V(
    () => F("litterbox", { endpoint: "litterbox", card_id: e }),
    { interval: Mn, backgroundInterval: Ce, enabled: t && e !== void 0, key: String(e) }
  ), [r, d] = A(
    /** @type {Object|null} */
    null
  ), h = R(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  B(() => () => clearTimeout(h.current), []);
  let u = n || null;
  if (u && r && r.until > l) {
    const { until: p, ...y } = r;
    u = {
      ...u,
      ...y,
      clean_delay: y.clean_delay !== void 0 && u.clean_delay ? { ...u.clean_delay, value: y.clean_delay } : u.clean_delay,
      globe_light: y.globe_light !== void 0 && u.globe_light ? { ...u.globe_light, value: y.globe_light } : u.globe_light
    };
  }
  const b = ke(async (p, y = {}, v = null) => {
    v && d((_) => ({ ..._?.until > Date.now() ? _ : {}, ...v, until: Date.now() + Tn }));
    try {
      await F("litterbox", { endpoint: "litterbox_action", card_id: e, action: p, ...y }), clearTimeout(h.current), h.current = setTimeout(o, zn);
    } catch (_) {
      console.error(`Litter box ${p}:`, _), d(null);
    }
  }, [e, o]);
  return { box: u, loading: s && !n, error: n ? null : i, run: {
    clean: () => b("clean", {}, { status: "ccp" }),
    reset: () => b("reset"),
    setCleanDelay: (p) => b("set_clean_delay", { value: p }, { clean_delay: p }),
    setGlobeLight: (p) => b("set_globe_light", { value: p }, { globe_light: p }),
    setPanelLock: (p) => b("set_panel_lock", { value: p }, { panel_lock: p })
  } };
}
function J(e, t, n) {
  const { data: s, loading: i, error: l } = V(
    () => F("litterbox", { endpoint: "litterbox_history", card_id: e, range: t }),
    { interval: Ln[t] || 6e4, enabled: n && e !== void 0, key: `${e}|${t}` }
  );
  return { history: s || null, loading: i && !s, error: s ? null : l };
}
const Dn = 4e3, Pn = [["today", "Today"], ["week", "7 days"], ["weight", "Weight"]], En = {
  today: "From each cat's visits-today sensor.",
  week: "Visits per day, stacked by cat.",
  weight: "Weight per cat as the robot measured it."
}, x = (e) => e.stopPropagation(), P = ({ icon: e, name: t, children: n }) => /* @__PURE__ */ c("div", { className: "lb-set-row", children: [
  e,
  /* @__PURE__ */ a("span", { className: "lb-set-name", children: t }),
  n
] }), ve = ({ label: e, select: t, onChange: n, format: s = (i) => i }) => /* @__PURE__ */ a("div", { className: "lb-seg", role: "group", "aria-label": e, children: t.options.map((i) => /* @__PURE__ */ a("button", { type: "button", className: "button-reset", "aria-pressed": t.value === i, onClick: () => n(i), children: s(i) }, i)) }), we = (e) => e && e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "), xn = (e) => /^\d+$/.test(e) ? `${e} min` : e, On = ({ box: e, cats: t, cardId: n, run: s, onClose: i }) => {
  const l = R(
    /** @type {HTMLDialogElement|null} */
    null
  ), o = R(
    /** @type {HTMLButtonElement|null} */
    null
  ), r = R(!1), [d, h] = A(t.length ? "today" : null), [u, b] = A(!1), [f, p] = A(() => Date.now()), { history: y } = J(n, d || "today", !!d), v = y?.range === d ? y : null, _ = J(n, "weight", t.length > 0).history, g = le(e), w = ie(e);
  B(() => {
    const m = setInterval(() => p(Date.now()), 6e4);
    return () => clearInterval(m);
  }, []), B(() => {
    if (!u) return;
    const m = setTimeout(() => b(!1), Dn);
    return () => clearTimeout(m);
  }, [u]), Ue(() => {
    const m = l.current;
    if (!m) return;
    const M = (
      /** @type {HTMLElement|null} */
      document.activeElement
    );
    return m.open || (m.showModal ? m.showModal() : m.setAttribute("open", "")), o.current?.focus(), () => {
      m.open && m.close?.(), M?.focus?.();
    };
  }, []);
  const S = () => {
    if (!u) {
      b(!0);
      return;
    }
    b(!1), s.reset();
  }, k = [g.text, e.last_seen ? `last seen ${z(e.last_seen)}` : null].filter(Boolean).join(" · "), H = e.clean_delay || e.globe_light || e.panel_lock !== null || e.sleep, K = e.hopper || e.firmware || e.last_seen;
  return Qe(
    /* @__PURE__ */ a(
      "dialog",
      {
        ref: l,
        className: "lb-overlay",
        "aria-labelledby": "lb-dialog-title",
        onCancel: (m) => {
          m.preventDefault(), i();
        },
        onKeyDown: x,
        onPointerUp: x,
        onTouchStart: x,
        onTouchMove: x,
        onTouchEnd: x,
        onContextMenu: x,
        onPointerDown: (m) => {
          m.stopPropagation(), r.current = m.target === m.currentTarget;
        },
        onClick: (m) => {
          m.stopPropagation(), m.target === m.currentTarget && r.current && i(), r.current = !1;
        },
        children: /* @__PURE__ */ c("div", { className: `lb-panel${d ? "" : " single"}`, children: [
          /* @__PURE__ */ a("div", { className: "lb-grabber", "aria-hidden": "true" }),
          /* @__PURE__ */ c("header", { className: "lb-head", children: [
            /* @__PURE__ */ a("span", { className: "lb-head-icon", "aria-hidden": "true", children: /* @__PURE__ */ a(ae, { icon: "mdi:cat", size: 22 }) }),
            /* @__PURE__ */ c("div", { className: "lb-head-titles", children: [
              /* @__PURE__ */ a("h2", { id: "lb-dialog-title", className: "lb-head-title", children: e.name }),
              /* @__PURE__ */ a("div", { className: "lb-head-sub", children: k })
            ] }),
            /* @__PURE__ */ a("button", { type: "button", ref: o, className: "button-reset lb-round", "aria-label": "Close", onClick: i, children: /* @__PURE__ */ a(Mt, { size: 20, "aria-hidden": "true" }) })
          ] }),
          /* @__PURE__ */ c("div", { className: "lb-panes", children: [
            d && /* @__PURE__ */ c("div", { className: "lb-view-pane", children: [
              /* @__PURE__ */ a("div", { className: "lb-seg lb-tabs", role: "tablist", "aria-label": "History", children: Pn.map(([m, M]) => /* @__PURE__ */ a("button", { type: "button", role: "tab", className: "button-reset", "aria-selected": d === m, "aria-pressed": d === m, onClick: () => h(m), children: M }, m)) }),
              /* @__PURE__ */ c("div", { className: "lb-viewer", role: "tabpanel", children: [
                t.length > 1 && /* @__PURE__ */ a("div", { className: "lb-legend", children: t.map((m) => /* @__PURE__ */ a("span", { style: (
                  /** @type {import('react').CSSProperties} */
                  { "--cat": m.color }
                ), children: m.name }, m.index)) }),
                v ? d === "today" ? /* @__PURE__ */ a(kn, { cats: t, history: v, now: f }) : d === "week" ? /* @__PURE__ */ a(Cn, { cats: t, history: v }) : /* @__PURE__ */ a(Sn, { cats: t, history: v }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: "Loading…" }),
                /* @__PURE__ */ a("div", { className: "lb-viewer-note", children: En[d] })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "lb-side", children: [
              /* @__PURE__ */ c("div", { className: "lb-side-scroll", children: [
                (e.waste !== null || e.litter !== null) && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Levels" }),
                  e.waste !== null && /* @__PURE__ */ c("div", { className: `lb-part ${re(e.waste)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Waste drawer" }),
                    /* @__PURE__ */ c("span", { className: "lb-part-value", children: [
                      Math.round(e.waste),
                      "%",
                      e.waste >= 70 ? " · empty soon" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.waste}%` } }) })
                  ] }),
                  e.litter !== null && /* @__PURE__ */ c("div", { className: `lb-part ${Re(e.litter)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Litter" }),
                    /* @__PURE__ */ c("span", { className: "lb-part-value", children: [
                      Math.round(e.litter),
                      "%",
                      e.litter <= 40 ? " · top up" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.litter}%` } }) })
                  ] })
                ] }),
                t.length > 0 && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Cats" }),
                  t.map((m) => {
                    const M = Fe(_?.cats?.find((q) => q.index === m.index)?.points);
                    return /* @__PURE__ */ c("div", { className: "lb-cat-line", style: (
                      /** @type {import('react').CSSProperties} */
                      { "--cat": m.color }
                    ), children: [
                      /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
                      /* @__PURE__ */ a("b", { children: m.name }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-weight", children: D(m.weight, m.weight_unit) }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-sub", children: m.visits !== null ? `${m.visits} ${m.visits === 1 ? "visit" : "visits"} today` : "" }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-change", children: M !== null ? `${je(M, m.weight_unit)} / 30 d` : "" })
                    ] }, m.index);
                  })
                ] }),
                H && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Settings" }),
                  e.clean_delay && e.clean_delay.options.length > 0 && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a(pe, { size: 18, "aria-hidden": "true" }), name: "Clean after", children: /* @__PURE__ */ a(ve, { label: "Clean after", select: e.clean_delay, onChange: s.setCleanDelay, format: xn }) }),
                  e.globe_light && e.globe_light.options.length > 0 && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a(Te, { size: 18, "aria-hidden": "true" }), name: "Globe light", children: /* @__PURE__ */ a(ve, { label: "Globe light", select: e.globe_light, onChange: s.setGlobeLight, format: we }) }),
                  e.panel_lock !== null && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a(ht, { size: 18, "aria-hidden": "true" }), name: "Panel lock", children: /* @__PURE__ */ a(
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
                  e.sleep && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a(pt, { size: 18, "aria-hidden": "true" }), name: "Sleep mode", children: /* @__PURE__ */ c("span", { className: "lb-set-value", children: [
                    z(e.sleep.start),
                    " – ",
                    z(e.sleep.end)
                  ] }) })
                ] }),
                K && /* @__PURE__ */ c($, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Device" }),
                  e.hopper && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a($t, { size: 18, "aria-hidden": "true" }), name: "Hopper", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: we(e.hopper) }) }),
                  e.firmware && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a(ct, { size: 18, "aria-hidden": "true" }), name: "Firmware", children: /* @__PURE__ */ a("span", { className: `lb-set-value${e.firmware.update ? " lb-update" : ""}`, children: e.firmware.update ? `Update to ${e.firmware.latest || "new version"}` : e.firmware.installed ? `${e.firmware.installed} · up to date` : "Up to date" }) }),
                  e.last_seen && /* @__PURE__ */ a(P, { icon: /* @__PURE__ */ a(pe, { size: 18, "aria-hidden": "true" }), name: "Last seen", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: z(e.last_seen) }) })
                ] })
              ] }),
              /* @__PURE__ */ a("div", { className: "lb-primary", children: /* @__PURE__ */ c("div", { className: `lb-actions${e.resettable ? "" : " single"}`, children: [
                /* @__PURE__ */ c("button", { type: "button", className: "button-reset lb-action accent", disabled: w || e.state === "unavailable", onClick: s.clean, children: [
                  /* @__PURE__ */ a(Ae, { size: 18, "aria-hidden": "true" }),
                  w ? `${g.text}…` : "Clean now"
                ] }),
                e.resettable && /* @__PURE__ */ c("button", { type: "button", className: `button-reset lb-action${u ? " confirm" : ""}`, onClick: S, children: [
                  /* @__PURE__ */ a(wt, { size: 18, "aria-hidden": "true" }),
                  u ? "Tap to reset" : "Reset"
                ] })
              ] }) })
            ] })
          ] })
        ] })
      }
    ),
    document.body
  );
}, Rn = ({ box: e, cats: t, today: n }) => {
  const s = Be(t), i = _n(t), l = $n(n);
  return /* @__PURE__ */ c("div", { className: "lb-stats", children: [
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Visits today" }),
      /* @__PURE__ */ a("b", { children: s ?? "–" })
    ] }),
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: i && t.length > 1 ? `${i.name}'s weight` : "Cat weight" }),
      /* @__PURE__ */ c("b", { children: [
        i ? D(i.weight) : "–",
        i?.weight_unit && /* @__PURE__ */ a("small", { children: i.weight_unit })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Last visit" }),
      /* @__PURE__ */ a("b", { children: l ? z(l.time) : e.last_seen && !t.length ? z(e.last_seen) : "–" })
    ] })
  ] });
}, Ne = ({ name: e, value: t, level: n }) => /* @__PURE__ */ c("div", { className: `lb-level ${n}`, children: [
  /* @__PURE__ */ c("div", { className: "lb-level-head", children: [
    /* @__PURE__ */ a("span", { children: e }),
    /* @__PURE__ */ a("b", { children: t === null ? "–" : `${Math.round(t)}%` })
  ] }),
  /* @__PURE__ */ a("div", { className: "lb-bar", role: "meter", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t ?? void 0, children: /* @__PURE__ */ a("div", { style: { width: `${t ?? 0}%` } }) })
] }), Bn = ({ box: e }) => {
  const t = [
    e.waste !== null && /* @__PURE__ */ a(Ne, { name: "Waste drawer", value: e.waste, level: re(e.waste) }, "waste"),
    e.litter !== null && /* @__PURE__ */ a(Ne, { name: "Litter", value: e.litter, level: Re(e.litter) }, "litter")
  ].filter(Boolean);
  return t.length ? /* @__PURE__ */ a("div", { className: "lb-levels", children: t }) : null;
}, Fn = ({ cats: e, today: t, now: n }) => {
  const s = `${W(n) * 100}%`;
  return /* @__PURE__ */ c("div", { className: "lb-timelines", style: (
    /** @type {import('react').CSSProperties} */
    { "--rows": e.length }
  ), children: [
    /* @__PURE__ */ a("span", { className: "lb-timelines-title", children: "Today" }),
    e.map((i) => {
      const l = t?.cats?.find((o) => o.index === i.index)?.visits || [];
      return /* @__PURE__ */ c("div", { className: "lb-cat-row", style: (
        /** @type {import('react').CSSProperties} */
        { "--cat": i.color }
      ), children: [
        /* @__PURE__ */ a("b", { className: "lb-cat-name", children: i.name }),
        /* @__PURE__ */ c("div", { className: "lb-track", role: "img", "aria-label": `${i.name}: ${l.length ? l.map(z).join(", ") : "no visits yet"} today`, children: [
          l.map((o, r) => /* @__PURE__ */ a("span", { className: "lb-visit", style: { left: `${W(o) * 100}%` } }, `${o}-${r}`)),
          /* @__PURE__ */ a("span", { className: "lb-now", style: { left: s } })
        ] }),
        /* @__PURE__ */ a("span", { className: "lb-cat-count", children: i.visits !== null ? `${i.visits} ${i.visits === 1 ? "visit" : "visits"}` : "" })
      ] }, i.index);
    }),
    /* @__PURE__ */ c("div", { className: "lb-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ a("span", { children: "00" }),
      /* @__PURE__ */ a("span", { children: "06" }),
      /* @__PURE__ */ a("span", { children: "12" }),
      /* @__PURE__ */ a("span", { children: "18" }),
      /* @__PURE__ */ a("span", { children: "24" })
    ] })
  ] });
}, jn = ({ box: e, onClean: t }) => {
  const n = ie(e);
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      className: "button-reset two-tone-header-action lb-clean",
      "aria-label": "Clean now",
      title: "Clean now",
      disabled: n || e.state === "unavailable",
      onClick: t,
      children: /* @__PURE__ */ a(Ae, { size: 19, "aria-hidden": "true" })
    }
  );
}, _e = "mdi:cat", Gn = "linear-gradient(180deg, #d58cf7, #9b3fd6)", In = { "": "var(--system-purple)", warn: "var(--system-orange)", bad: "var(--system-red)" }, Un = ({ config: e }) => {
  const t = e.tileSize === "quarter" || e.tileSize === "half" ? e.tileSize : "full", { box: n, loading: s, error: i, run: l } = An(e.id, !!e.entity_id), o = Nn(n?.cats), { history: r } = J(e.id, "today", !!n && o.some((g) => g.visits !== null) && t !== "quarter"), [d, h] = A(!1), [u, b] = A(() => Date.now());
  B(() => {
    if (t !== "full") return;
    const g = setInterval(() => b(Date.now()), 6e4);
    return () => clearInterval(g);
  }, [t]);
  const f = n ? le(n) : null, p = d && n && /* @__PURE__ */ a(On, { box: n, cats: o, cardId: e.id, run: l, onClose: () => h(!1) });
  if (t === "quarter") {
    const g = e.title || n?.name || "Litter box", w = n ? re(n.waste) : "", S = n ? ie(n) : !1, k = n ? S || f.level === "bad" || n.waste === null ? f.text : `Drawer ${Math.round(n.waste)}%` : s ? "Loading…" : "Unavailable";
    return /* @__PURE__ */ c("div", { className: "ha-control-card litterbox-tile", children: [
      /* @__PURE__ */ c("div", { className: `ha-tile has-dialog ${S ? "on" : "off"}`, children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "button-reset ha-tile-open",
            "aria-haspopup": "dialog",
            "aria-label": `${g}, ${k}. Show details`,
            disabled: !n,
            onClick: () => h(!0)
          }
        ),
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "button-reset lb-ring",
            style: (
              /** @type {import('react').CSSProperties} */
              { "--p": n?.waste ?? 0, "--c": In[w] }
            ),
            "aria-label": `${g}: clean now`,
            disabled: !n || S,
            onClick: l.clean,
            children: /* @__PURE__ */ a(ae, { icon: e.icon || _e, size: 18 })
          }
        ),
        /* @__PURE__ */ c("div", { className: "ha-tile-content", children: [
          /* @__PURE__ */ a("div", { className: "ha-tile-name", title: g, children: g }),
          /* @__PURE__ */ a("div", { className: "ha-tile-state", children: k })
        ] })
      ] }),
      p
    ] });
  }
  let y;
  if (!e.entity_id) y = /* @__PURE__ */ a(G, { message: "Choose the litter box's vacuum entity in the card settings." });
  else if (!n) y = /* @__PURE__ */ a(G, { message: s ? "Loading…" : `Couldn't load the litter box${i ? `: ${i}` : ""}` });
  else {
    const g = t === "full" && o.some((w) => w.visits !== null);
    y = /* @__PURE__ */ c($, { children: [
      /* @__PURE__ */ a(Rn, { box: n, cats: o, today: r }),
      /* @__PURE__ */ a(Bn, { box: n }),
      g && /* @__PURE__ */ a(Fn, { cats: o.filter((w) => w.visits !== null), today: r, now: u })
    ] });
  }
  const v = n ? Be(o) : null, _ = n ? [f.text, n.last_seen ? `last seen ${z(n.last_seen)}` : v !== null ? `${v} visits today` : null].filter(Boolean).join(" · ") : void 0;
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ a(
      ee,
      {
        className: `litterbox-card size-${t} status-${f?.level || "none"}`,
        title: e.title || n?.name || "Litter box",
        subtitle: _,
        icon: e.icon || _e,
        iconBackground: e.iconBackground || Gn,
        iconColor: e.iconColor || "#fff",
        onHeaderClick: n ? () => h(!0) : void 0,
        headerLabel: n ? `${n.name} details` : void 0,
        actions: n && /* @__PURE__ */ a(jn, { box: n, onClean: l.clean }),
        children: /* @__PURE__ */ a("div", { className: "lb-body", children: y })
      }
    ),
    p
  ] });
}, Ge = [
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
], Wn = (e, t) => {
  const n = { ...e, entity_id: t }, s = /^vacuum\.(.+?)_litter_box$/.exec(t || "")?.[1];
  if (!s) return n;
  for (const { key: i, pattern: l } of Ge)
    n[i] || (n[i] = l.replace("<p>", s));
  return n;
}, Vn = ({ config: e, onChange: t }) => {
  const n = (s) => (i) => t(ne(e, [s], i));
  return /* @__PURE__ */ c($, { children: [
    /* @__PURE__ */ c(I, { title: "Litter box", children: [
      /* @__PURE__ */ a(
        ce,
        {
          label: "Vacuum entity",
          value: e.entity_id,
          onChange: (s) => t(Wn(e, s)),
          domains: ["vacuum"],
          placeholder: "vacuum.litter_robot_4_litter_box",
          clearable: !1,
          hint: "For a Litter-Robot, the other entities below are filled in for you."
        }
      ),
      /* @__PURE__ */ a(L, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" })
    ] }),
    /* @__PURE__ */ a(I, { title: "Entities", description: "Optional entities of the litter box. Those left empty are hidden.", children: Ge.map(({ key: s, label: i, domains: l, pattern: o }) => /* @__PURE__ */ a(ce, { label: i, domains: l, value: e[s], onChange: n(s), placeholder: o.replace("<p>", "litter_robot_4") }, s)) }),
    /* @__PURE__ */ a(
      te,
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
}, Zn = {
  id: "glassboard-cards",
  name: "Glassboard Cards",
  register(e) {
    e.registerCard("printer", {
      Component: Bt,
      headerIcon: !0,
      name: "3D Printer",
      description: "Progress, temperatures, spools and controls of a Bambu Lab printer",
      icon: "mdi:printer-3d-nozzle",
      sizes: ["half", "1"],
      defaults: { printer: "" },
      Editor: jt
    }), e.registerCard("storage", {
      Component: pn,
      headerIcon: !0,
      name: "Storage",
      description: "How full a volume is and what takes the space",
      icon: "lu-HardDrive",
      sizes: ["half", "1", "2", "3"],
      defaults: { colSpan: 2 },
      Editor: yn
    }), e.registerCard("litterbox", {
      Component: Un,
      headerIcon: !0,
      name: "Litter box",
      description: "Waste drawer, litter level, visits and weight of each cat",
      icon: "mdi:cat",
      sizes: ["quarter", "half", "1"],
      defaults: { entity_id: "" },
      Editor: Vn
    });
  }
};
export {
  Zn as default
};
