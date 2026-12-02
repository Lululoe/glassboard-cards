import { jsx as a, Fragment as k, jsxs as c } from "react/jsx-runtime";
import { forwardRef as Le, createElement as se, useState as A, useRef as U, useEffect as j, useCallback as ze, useLayoutEffect as Xe } from "react";
import { usePolling as V, callService as D, BACKGROUND_FAST as Te, useCardNotice as Ae, TwoToneBase as Y, EmptyState as E, Group as R, TextField as _, ListField as re, setIn as Z, Icon as I, formatRelativeTime as Je, formatFullTime as et, chartColor as tt, useElementSize as ie, useTheme as nt, BACKGROUND_SLOW as Pe, useNow as at, SegmentedField as ue, usageLevel as st, formatUsage as he, UsageBar as lt, ToggleField as rt, EntityPicker as me } from "@glassboard/sdk";
import { createPortal as it } from "react-dom";
const pe = {
  running: { kind: "running", label: "Printing" },
  prepare: { kind: "running", label: "Preparing" },
  slicing: { kind: "running", label: "Slicing" },
  init: { kind: "running", label: "Starting" },
  pause: { kind: "paused", label: "Paused" },
  failed: { kind: "failed", label: "Failed" },
  finish: { kind: "finished", label: "Finished" },
  idle: { kind: "idle", label: "Ready" }
}, ot = { kind: "offline", label: "Offline" }, ct = /* @__PURE__ */ new Set(["idle", "printing", "unknown", "offline", "paused_user"]), be = { paused_filament_runout: "Filament ran out" };
function O(e) {
  return Object.hasOwn(pe, e) ? pe[e] : ot;
}
function dt(e) {
  if (e == null) return "";
  const t = Math.max(1, Math.round(e)), n = Math.floor(t / 60);
  return n === 0 ? `${t}m` : t % 60 ? `${n}h ${t % 60}m` : `${n}h`;
}
function ee(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e || NaN);
  if (Number.isNaN(n.getTime())) return "";
  const s = n.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return n.toDateString() === t.toDateString() ? s : `${n.toLocaleDateString(void 0, { weekday: "short" })} ${s}`;
}
function xe(e) {
  if (!e || ct.has(e)) return "";
  if (Object.hasOwn(be, e)) return be[e];
  const t = e.replace(/^paused_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const W = (...e) => e.filter(Boolean).join(" · ");
function De(e) {
  const { kind: t } = O(e.status);
  return t === "idle" || t === "offline" ? 0 : t === "finished" ? 100 : Math.min(100, Math.max(0, Math.round(e.progress ?? 0)));
}
function Ee(e, t = /* @__PURE__ */ new Date()) {
  const { kind: n } = O(e.status), s = `${De(e)}%`, r = dt(e.remaining), l = xe(e.stage);
  switch (n) {
    case "running": {
      const i = ee(e.endTime, t), o = e.status !== "running";
      return {
        big: s,
        time: o && l || (r ? `${r} left` : l || "Printing"),
        detail: i ? `Done at ${i}` : ""
      };
    }
    case "paused":
      return { big: s, time: l || "Paused", detail: r ? `${r} still to go` : "" };
    case "failed": {
      const i = ee(e.changedAt, t);
      return { big: s, time: e.error || l || "Print failed", detail: i ? `Stopped at ${i}` : "" };
    }
    case "finished": {
      const i = ee(e.endTime, t);
      return {
        big: "100%",
        time: i ? `Finished at ${i}` : "Finished",
        detail: W(e.weight !== null && `${Math.round(e.weight)} g`, e.length !== null && `${e.length} m`)
      };
    }
    case "idle":
      return { big: "Ready", time: "Nothing printing", detail: e.humidity !== null ? `AMS at ${e.humidity}% humidity` : "" };
    default:
      return { big: "Offline", time: "Can't reach the printer", detail: "" };
  }
}
const ge = (e) => W(e.slot, e.empty ? "empty" : e.name, e.active && "in use").replace(/ · /g, ", ");
function ut(e) {
  if (!e) return [];
  const { kind: t } = O(e.status), n = e.name || "Printer", s = e.job ? ` ${e.job}` : "", r = t === "paused" && /^paused_/.test(e.stage || "") && e.stage !== "paused_user";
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
const ht = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), mt = (e) => e.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (t, n, s) => s ? s.toUpperCase() : n.toLowerCase()
), fe = (e) => {
  const t = mt(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, Re = (...e) => e.filter((t, n, s) => !!t && t.trim() !== "" && s.indexOf(t) === n).join(" ").trim(), pt = (e) => {
  for (const t in e)
    if (t.startsWith("aria-") || t === "role" || t === "title")
      return !0;
};
var bt = {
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
const gt = Le(
  ({
    color: e = "currentColor",
    size: t = 24,
    strokeWidth: n = 2,
    absoluteStrokeWidth: s,
    className: r = "",
    children: l,
    iconNode: i,
    ...o
  }, d) => se(
    "svg",
    {
      ref: d,
      ...bt,
      width: t,
      height: t,
      stroke: e,
      strokeWidth: s ? Number(n) * 24 / Number(t) : n,
      className: Re("lucide", r),
      ...!l && !pt(o) && { "aria-hidden": "true" },
      ...o
    },
    [
      ...i.map(([h, u]) => se(h, u)),
      ...Array.isArray(l) ? l : [l]
    ]
  )
);
const S = (e, t) => {
  const n = Le(
    ({ className: s, ...r }, l) => se(gt, {
      ref: l,
      iconNode: t,
      className: Re(
        `lucide-${ht(fe(e))}`,
        `lucide-${e}`,
        s
      ),
      ...r
    })
  );
  return n.displayName = fe(e), n;
};
const ft = [
  ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
], ye = S("clock", ft);
const yt = [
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
], vt = S("cpu", yt);
const wt = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
], Oe = S("lightbulb", wt);
const Nt = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], $t = S("lock", Nt);
const kt = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], _t = S("moon", kt);
const Ct = [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
], St = S("pause", Ct);
const Mt = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], Lt = S("play", Mt);
const zt = [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
], Tt = S("power", zt);
const At = [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
], Be = S("rotate-cw", At);
const Pt = [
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
], xt = S("sparkles", Pt);
const Dt = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], Et = S("square", Dt);
const Rt = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], Ot = S("x", Rt), Bt = 3e3, Ft = 800, Ut = 2500;
function jt(e, t) {
  const { data: n, loading: s, error: r, updatedAt: l, refresh: i } = V(
    () => D("printer", { endpoint: "printer", card_id: e }),
    { interval: Bt, backgroundInterval: Te, enabled: t && e !== void 0, key: String(e) }
  ), [o, d] = A(
    /** @type {Object|null} */
    null
  ), h = U(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  j(() => () => clearTimeout(h.current), []);
  const u = n && o && o.until > l ? { ...n, ...o.values } : n, p = ze(async (b, y) => {
    d({ values: y, until: Date.now() + Ut });
    try {
      await D("printer", { endpoint: "action", card_id: e, action: b }), clearTimeout(h.current), h.current = setTimeout(i, Ft);
    } catch (v) {
      console.error(`Printer ${b}:`, v), d(null);
    }
  }, [e, i]);
  return { printer: u, loading: s && !n, error: n ? null : r, run: {
    pause: () => p("pause", { status: "pause" }),
    resume: () => p("resume", { status: "running" }),
    stop: () => p("stop", { status: "idle" }),
    toggleLight: () => u?.light === "on" ? p("light_off", { light: "off" }) : p("light_on", { light: "on" })
  } };
}
const It = "linear-gradient(180deg, #5ee07f, #24b04a)", Gt = 3e3, Wt = {
  running: "var(--system-green)",
  paused: "var(--system-orange)",
  failed: "var(--system-red)",
  finished: "var(--system-green)"
}, G = (e) => e === null ? "–" : `${Math.round(e)}°`, Vt = ({ printer: e, run: t }) => {
  const [n, s] = A(!1), r = U(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  j(() => () => clearTimeout(r.current), []);
  const { kind: l } = O(e.status), i = () => {
    clearTimeout(r.current), s(!n), n ? t.stop() : r.current = setTimeout(() => s(!1), Gt);
  }, o = l === "running" || l === "paused";
  return /* @__PURE__ */ c("div", { className: "printer-buttons", children: [
    l === "running" && e.controls.pause && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Pause print", title: "Pause print", onClick: t.pause, children: /* @__PURE__ */ a(St, { size: 20, fill: "currentColor", stroke: "none" }) }),
    l === "paused" && e.controls.resume && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Resume print", title: "Resume print", onClick: t.resume, children: /* @__PURE__ */ a(Lt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    o && e.controls.stop && /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${n ? " printer-confirm" : ""}`,
        "aria-label": n ? "Confirm stopping the print" : "Stop print",
        title: n ? "Confirm stopping the print" : "Stop print",
        onClick: i,
        children: n ? "Stop?" : /* @__PURE__ */ a(Et, { size: 18, fill: "currentColor", stroke: "none" })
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
        children: /* @__PURE__ */ a(Oe, { size: 20, fill: e.light === "on" ? "currentColor" : "none", "aria-hidden": "true" })
      }
    )
  ] });
}, Fe = ({ printer: e }) => {
  const t = De(e);
  return /* @__PURE__ */ a("div", { className: "printer-bar", role: "progressbar", "aria-label": "Print progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t, children: /* @__PURE__ */ a("i", { style: { width: `${t}%`, background: Wt[O(e.status).kind] } }) });
}, Ue = ({ printer: e }) => e.spools.length === 0 ? null : /* @__PURE__ */ a("div", { className: "printer-spools", children: e.spools.map((t) => /* @__PURE__ */ a(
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
)) }), te = ({ name: e, value: t, target: n = null }) => /* @__PURE__ */ c("div", { className: "printer-tile", children: [
  /* @__PURE__ */ a("b", { children: G(t) }),
  /* @__PURE__ */ a("span", { children: n ? `${e} / ${G(n)}` : e })
] }), Ht = ({ printer: e }) => {
  const { kind: t } = O(e.status), { big: n, time: s, detail: r } = Ee(e), l = t !== "idle" && t !== "offline", i = l && e.layer && e.totalLayers ? `Layer ${e.layer} of ${e.totalLayers}` : "", o = e.humidity !== null ? `AMS ${e.humidity}%` : "", d = l ? e.job : e.job && `Last print: ${e.job}`;
  return /* @__PURE__ */ c("div", { className: "printer-body", children: [
    /* @__PURE__ */ a("div", { className: "printer-job", children: d }),
    /* @__PURE__ */ c("div", { className: "printer-main", children: [
      /* @__PURE__ */ a("div", { className: "printer-big", children: n }),
      /* @__PURE__ */ c("div", { className: "printer-time", children: [
        s,
        /* @__PURE__ */ a("small", { children: r })
      ] })
    ] }),
    /* @__PURE__ */ a(Fe, { printer: e }),
    /* @__PURE__ */ c("div", { className: "printer-temps", children: [
      /* @__PURE__ */ a(te, { name: "Nozzle", value: e.nozzle.value, target: e.nozzle.target }),
      /* @__PURE__ */ a(te, { name: "Bed", value: e.bed.value, target: e.bed.target }),
      /* @__PURE__ */ a(te, { name: "Chamber", value: e.chamber })
    ] }),
    /* @__PURE__ */ c("div", { className: "printer-foot", children: [
      /* @__PURE__ */ a(Ue, { printer: e }),
      /* @__PURE__ */ a("span", { children: i || o })
    ] })
  ] });
}, Kt = ({ printer: e }) => {
  const { big: t, time: n, detail: s } = Ee(e);
  return /* @__PURE__ */ c("div", { className: "printer-body", children: [
    /* @__PURE__ */ c("div", { className: "printer-half-main", children: [
      /* @__PURE__ */ a("b", { children: t }),
      /* @__PURE__ */ a("span", { children: W(n, s) })
    ] }),
    /* @__PURE__ */ a(Fe, { printer: e }),
    /* @__PURE__ */ c("div", { className: "printer-half-foot", children: [
      /* @__PURE__ */ a("span", { children: W(
        `Nozzle ${G(e.nozzle.value)}`,
        `Bed ${G(e.bed.value)}`,
        `Chamber ${G(e.chamber)}`
      ) }),
      /* @__PURE__ */ a(Ue, { printer: e })
    ] })
  ] });
}, qt = ({ config: e }) => {
  const t = e.tileSize === "half", { printer: n, loading: s, error: r, run: l } = jt(e.id, !!e.printer);
  Ae(ut(n));
  let i;
  e.printer ? n ? i = t ? /* @__PURE__ */ a(Kt, { printer: n }) : /* @__PURE__ */ a(Ht, { printer: n }) : i = /* @__PURE__ */ a(E, { message: s ? "Loading…" : `Couldn't load the printer${r ? `: ${r}` : ""}` }) : i = /* @__PURE__ */ a(E, { message: "Choose a printer in the card settings." });
  const o = n ? O(n.status) : null, d = o && o.kind !== "idle" && o.kind !== "offline", h = o && /* @__PURE__ */ a(k, { children: /* @__PURE__ */ a("span", { className: "printer-status", children: W(o.label, t && d && n.job) }) });
  return /* @__PURE__ */ a(
    Y,
    {
      className: `printer-card${t ? " half" : ""}`,
      title: e.title || n?.name || "3D Printer",
      subtitle: h || void 0,
      icon: e.icon || "mdi:printer-3d-nozzle",
      iconBackground: e.iconBackground || It,
      iconColor: e.iconColor || "#fff",
      actions: n && /* @__PURE__ */ a(Vt, { printer: n, run: l }),
      children: i
    }
  );
}, Yt = (e) => (Array.isArray(e) ? e : []).map((t) => typeof t == "string" ? { entity_id: t } : t), Zt = ({ config: e, onChange: t }) => {
  const n = (s) => (r) => t(Z(e, [s], r));
  return /* @__PURE__ */ c(k, { children: [
    /* @__PURE__ */ c(R, { title: "Printer", children: [
      /* @__PURE__ */ a(
        _,
        {
          label: "Printer",
          value: e.printer,
          onChange: n("printer"),
          placeholder: "p2s",
          hint: "The start of its entity ids: p2s for sensor.p2s_print_status."
        }
      ),
      /* @__PURE__ */ a(_, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" }),
      /* @__PURE__ */ a(
        _,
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
      re,
      {
        label: "Spools",
        items: Yt(e.trays),
        onChange: n("trays"),
        columns: [{ key: "entity_id", label: "Tray", placeholder: "sensor.ams_2_tray_1", entity: ["sensor"] }],
        addLabel: "Add spool",
        hint: "Optional, for example with several AMS units. Without any, the AMS's four trays and a loaded external spool show."
      }
    )
  ] });
}, Qt = ({ updated: e, now: t }) => /* @__PURE__ */ c("span", { className: "stale-note", title: `Last updated ${et(e)}`, children: [
  /* @__PURE__ */ a(I, { icon: "lu-Clock3", size: 13 }),
  "Updated ",
  Je(e, t)
] }), Xt = ["dots", "solid"], Jt = {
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
function en(e, t) {
  return typeof e == "string" && /^(cyan|gray)$/i.test(e) ? `var(--system-${e.toLowerCase()})` : tt(e, t);
}
function tn(e) {
  return e.tileSize === "half" ? "half" : String(Math.min(3, Math.max(1, Number(e.colSpan) || 1)));
}
function nn(e) {
  const t = e?.categories?.length ? e : Jt, n = t.categories.map((l, i) => ({
    name: String(l.name || `Category ${i + 1}`),
    ...l.description ? { description: String(l.description) } : {},
    size: Math.max(0, Number(l.size) || 0),
    color: en(l.color, i)
  })).filter((l) => l.size > 0), s = n.reduce((l, i) => l + i.size, 0), r = Math.max(Number(t.total) || 0, s, 1);
  return {
    total: r,
    used: s,
    free: r - s,
    percent: Math.round(s / r * 100),
    categories: n.map((l) => ({ ...l, share: l.size / r })),
    updated: on(t.updated)
  };
}
function F(e) {
  return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 1 : 2).replace(/\.?0+$/, "")} TB` : e >= 100 ? `${Math.round(e)} GB` : `${(Math.round(e * 10) / 10).toString()} GB`;
}
function an(e, t, n) {
  if (n <= 0 || t <= 0) return e.map(() => 0);
  const s = e.map((o) => o / t * n), r = s.map((o) => Math.floor(o));
  let l = Math.min(n, Math.round(s.reduce((o, d) => o + d, 0))) - r.reduce((o, d) => o + d, 0);
  const i = s.map((o, d) => d).sort((o, d) => s[d] - r[d] - (s[o] - r[o]));
  for (const o of i) {
    if (l <= 0) break;
    r[o] += 1, l -= 1;
  }
  return e.forEach((o, d) => {
    if (o > 0 && r[d] === 0) {
      const h = r.indexOf(Math.max(...r));
      r[h] > 1 && (r[h] -= 1, r[d] = 1);
    }
  }), r;
}
function sn(e, t) {
  const n = [...e].sort((l, i) => i.size - l.size);
  if (n.length <= t) return n;
  const s = n.slice(t - 1), r = s.reduce((l, i) => l + i.size, 0);
  return [
    ...n.slice(0, t - 1),
    { name: "Other", size: r, color: "var(--system-gray)", share: s.reduce((l, i) => l + i.share, 0), members: s.map((l) => l.name) }
  ];
}
function ln(e) {
  return e.reduce((t, n) => !t || n.size > t.size ? n : t, void 0);
}
function rn(e, t, n) {
  let s = Math.imul(e + 2654435769 | 0, 2246822507);
  return s ^= Math.imul(t + 1663821227 | 0, 3266489909), s = Math.imul(s ^ s >>> 15, 739982445), s ^= Math.imul(n + 2135587861 | 0, 668265263), s = Math.imul(s ^ s >>> 13, 374761393), s ^= s >>> 16, (s >>> 0) / 4294967296;
}
function on(e) {
  if (e == null || e === "") return;
  const t = typeof e == "number" ? e : /^\d+(\.\d+)?$/.test(String(e)) ? Number(e) : NaN, n = Number.isFinite(t) ? new Date(t < 1e12 ? t * 1e3 : t) : new Date(String(e));
  return Number.isNaN(n.getTime()) ? void 0 : n.toISOString();
}
function cn(e, t, n = /* @__PURE__ */ new Date()) {
  return !e || !(t > 0) ? !1 : n.getTime() - new Date(e).getTime() > t * 6e4;
}
const dn = 180, ve = 28, un = (e, t) => e > 0 ? Math.max(1, Math.min(t, Math.floor((e + ve) / (dn + ve)))) : t, je = (e) => e < 5e-3 ? "<1%" : `${Math.round(e * 100)}%`, T = 5;
function ne(e, t, n, s, r) {
  return e.map(([l, i]) => {
    const o = t + (l + 0.5) * T, d = n + (i + 0.5) * T;
    return r ? `M${o - s} ${d - s}h${2 * s}v${2 * s}h${-2 * s}z` : `M${o - s} ${d}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`;
  }).join("");
}
function hn(e, t, n, s, r = () => !0) {
  const l = [], i = [], o = [];
  for (let d = 0; d < e; d += 1)
    for (let h = 0; h < t; h += 1) {
      if (!r(d, h)) continue;
      const u = rn(n, d, h);
      u < s * 0.25 ? o.push([d, h]) : u < s ? i.push([d, h]) : l.push([d, h]);
    }
  return { base: l, lit: i, twinkle: o };
}
function we({ x: e, y: t, cols: n, rows: s, color: r, seed: l, density: i = 0.3, square: o, free: d, inside: h, title: u, state: p, onPointerEnter: f }) {
  const b = n * T, y = s * T, v = hn(n, s, l, d ? 0 : p === "active" ? 0.72 : i, h), $ = o ? 0 : Math.min(4, b / 2);
  return /* @__PURE__ */ c("g", { className: `dot-area${d ? " is-free" : ""}${p ? ` is-${p}` : ""}`, style: { color: r }, onPointerEnter: f, children: [
    u && /* @__PURE__ */ a("title", { children: u }),
    !h && /* @__PURE__ */ a("rect", { className: "dot-area-fill", x: e + 0.5, y: t + 0.5, width: b - 1, height: y - 1, rx: $ }),
    /* @__PURE__ */ a("path", { className: "dot-area-base", d: ne(v.base, e, t, o ? 0.9 : 0.95, o) }),
    /* @__PURE__ */ a("path", { className: "dot-area-lit", d: ne(v.lit, e, t, o ? 1.3 : 1.35, o) }),
    /* @__PURE__ */ a(
      "path",
      {
        className: "dot-area-twinkle",
        d: ne(v.twinkle, e, t, o ? 1.3 : 1.35, o),
        style: { animationDelay: `${-((l * 0.73 + e * 0.011) % 3)}s` }
      }
    ),
    !h && /* @__PURE__ */ a("rect", { className: "dot-area-edge", x: e + 0.5, y: t + 0.5, width: b - 1, height: y - 1, rx: $ })
  ] });
}
const mn = ({ segments: e, total: t, rows: n, format: s = String, active: r = null, onHover: l, className: i = "" }) => {
  const [{ width: o }, d] = ie(), { style: h } = nt(), u = h === "terminal", p = Math.floor(o / T), f = an(e.map((g) => g.size), t, p), b = p - f.reduce((g, w) => g + w, 0), y = Math.floor((o - p * T) / 2), v = n * T, $ = f.map((g, w) => f.slice(0, w).reduce((M, C) => M + C, 0));
  return /* @__PURE__ */ a("div", { className: `dot-matrix ${i}`, ref: d, style: { height: v }, children: p > 0 && /* @__PURE__ */ c(
    "svg",
    {
      width: o,
      height: v,
      role: "img",
      "aria-label": e.map((g) => `${g.name} ${s(g.size)}`).join(", "),
      onPointerLeave: l && (() => l(null)),
      children: [
        b > 0 && /* @__PURE__ */ a(
          we,
          {
            x: y + (p - b) * T,
            y: 0,
            cols: b,
            rows: n,
            color: "var(--text-primary)",
            seed: 0,
            square: u,
            free: !0,
            title: l ? void 0 : `Free ${s(t - e.reduce((g, w) => g + w.size, 0))}`,
            state: r ? "dim" : void 0,
            onPointerEnter: l && (() => l(null))
          }
        ),
        e.map((g, w) => {
          const M = y + $[w] * T, C = g.group || g.name;
          return f[w] > 0 && /* @__PURE__ */ a(
            we,
            {
              x: M,
              y: 0,
              cols: f[w],
              rows: n,
              color: g.color,
              seed: w + 1,
              square: u,
              title: l ? void 0 : `${g.name} ${s(g.size)}`,
              state: r == null ? void 0 : r === C ? "active" : "dim",
              onPointerEnter: l && (() => l(C))
            },
            g.name
          );
        })
      ]
    }
  ) });
}, pn = 64, bn = ({ segments: e, total: t, height: n, format: s, active: r = null, onHover: l }) => {
  const [{ width: i }, o] = ie(), d = Math.max(0, t - e.reduce((u, p) => u + p.size, 0)), h = n >= 36;
  return /* @__PURE__ */ c(
    "div",
    {
      className: "solid-bar",
      ref: o,
      style: { height: n },
      role: "img",
      "aria-label": e.map((u) => `${u.name} ${s(u.size)}`).join(", "),
      onPointerLeave: l && (() => l(null)),
      children: [
        e.map((u) => {
          const p = u.group || u.name, f = r == null ? "" : r === p ? " is-active" : " is-dim";
          return /* @__PURE__ */ a(
            "span",
            {
              className: `solid-bar-segment${f}`,
              style: { "--cat": u.color, flexGrow: u.size },
              title: l ? void 0 : `${u.name} ${s(u.size)}`,
              onPointerEnter: l && (() => l(p)),
              children: h && i * u.size / t >= pn && /* @__PURE__ */ c(k, { children: [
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
            className: `solid-bar-free${r ? " is-dim" : ""}`,
            style: { flexGrow: d },
            title: l ? void 0 : `Free ${s(d)}`,
            onPointerEnter: l && (() => l(null))
          }
        )
      ]
    }
  );
}, gn = ({ variant: e, segments: t, total: n, rows: s, height: r, format: l, active: i, onHover: o }) => e === "solid" ? /* @__PURE__ */ a(bn, { segments: t, total: n, height: r, format: l, active: i, onHover: o }) : /* @__PURE__ */ a(mn, { segments: t, total: n, rows: s, format: l, active: i, onHover: o }), fn = 60 * 1e3, Ie = ["prometheus", "homeassistant"];
function yn(e, t) {
  const n = Ie.includes(t) && e !== void 0, { data: s, loading: r, error: l } = V(
    () => D("storage", { card_id: e }),
    { interval: fn, backgroundInterval: Pe, enabled: n, key: `${e}|${t}` }
  );
  return { volume: s, loading: n && r && !s, error: n ? l : null };
}
const vn = "linear-gradient(180deg, #8e9bff, #5a5ce6)", wn = { half: 6, 1: 10, 2: 14, 3: 16 }, Nn = { half: 14, 1: 24, 2: 44, 3: 44 }, $n = 1560, Ne = { 1: [4, 1], 2: [4, 2], 3: [3, 3] }, kn = ({ item: e }) => /* @__PURE__ */ c("span", { className: "storage-hover-sub", style: { "--cat": e.color }, children: [
  /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
  /* @__PURE__ */ a("b", { children: e.name }),
  /* @__PURE__ */ a("span", { children: F(e.size) }),
  /* @__PURE__ */ a("span", { className: "storage-hover-note", children: e.description || `${je(e.share)} of the disk` })
] }), _n = ({ config: e }) => {
  const [t, n] = A(
    /** @type {string|null} */
    null
  ), [{ width: s }, r] = ie(), l = Ie.includes(e.source), { volume: i, loading: o, error: d } = yn(e.id, e.source), h = nn(l ? i : void 0), u = tn(e), p = Xt.includes(e.bar) ? e.bar : "dots", f = u === "half", [b, y] = Ne[u] || Ne[1], v = un(s, y), $ = b * v, g = at(), w = cn(h.updated, e.staleAfter ?? $n, g), M = `${F(h.used)} of ${F(h.total)} used`, C = f ? h.categories : sn(h.categories, $), Q = Object.fromEntries(C.flatMap((N) => (N.members || [N.name]).map((Qe) => [Qe, N.name]))), X = h.categories.map((N) => ({ ...N, group: Q[N.name] })), m = C.find((N) => N.name === t), L = l && !i, J = L ? o ? "Loading…" : "No data" : m ? /* @__PURE__ */ a(kn, { item: m }) : w ? /* @__PURE__ */ a(Qt, { updated: h.updated, now: g }) : M;
  return /* @__PURE__ */ a(
    Y,
    {
      className: `storage-card storage-twotone storage-${p} size-${u}${t ? " has-active" : ""}`,
      title: e.title || "Storage",
      subtitle: J,
      icon: e.icon || "lu-HardDrive",
      iconBackground: e.iconBackground || vn,
      iconColor: e.iconColor || "#fff",
      actions: L ? null : /* @__PURE__ */ c("span", { className: "storage-percent", children: [
        h.percent,
        /* @__PURE__ */ a("small", { children: "%" })
      ] }),
      children: L ? /* @__PURE__ */ a(E, { message: o ? "Loading…" : `Couldn't load the storage${d ? `: ${d}` : ""}` }) : /* @__PURE__ */ c(k, { children: [
        /* @__PURE__ */ a(
          gn,
          {
            variant: p,
            segments: X,
            total: h.total,
            rows: wn[u],
            height: Nn[u],
            format: F,
            active: t,
            onHover: n
          }
        ),
        f ? /* @__PURE__ */ c("p", { className: "storage-caption", children: [
          /* @__PURE__ */ c("span", { children: [
            F(h.free),
            " free"
          ] }),
          /* @__PURE__ */ c("span", { children: [
            ln(h.categories)?.name,
            " is largest"
          ] })
        ] }) : /* @__PURE__ */ a("ul", { ref: r, className: "storage-list", style: { "--list-cols": v }, onPointerLeave: () => n(null), children: C.map((N) => /* @__PURE__ */ c(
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
              /* @__PURE__ */ a("span", { className: "storage-list-share", children: je(N.share) }),
              /* @__PURE__ */ a("span", { className: "storage-list-size", children: F(N.size) })
            ]
          },
          N.name
        )) })
      ] })
    }
  );
}, Cn = [{ value: "dots", label: "Dots" }, { value: "solid", label: "Solid" }], Sn = [
  { value: "prometheus", label: "Prometheus" },
  { value: "homeassistant", label: "Home Assistant" }
], Ge = (e) => Array.isArray(e) ? e.join(", ") : e, Mn = (e) => (Array.isArray(e) ? e : []).map((t) => ({ ...t, entities: Ge(t?.entities ?? t?.entity) })), Ln = ({ config: e, onChange: t }) => {
  const n = (r) => (l) => t(Z(e, [r], l)), s = typeof e.total == "number" ? String(e.total) : e.total;
  return /* @__PURE__ */ c(k, { children: [
    /* @__PURE__ */ c(R, { title: "Card", children: [
      /* @__PURE__ */ a(_, { label: "Title", value: e.title, onChange: n("title"), placeholder: "Storage" }),
      /* @__PURE__ */ a(
        ue,
        {
          label: "Bar",
          value: e.bar === "solid" ? "solid" : "dots",
          options: Cn,
          onChange: n("bar"),
          hint: "A matrix of dots, or flat blocks like the Graph card's bars."
        }
      )
    ] }),
    /* @__PURE__ */ c(R, { title: "Data", description: "Where the sizes come from. Until one is picked, the card shows sample data.", children: [
      /* @__PURE__ */ a(ue, { label: "Source", value: e.source, options: Sn, onChange: n("source") }),
      e.source === "prometheus" && /* @__PURE__ */ c(k, { children: [
        /* @__PURE__ */ a(
          _,
          {
            label: "ZFS pool",
            value: e.pool,
            onChange: n("pool"),
            placeholder: "tank",
            hint: "Reads the pool from the storage scanner's metrics."
          }
        ),
        /* @__PURE__ */ a(
          _,
          {
            label: "Filesystem target",
            value: e.target,
            onChange: n("target"),
            placeholder: "docker-node-01",
            hint: "Or a guest's filesystem, when no pool is set."
          }
        ),
        /* @__PURE__ */ a(_, { label: "Mount", value: e.mount, onChange: n("mount"), placeholder: "/" })
      ] }),
      e.source === "homeassistant" && /* @__PURE__ */ c(k, { children: [
        /* @__PURE__ */ a(
          _,
          {
            label: "Total",
            value: s,
            placeholder: "sensor.nas_size or 4000",
            onChange: (r) => n("total")(r !== void 0 && r.trim() !== "" && !Number.isNaN(Number(r)) ? Number(r) : r),
            hint: "An entity with the volume's size, or its size in GB."
          }
        ),
        /* @__PURE__ */ a(
          _,
          {
            label: "Used",
            value: Ge(e.used),
            onChange: n("used"),
            placeholder: "sensor.nas_used",
            hint: "Optional. What the categories leave out of it shows as Other."
          }
        )
      ] })
    ] }),
    e.source === "homeassistant" && /* @__PURE__ */ a(
      re,
      {
        label: "Categories",
        items: Mn(e.categories),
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
}, H = ["cpu", "ram", "storage", "network", "temp"], zn = 70, We = 85;
function Ve(e) {
  const t = Array.isArray(e?.sensors) ? e.sensors : Array.isArray(e?.data?.sensors) ? e.data.sensors : H;
  return H.filter((n) => t.includes(n));
}
function Tn(e) {
  return Number.isFinite(e) ? e < 3600 ? `Up ${Math.max(1, Math.round(e / 60))} min` : e < 2 * 86400 ? `Up ${Math.round(e / 3600)} h` : `Up ${Math.floor(e / 86400)} days` : null;
}
function $e(e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0, [n, s] = t >= 1024 ** 2 ? [t / 1024 ** 2, "MB/s"] : t >= 1024 ? [t / 1024, "KB/s"] : [t, "B/s"];
  return `${n < 10 && s === "MB/s" ? n.toFixed(1) : Math.round(n)} ${s}`;
}
function An(e, t) {
  if (!e) return [];
  const n = e.info?.hostname || "Server", s = [], r = e.temp?.[e.temp.length - 1];
  t.includes("temp") && Number.isFinite(r) && r >= We && s.push({ level: "alert", title: `${n} is running hot (${Math.round(r)} °C)` });
  const { used: l, total: i } = e.storage || {};
  return t.includes("storage") && i > 0 && st(l / i * 100) === "high" && s.push({ level: "alert", title: `${n} storage is ${Math.round(l / i * 100)} % full` }), s;
}
const Pn = 15 * 1e3;
function xn(e, t) {
  const n = !!t && e !== void 0, { data: s, loading: r, error: l } = V(
    () => D("promstats", { card_id: e }),
    { interval: Pn, backgroundInterval: Pe, enabled: n, key: `${e}|${t}` }
  );
  return { stats: s, loading: n && r && !s, error: n ? l : null };
}
const K = ({ title: e, iconName: t, value: n, tone: s = "", children: r }) => /* @__PURE__ */ c("div", { className: "promstats-row", children: [
  /* @__PURE__ */ c("div", { className: "promstats-row-head", children: [
    /* @__PURE__ */ a(I, { icon: t, size: 16, className: "promstats-row-icon" }),
    /* @__PURE__ */ a("span", { className: "promstats-title", children: e }),
    /* @__PURE__ */ a("span", { className: `promstats-value ${s}`.trim(), children: n })
  ] }),
  r
] }), ae = ({ title: e, iconName: t, value: n, max: s, label: r }) => {
  const l = Number.isFinite(n) && s > 0, i = l ? n / s * 100 : 0;
  return /* @__PURE__ */ a(K, { title: e, iconName: t, value: l ? r || `${Math.round(i)}%` : "No data", children: /* @__PURE__ */ a(lt, { percent: i, label: e }) });
}, Dn = ({ network: e }) => /* @__PURE__ */ a(
  K,
  {
    title: "Network",
    iconName: "lu-Network",
    value: /* @__PURE__ */ c("span", { className: "promstats-network", children: [
      /* @__PURE__ */ a(I, { icon: "lu-ArrowDown", size: 13 }),
      " ",
      $e(e?.in),
      /* @__PURE__ */ a(I, { icon: "lu-ArrowUp", size: 13 }),
      " ",
      $e(e?.out)
    ] })
  }
), En = ({ data: e }) => {
  if (!e.length) return /* @__PURE__ */ a(K, { title: "Temperature", iconName: "lu-Thermometer", value: "No data" });
  const t = e[e.length - 1], n = Math.max(...e, 60), s = Math.min(...e, 30), r = t >= We ? "high" : t >= zn ? "warn" : "";
  return /* @__PURE__ */ a(K, { title: "Temperature", iconName: "lu-Thermometer", value: `${t}°C`, tone: r, children: /* @__PURE__ */ a("div", { className: "promstats-history", "aria-hidden": "true", children: e.map((l, i) => /* @__PURE__ */ a("div", { style: { height: `${Math.max(10, (l - s) / (n - s || 1) * 100)}%` } }, i)) }) });
}, Rn = ({ config: e }) => {
  const { stats: t, loading: n, error: s } = xn(e.id, e.instance), r = Ve(e);
  Ae(An(t, r));
  const l = t?.info?.hostname || e.name || e.instance || "Server", i = e.instance ? t ? Tn(t.uptime) || "Online" : n ? "Loading…" : "No data" : "No host";
  let o;
  return e.instance ? t ? o = /* @__PURE__ */ c("div", { className: "promstats-grid", children: [
    r.includes("cpu") && /* @__PURE__ */ a(ae, { title: "CPU Load", iconName: "lu-Cpu", value: t.cpu, max: 100 }),
    r.includes("ram") && /* @__PURE__ */ a(
      ae,
      {
        title: "RAM Usage",
        iconName: "lu-MemoryStick",
        value: t.ram?.used,
        max: t.ram?.total,
        label: t.ram && he(t.ram.used, t.ram.total)
      }
    ),
    r.includes("storage") && /* @__PURE__ */ a(
      ae,
      {
        title: "Storage",
        iconName: "lu-HardDrive",
        value: t.storage?.used,
        max: t.storage?.total,
        label: t.storage && he(t.storage.used, t.storage.total)
      }
    ),
    r.includes("network") && /* @__PURE__ */ a(Dn, { network: t.network }),
    r.includes("temp") && /* @__PURE__ */ a(En, { data: t.temp || [] })
  ] }) : o = /* @__PURE__ */ a(E, { message: n ? "Loading…" : `Couldn't load the server${s ? `: ${s}` : ""}` }) : o = /* @__PURE__ */ a(E, { message: "Choose a host (its Prometheus instance) in the card settings." }), /* @__PURE__ */ a(
    Y,
    {
      className: `promstats-card col-span-${e.colSpan || 1}`,
      title: l,
      subtitle: i,
      icon: e.icon || "lu-Server",
      iconBackground: e.iconBackground,
      iconColor: e.iconColor,
      children: o
    }
  );
}, On = { cpu: "CPU load", ram: "RAM usage", storage: "Storage", network: "Network", temp: "Temperature" }, Bn = ({ config: e, onChange: t }) => {
  const n = (l) => (i) => t(Z(e, [l], i)), s = Ve(e), r = (l) => (i) => {
    const o = H.filter((f) => f === l ? i : s.includes(f)), { data: d, ...h } = e, { sensors: u, ...p } = d || {};
    t({ ...h, ...Object.keys(p).length ? { data: p } : {}, sensors: o });
  };
  return /* @__PURE__ */ c(k, { children: [
    /* @__PURE__ */ c(R, { title: "Host", description: "Read from Prometheus' node exporter metrics.", children: [
      /* @__PURE__ */ a(
        _,
        {
          label: "Instance",
          value: e.instance,
          onChange: n("instance"),
          placeholder: "docker-node-01",
          hint: "The host's instance label in Prometheus."
        }
      ),
      /* @__PURE__ */ a(_, { label: "Name", value: e.name, onChange: n("name"), placeholder: "Defaults to the instance" }),
      /* @__PURE__ */ a(_, { label: "Mount", value: e.mount, onChange: n("mount"), placeholder: "/", hint: "The filesystem the storage row shows." }),
      /* @__PURE__ */ a(
        _,
        {
          label: "Interfaces",
          value: e.interfaces,
          onChange: n("interfaces"),
          placeholder: "eth0|enp3s0",
          hint: "Optional. A regex of the network interfaces to add up; by default all but loopback, bridges and virtual ones."
        }
      )
    ] }),
    /* @__PURE__ */ a(R, { title: "Rows", children: H.map((l) => /* @__PURE__ */ a(rt, { label: On[l], checked: s.includes(l), onChange: r(l) }, l)) })
  ] });
}, Fn = {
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
}, Un = {
  docked: ["Ready", "ok"],
  idle: ["Ready", "ok"],
  cleaning: ["Cleaning", "busy"],
  returning: ["Cleaning", "busy"],
  paused: ["Paused", "warn"],
  error: ["Error", "bad"],
  unavailable: ["Unavailable", "bad"],
  unknown: ["Unknown", "warn"]
}, ke = ["var(--system-orange)", "var(--system-purple)", "var(--system-teal)", "var(--system-pink)", "var(--system-green)", "var(--system-blue)"];
function oe(e) {
  const t = String(e?.status || "").toLowerCase(), [n, s] = Fn[t] || Un[e?.state] || [e?.status || e?.state || "Unknown", "warn"];
  return t === "df1" ? { text: `${n} · 2 cycles left`, level: s } : t === "df2" ? { text: `${n} · 1 cycle left`, level: s } : { text: n, level: s };
}
const ce = (e) => oe(e).level === "busy", de = (e) => e == null ? "" : e >= 90 ? "bad" : e >= 70 ? "warn" : "", He = (e) => e == null ? "" : e <= 20 ? "bad" : e <= 40 ? "warn" : "", jn = (e) => (e || []).map((t, n) => ({ ...t, color: t.color || ke[n % ke.length] }));
function P(e, t = "") {
  if (e == null || !Number.isFinite(e)) return "–";
  const n = e.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return t ? `${n} ${t}` : n;
}
function z(e) {
  const t = new Date(typeof e == "string" ? Date.parse(e) : e ?? NaN);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" });
}
function In(e) {
  const t = (e || []).filter((n) => n.weight !== null && n.weight !== void 0);
  return t.length === 0 ? null : t.reduce((n, s) => (Date.parse(s.weighed_at) || 0) > (Date.parse(n.weighed_at) || 0) ? s : n);
}
function Ke(e) {
  const t = (e || []).filter((n) => n.visits !== null && n.visits !== void 0);
  return t.length ? t.reduce((n, s) => n + s.visits, 0) : null;
}
function Gn(e) {
  let t = null;
  return (e?.cats || []).forEach((n) => (n.visits || []).forEach((s) => {
    (!t || s > t.time) && (t = { time: s, index: n.index });
  })), t;
}
function q(e) {
  const t = new Date(e);
  return (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()) / 86400;
}
function qe(e) {
  return !Array.isArray(e) || e.length < 2 ? null : e[e.length - 1].v - e[0].v;
}
function Ye(e, t = "") {
  return e === null || !Number.isFinite(e) ? "" : `${e < 0 ? "−" : "+"}${P(Math.abs(e), t)}`;
}
const Wn = ({ cats: e, history: t, now: n }) => /* @__PURE__ */ c("div", { className: "lb-chart lb-today", children: [
  /* @__PURE__ */ a("div", { className: "lb-today-lanes", children: e.map((s) => {
    const r = t?.cats?.find((l) => l.index === s.index)?.visits || [];
    return /* @__PURE__ */ c("div", { className: "lb-lane", style: (
      /** @type {import('react').CSSProperties} */
      { "--cat": s.color }
    ), children: [
      /* @__PURE__ */ a("span", { className: "lb-lane-name", children: s.name }),
      /* @__PURE__ */ c("div", { className: "lb-lane-track", role: "img", "aria-label": `${s.name}: ${r.length ? r.map(z).join(", ") : "no visits yet"}`, children: [
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "25%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "50%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "75%" } }),
        r.map((l, i) => /* @__PURE__ */ a("span", { className: "lb-lane-visit", style: { left: `${q(l) * 100}%` }, children: /* @__PURE__ */ a("span", { className: "lb-lane-time", children: z(l) }) }, `${l}-${i}`)),
        /* @__PURE__ */ a("span", { className: "lb-now", style: { left: `${q(n) * 100}%` } })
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
] }), Vn = ({ cats: e, history: t }) => {
  const n = t?.start ?? null, s = e.map((o) => t?.cats?.find((d) => d.index === o.index)?.days || Array(7).fill(0)), r = Array.from({ length: 7 }, (o, d) => s.reduce((h, u) => h + (u[d] || 0), 0)), l = Math.max(4, ...r), i = (o) => {
    if (o === 6) return "Today";
    if (n === null) return "";
    const d = new Date(n);
    return d.setDate(d.getDate() + o), d.toLocaleDateString(void 0, { weekday: "short" });
  };
  return /* @__PURE__ */ a("div", { className: "lb-chart lb-week", role: "img", "aria-label": `Visits per day: ${r.map((o, d) => `${i(d)} ${o}`).join(", ")}`, children: r.map((o, d) => /* @__PURE__ */ c("div", { className: "lb-day", children: [
    /* @__PURE__ */ c("div", { className: "lb-day-bar", children: [
      /* @__PURE__ */ a("b", { className: "lb-day-total", children: o }),
      e.map((h, u) => {
        const p = s[u][d] || 0;
        return p > 0 && /* @__PURE__ */ a("span", { className: "lb-day-part", style: { height: `${p / l * 100}%`, background: h.color } }, h.index);
      })
    ] }),
    /* @__PURE__ */ a("span", { className: "lb-day-name", children: i(d) })
  ] }, d)) });
}, Hn = ({ cats: e, history: t }) => /* @__PURE__ */ a("div", { className: "lb-chart lb-weight", children: e.map((n) => {
  const s = t?.cats?.find((b) => b.index === n.index)?.points || [], r = qe(s), l = s.map((b) => b.v), i = l.length ? Math.min(...l) : 0, o = l.length ? Math.max(...l) : 1, d = Math.max((o - i) * 0.15, 0.05), h = s[0]?.t ?? 0, u = s[s.length - 1]?.t ?? 1, p = (b) => u > h ? (b - h) / (u - h) * 100 : 50, f = (b) => 100 - (b - (i - d)) / (o - i + d * 2) * 100;
  return /* @__PURE__ */ c("div", { className: "lb-weight-cat", style: (
    /** @type {import('react').CSSProperties} */
    { "--cat": n.color }
  ), children: [
    /* @__PURE__ */ c("div", { className: "lb-weight-head", children: [
      /* @__PURE__ */ a("b", { children: n.name }),
      /* @__PURE__ */ c("span", { children: [
        P(n.weight ?? l[l.length - 1] ?? null, n.weight_unit),
        r !== null && ` · ${Ye(r, n.weight_unit)} in 30 days`
      ] })
    ] }),
    s.length > 1 ? /* @__PURE__ */ c("div", { className: "lb-weight-plot", children: [
      /* @__PURE__ */ c("span", { className: "lb-weight-scale", "aria-hidden": "true", children: [
        /* @__PURE__ */ a("span", { style: { top: `${f(o)}%` }, children: P(o) }),
        o !== i && /* @__PURE__ */ a("span", { style: { top: `${f(i)}%` }, children: P(i) })
      ] }),
      /* @__PURE__ */ a("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", role: "img", "aria-label": `${n.name}'s weight over 30 days, from ${P(s[0].v, n.weight_unit)} to ${P(s[s.length - 1].v, n.weight_unit)}`, children: /* @__PURE__ */ a("polyline", { points: s.map((b) => `${p(b.t).toFixed(2)},${f(b.v).toFixed(2)}`).join(" "), vectorEffect: "non-scaling-stroke" }) })
    ] }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: t ? "No weights in the last 30 days" : "Loading…" })
  ] }, n.index);
}) }), Kn = 5e3, qn = { today: 6e4, week: 5 * 6e4, weight: 10 * 6e4 }, Yn = 800, Zn = 4e3;
function Qn(e, t) {
  const { data: n, loading: s, error: r, updatedAt: l, refresh: i } = V(
    () => D("litterbox", { endpoint: "litterbox", card_id: e }),
    { interval: Kn, backgroundInterval: Te, enabled: t && e !== void 0, key: String(e) }
  ), [o, d] = A(
    /** @type {Object|null} */
    null
  ), h = U(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  j(() => () => clearTimeout(h.current), []);
  let u = n || null;
  if (u && o && o.until > l) {
    const { until: b, ...y } = o;
    u = {
      ...u,
      ...y,
      clean_delay: y.clean_delay !== void 0 && u.clean_delay ? { ...u.clean_delay, value: y.clean_delay } : u.clean_delay,
      globe_light: y.globe_light !== void 0 && u.globe_light ? { ...u.globe_light, value: y.globe_light } : u.globe_light
    };
  }
  const p = ze(async (b, y = {}, v = null) => {
    v && d(($) => ({ ...$?.until > Date.now() ? $ : {}, ...v, until: Date.now() + Zn }));
    try {
      await D("litterbox", { endpoint: "litterbox_action", card_id: e, action: b, ...y }), clearTimeout(h.current), h.current = setTimeout(i, Yn);
    } catch ($) {
      console.error(`Litter box ${b}:`, $), d(null);
    }
  }, [e, i]);
  return { box: u, loading: s && !n, error: n ? null : r, run: {
    clean: () => p("clean", {}, { status: "ccp" }),
    reset: () => p("reset"),
    setCleanDelay: (b) => p("set_clean_delay", { value: b }, { clean_delay: b }),
    setGlobeLight: (b) => p("set_globe_light", { value: b }, { globe_light: b }),
    setPanelLock: (b) => p("set_panel_lock", { value: b }, { panel_lock: b })
  } };
}
function le(e, t, n) {
  const { data: s, loading: r, error: l } = V(
    () => D("litterbox", { endpoint: "litterbox_history", card_id: e, range: t }),
    { interval: qn[t] || 6e4, enabled: n && e !== void 0, key: `${e}|${t}` }
  );
  return { history: s || null, loading: r && !s, error: s ? null : l };
}
const Xn = 4e3, Jn = [["today", "Today"], ["week", "7 days"], ["weight", "Weight"]], ea = {
  today: "From each cat's visits-today sensor.",
  week: "Visits per day, stacked by cat.",
  weight: "Weight per cat as the robot measured it."
}, B = (e) => e.stopPropagation(), x = ({ icon: e, name: t, children: n }) => /* @__PURE__ */ c("div", { className: "lb-set-row", children: [
  e,
  /* @__PURE__ */ a("span", { className: "lb-set-name", children: t }),
  n
] }), _e = ({ label: e, select: t, onChange: n, format: s = (r) => r }) => /* @__PURE__ */ a("div", { className: "lb-seg", role: "group", "aria-label": e, children: t.options.map((r) => /* @__PURE__ */ a("button", { type: "button", className: "button-reset", "aria-pressed": t.value === r, onClick: () => n(r), children: s(r) }, r)) }), Ce = (e) => e && e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "), ta = (e) => /^\d+$/.test(e) ? `${e} min` : e, na = ({ box: e, cats: t, cardId: n, run: s, onClose: r }) => {
  const l = U(
    /** @type {HTMLDialogElement|null} */
    null
  ), i = U(
    /** @type {HTMLButtonElement|null} */
    null
  ), o = U(!1), [d, h] = A(t.length ? "today" : null), [u, p] = A(!1), [f, b] = A(() => Date.now()), { history: y } = le(n, d || "today", !!d), v = y?.range === d ? y : null, $ = le(n, "weight", t.length > 0).history, g = oe(e), w = ce(e);
  j(() => {
    const m = setInterval(() => b(Date.now()), 6e4);
    return () => clearInterval(m);
  }, []), j(() => {
    if (!u) return;
    const m = setTimeout(() => p(!1), Xn);
    return () => clearTimeout(m);
  }, [u]), Xe(() => {
    const m = l.current;
    if (!m) return;
    const L = (
      /** @type {HTMLElement|null} */
      document.activeElement
    );
    return m.open || (m.showModal ? m.showModal() : m.setAttribute("open", "")), i.current?.focus(), () => {
      m.open && m.close?.(), L?.focus?.();
    };
  }, []);
  const M = () => {
    if (!u) {
      p(!0);
      return;
    }
    p(!1), s.reset();
  }, C = [g.text, e.last_seen ? `last seen ${z(e.last_seen)}` : null].filter(Boolean).join(" · "), Q = e.clean_delay || e.globe_light || e.panel_lock !== null || e.sleep, X = e.hopper || e.firmware || e.last_seen;
  return it(
    /* @__PURE__ */ a(
      "dialog",
      {
        ref: l,
        className: "lb-overlay",
        "aria-labelledby": "lb-dialog-title",
        onCancel: (m) => {
          m.preventDefault(), r();
        },
        onKeyDown: B,
        onPointerUp: B,
        onTouchStart: B,
        onTouchMove: B,
        onTouchEnd: B,
        onContextMenu: B,
        onPointerDown: (m) => {
          m.stopPropagation(), o.current = m.target === m.currentTarget;
        },
        onClick: (m) => {
          m.stopPropagation(), m.target === m.currentTarget && o.current && r(), o.current = !1;
        },
        children: /* @__PURE__ */ c("div", { className: `lb-panel${d ? "" : " single"}`, children: [
          /* @__PURE__ */ a("div", { className: "lb-grabber", "aria-hidden": "true" }),
          /* @__PURE__ */ c("header", { className: "lb-head", children: [
            /* @__PURE__ */ a("span", { className: "lb-head-icon", "aria-hidden": "true", children: /* @__PURE__ */ a(I, { icon: "mdi:cat", size: 22 }) }),
            /* @__PURE__ */ c("div", { className: "lb-head-titles", children: [
              /* @__PURE__ */ a("h2", { id: "lb-dialog-title", className: "lb-head-title", children: e.name }),
              /* @__PURE__ */ a("div", { className: "lb-head-sub", children: C })
            ] }),
            /* @__PURE__ */ a("button", { type: "button", ref: i, className: "button-reset lb-round", "aria-label": "Close", onClick: r, children: /* @__PURE__ */ a(Ot, { size: 20, "aria-hidden": "true" }) })
          ] }),
          /* @__PURE__ */ c("div", { className: "lb-panes", children: [
            d && /* @__PURE__ */ c("div", { className: "lb-view-pane", children: [
              /* @__PURE__ */ a("div", { className: "lb-seg lb-tabs", role: "tablist", "aria-label": "History", children: Jn.map(([m, L]) => /* @__PURE__ */ a("button", { type: "button", role: "tab", className: "button-reset", "aria-selected": d === m, "aria-pressed": d === m, onClick: () => h(m), children: L }, m)) }),
              /* @__PURE__ */ c("div", { className: "lb-viewer", role: "tabpanel", children: [
                t.length > 1 && /* @__PURE__ */ a("div", { className: "lb-legend", children: t.map((m) => /* @__PURE__ */ a("span", { style: (
                  /** @type {import('react').CSSProperties} */
                  { "--cat": m.color }
                ), children: m.name }, m.index)) }),
                v ? d === "today" ? /* @__PURE__ */ a(Wn, { cats: t, history: v, now: f }) : d === "week" ? /* @__PURE__ */ a(Vn, { cats: t, history: v }) : /* @__PURE__ */ a(Hn, { cats: t, history: v }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: "Loading…" }),
                /* @__PURE__ */ a("div", { className: "lb-viewer-note", children: ea[d] })
              ] })
            ] }),
            /* @__PURE__ */ c("div", { className: "lb-side", children: [
              /* @__PURE__ */ c("div", { className: "lb-side-scroll", children: [
                (e.waste !== null || e.litter !== null) && /* @__PURE__ */ c(k, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Levels" }),
                  e.waste !== null && /* @__PURE__ */ c("div", { className: `lb-part ${de(e.waste)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Waste drawer" }),
                    /* @__PURE__ */ c("span", { className: "lb-part-value", children: [
                      Math.round(e.waste),
                      "%",
                      e.waste >= 70 ? " · empty soon" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.waste}%` } }) })
                  ] }),
                  e.litter !== null && /* @__PURE__ */ c("div", { className: `lb-part ${He(e.litter)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Litter" }),
                    /* @__PURE__ */ c("span", { className: "lb-part-value", children: [
                      Math.round(e.litter),
                      "%",
                      e.litter <= 40 ? " · top up" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.litter}%` } }) })
                  ] })
                ] }),
                t.length > 0 && /* @__PURE__ */ c(k, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Cats" }),
                  t.map((m) => {
                    const L = qe($?.cats?.find((J) => J.index === m.index)?.points);
                    return /* @__PURE__ */ c("div", { className: "lb-cat-line", style: (
                      /** @type {import('react').CSSProperties} */
                      { "--cat": m.color }
                    ), children: [
                      /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
                      /* @__PURE__ */ a("b", { children: m.name }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-weight", children: P(m.weight, m.weight_unit) }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-sub", children: m.visits !== null ? `${m.visits} ${m.visits === 1 ? "visit" : "visits"} today` : "" }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-change", children: L !== null ? `${Ye(L, m.weight_unit)} / 30 d` : "" })
                    ] }, m.index);
                  })
                ] }),
                Q && /* @__PURE__ */ c(k, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Settings" }),
                  e.clean_delay && e.clean_delay.options.length > 0 && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a(ye, { size: 18, "aria-hidden": "true" }), name: "Clean after", children: /* @__PURE__ */ a(_e, { label: "Clean after", select: e.clean_delay, onChange: s.setCleanDelay, format: ta }) }),
                  e.globe_light && e.globe_light.options.length > 0 && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a(Oe, { size: 18, "aria-hidden": "true" }), name: "Globe light", children: /* @__PURE__ */ a(_e, { label: "Globe light", select: e.globe_light, onChange: s.setGlobeLight, format: Ce }) }),
                  e.panel_lock !== null && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a($t, { size: 18, "aria-hidden": "true" }), name: "Panel lock", children: /* @__PURE__ */ a(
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
                  e.sleep && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a(_t, { size: 18, "aria-hidden": "true" }), name: "Sleep mode", children: /* @__PURE__ */ c("span", { className: "lb-set-value", children: [
                    z(e.sleep.start),
                    " – ",
                    z(e.sleep.end)
                  ] }) })
                ] }),
                X && /* @__PURE__ */ c(k, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Device" }),
                  e.hopper && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a(xt, { size: 18, "aria-hidden": "true" }), name: "Hopper", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: Ce(e.hopper) }) }),
                  e.firmware && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a(vt, { size: 18, "aria-hidden": "true" }), name: "Firmware", children: /* @__PURE__ */ a("span", { className: `lb-set-value${e.firmware.update ? " lb-update" : ""}`, children: e.firmware.update ? `Update to ${e.firmware.latest || "new version"}` : e.firmware.installed ? `${e.firmware.installed} · up to date` : "Up to date" }) }),
                  e.last_seen && /* @__PURE__ */ a(x, { icon: /* @__PURE__ */ a(ye, { size: 18, "aria-hidden": "true" }), name: "Last seen", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: z(e.last_seen) }) })
                ] })
              ] }),
              /* @__PURE__ */ a("div", { className: "lb-primary", children: /* @__PURE__ */ c("div", { className: `lb-actions${e.resettable ? "" : " single"}`, children: [
                /* @__PURE__ */ c("button", { type: "button", className: "button-reset lb-action accent", disabled: w || e.state === "unavailable", onClick: s.clean, children: [
                  /* @__PURE__ */ a(Be, { size: 18, "aria-hidden": "true" }),
                  w ? `${g.text}…` : "Clean now"
                ] }),
                e.resettable && /* @__PURE__ */ c("button", { type: "button", className: `button-reset lb-action${u ? " confirm" : ""}`, onClick: M, children: [
                  /* @__PURE__ */ a(Tt, { size: 18, "aria-hidden": "true" }),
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
}, aa = ({ box: e, cats: t, today: n }) => {
  const s = Ke(t), r = In(t), l = Gn(n);
  return /* @__PURE__ */ c("div", { className: "lb-stats", children: [
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Visits today" }),
      /* @__PURE__ */ a("b", { children: s ?? "–" })
    ] }),
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: r && t.length > 1 ? `${r.name}'s weight` : "Cat weight" }),
      /* @__PURE__ */ c("b", { children: [
        r ? P(r.weight) : "–",
        r?.weight_unit && /* @__PURE__ */ a("small", { children: r.weight_unit })
      ] })
    ] }),
    /* @__PURE__ */ c("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Last visit" }),
      /* @__PURE__ */ a("b", { children: l ? z(l.time) : e.last_seen && !t.length ? z(e.last_seen) : "–" })
    ] })
  ] });
}, Se = ({ name: e, value: t, level: n }) => /* @__PURE__ */ c("div", { className: `lb-level ${n}`, children: [
  /* @__PURE__ */ c("div", { className: "lb-level-head", children: [
    /* @__PURE__ */ a("span", { children: e }),
    /* @__PURE__ */ a("b", { children: t === null ? "–" : `${Math.round(t)}%` })
  ] }),
  /* @__PURE__ */ a("div", { className: "lb-bar", role: "meter", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t ?? void 0, children: /* @__PURE__ */ a("div", { style: { width: `${t ?? 0}%` } }) })
] }), sa = ({ box: e }) => {
  const t = [
    e.waste !== null && /* @__PURE__ */ a(Se, { name: "Waste drawer", value: e.waste, level: de(e.waste) }, "waste"),
    e.litter !== null && /* @__PURE__ */ a(Se, { name: "Litter", value: e.litter, level: He(e.litter) }, "litter")
  ].filter(Boolean);
  return t.length ? /* @__PURE__ */ a("div", { className: "lb-levels", children: t }) : null;
}, la = ({ cats: e, today: t, now: n }) => {
  const s = `${q(n) * 100}%`;
  return /* @__PURE__ */ c("div", { className: "lb-timelines", style: (
    /** @type {import('react').CSSProperties} */
    { "--rows": e.length }
  ), children: [
    /* @__PURE__ */ a("span", { className: "lb-timelines-title", children: "Today" }),
    e.map((r) => {
      const l = t?.cats?.find((i) => i.index === r.index)?.visits || [];
      return /* @__PURE__ */ c("div", { className: "lb-cat-row", style: (
        /** @type {import('react').CSSProperties} */
        { "--cat": r.color }
      ), children: [
        /* @__PURE__ */ a("b", { className: "lb-cat-name", children: r.name }),
        /* @__PURE__ */ c("div", { className: "lb-track", role: "img", "aria-label": `${r.name}: ${l.length ? l.map(z).join(", ") : "no visits yet"} today`, children: [
          l.map((i, o) => /* @__PURE__ */ a("span", { className: "lb-visit", style: { left: `${q(i) * 100}%` } }, `${i}-${o}`)),
          /* @__PURE__ */ a("span", { className: "lb-now", style: { left: s } })
        ] }),
        /* @__PURE__ */ a("span", { className: "lb-cat-count", children: r.visits !== null ? `${r.visits} ${r.visits === 1 ? "visit" : "visits"}` : "" })
      ] }, r.index);
    }),
    /* @__PURE__ */ c("div", { className: "lb-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ a("span", { children: "00" }),
      /* @__PURE__ */ a("span", { children: "06" }),
      /* @__PURE__ */ a("span", { children: "12" }),
      /* @__PURE__ */ a("span", { children: "18" }),
      /* @__PURE__ */ a("span", { children: "24" })
    ] })
  ] });
}, ra = ({ box: e, onClean: t }) => {
  const n = ce(e);
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      className: "button-reset two-tone-header-action lb-clean",
      "aria-label": "Clean now",
      title: "Clean now",
      disabled: n || e.state === "unavailable",
      onClick: t,
      children: /* @__PURE__ */ a(Be, { size: 19, "aria-hidden": "true" })
    }
  );
}, Me = "mdi:cat", ia = "linear-gradient(180deg, #d58cf7, #9b3fd6)", oa = { "": "var(--system-purple)", warn: "var(--system-orange)", bad: "var(--system-red)" }, ca = ({ config: e }) => {
  const t = e.tileSize === "quarter" || e.tileSize === "half" ? e.tileSize : "full", { box: n, loading: s, error: r, run: l } = Qn(e.id, !!e.entity_id), i = jn(n?.cats), { history: o } = le(e.id, "today", !!n && i.some((g) => g.visits !== null) && t !== "quarter"), [d, h] = A(!1), [u, p] = A(() => Date.now());
  j(() => {
    if (t !== "full") return;
    const g = setInterval(() => p(Date.now()), 6e4);
    return () => clearInterval(g);
  }, [t]);
  const f = n ? oe(n) : null, b = d && n && /* @__PURE__ */ a(na, { box: n, cats: i, cardId: e.id, run: l, onClose: () => h(!1) });
  if (t === "quarter") {
    const g = e.title || n?.name || "Litter box", w = n ? de(n.waste) : "", M = n ? ce(n) : !1, C = n ? M || f.level === "bad" || n.waste === null ? f.text : `Drawer ${Math.round(n.waste)}%` : s ? "Loading…" : "Unavailable";
    return /* @__PURE__ */ c("div", { className: "ha-control-card litterbox-tile", children: [
      /* @__PURE__ */ c("div", { className: `ha-tile has-dialog ${M ? "on" : "off"}`, children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "button-reset ha-tile-open",
            "aria-haspopup": "dialog",
            "aria-label": `${g}, ${C}. Show details`,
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
              { "--p": n?.waste ?? 0, "--c": oa[w] }
            ),
            "aria-label": `${g}: clean now`,
            disabled: !n || M,
            onClick: l.clean,
            children: /* @__PURE__ */ a(I, { icon: e.icon || Me, size: 18 })
          }
        ),
        /* @__PURE__ */ c("div", { className: "ha-tile-content", children: [
          /* @__PURE__ */ a("div", { className: "ha-tile-name", title: g, children: g }),
          /* @__PURE__ */ a("div", { className: "ha-tile-state", children: C })
        ] })
      ] }),
      b
    ] });
  }
  let y;
  if (!e.entity_id) y = /* @__PURE__ */ a(E, { message: "Choose the litter box's vacuum entity in the card settings." });
  else if (!n) y = /* @__PURE__ */ a(E, { message: s ? "Loading…" : `Couldn't load the litter box${r ? `: ${r}` : ""}` });
  else {
    const g = t === "full" && i.some((w) => w.visits !== null);
    y = /* @__PURE__ */ c(k, { children: [
      /* @__PURE__ */ a(aa, { box: n, cats: i, today: o }),
      /* @__PURE__ */ a(sa, { box: n }),
      g && /* @__PURE__ */ a(la, { cats: i.filter((w) => w.visits !== null), today: o, now: u })
    ] });
  }
  const v = n ? Ke(i) : null, $ = n ? [f.text, n.last_seen ? `last seen ${z(n.last_seen)}` : v !== null ? `${v} visits today` : null].filter(Boolean).join(" · ") : void 0;
  return /* @__PURE__ */ c(k, { children: [
    /* @__PURE__ */ a(
      Y,
      {
        className: `litterbox-card size-${t} status-${f?.level || "none"}`,
        title: e.title || n?.name || "Litter box",
        subtitle: $,
        icon: e.icon || Me,
        iconBackground: e.iconBackground || ia,
        iconColor: e.iconColor || "#fff",
        onHeaderClick: n ? () => h(!0) : void 0,
        headerLabel: n ? `${n.name} details` : void 0,
        actions: n && /* @__PURE__ */ a(ra, { box: n, onClean: l.clean }),
        children: /* @__PURE__ */ a("div", { className: "lb-body", children: y })
      }
    ),
    b
  ] });
}, Ze = [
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
], da = (e, t) => {
  const n = { ...e, entity_id: t }, s = /^vacuum\.(.+?)_litter_box$/.exec(t || "")?.[1];
  if (!s) return n;
  for (const { key: r, pattern: l } of Ze)
    n[r] || (n[r] = l.replace("<p>", s));
  return n;
}, ua = ({ config: e, onChange: t }) => {
  const n = (s) => (r) => t(Z(e, [s], r));
  return /* @__PURE__ */ c(k, { children: [
    /* @__PURE__ */ c(R, { title: "Litter box", children: [
      /* @__PURE__ */ a(
        me,
        {
          label: "Vacuum entity",
          value: e.entity_id,
          onChange: (s) => t(da(e, s)),
          domains: ["vacuum"],
          placeholder: "vacuum.litter_robot_4_litter_box",
          clearable: !1,
          hint: "For a Litter-Robot, the other entities below are filled in for you."
        }
      ),
      /* @__PURE__ */ a(_, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" })
    ] }),
    /* @__PURE__ */ a(R, { title: "Entities", description: "Optional entities of the litter box. Those left empty are hidden.", children: Ze.map(({ key: s, label: r, domains: l, pattern: i }) => /* @__PURE__ */ a(me, { label: r, domains: l, value: e[s], onChange: n(s), placeholder: i.replace("<p>", "litter_robot_4") }, s)) }),
    /* @__PURE__ */ a(
      re,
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
}, ga = {
  id: "glassboard-cards",
  name: "Glassboard Cards",
  register(e) {
    e.registerCard("printer", {
      Component: qt,
      headerIcon: !0,
      name: "3D Printer",
      description: "Progress, temperatures, spools and controls of a Bambu Lab printer",
      icon: "mdi:printer-3d-nozzle",
      sizes: ["half", "1"],
      defaults: { printer: "" },
      Editor: Zt
    }), e.registerCard("storage", {
      Component: _n,
      headerIcon: !0,
      name: "Storage",
      description: "How full a volume is and what takes the space",
      icon: "lu-HardDrive",
      sizes: ["half", "1", "2", "3"],
      defaults: { colSpan: 2 },
      Editor: Ln
    }), e.registerCard("promstats", {
      Component: Rn,
      headerIcon: !0,
      name: "Server Stats (Prometheus)",
      description: "CPU, memory, storage, network and temperature of a host, from Prometheus",
      icon: "lu-Gauge",
      defaults: { colSpan: 2, instance: "", sensors: ["cpu", "ram", "storage", "network", "temp"] },
      Editor: Bn
    }), e.registerCard("litterbox", {
      Component: ca,
      headerIcon: !0,
      name: "Litter box",
      description: "Waste drawer, litter level, visits and weight of each cat",
      icon: "mdi:cat",
      sizes: ["quarter", "half", "1"],
      defaults: { entity_id: "" },
      Editor: ua
    });
  }
};
export {
  ga as default
};
