import { jsx as a, Fragment as N, jsxs as d } from "react/jsx-runtime";
import { forwardRef as Ie, createElement as ue, useState as S, useRef as W, useEffect as U, useCallback as Ge, useId as yt, useLayoutEffect as vt } from "react";
import { usePolling as j, callService as P, BACKGROUND_FAST as Ve, useCardNotice as We, TwoToneBase as K, EmptyState as R, Group as L, TextField as w, ListField as fe, setIn as B, Icon as M, formatRelativeTime as Nt, formatFullTime as He, chartColor as kt, useElementSize as ye, useTheme as wt, BACKGROUND_SLOW as ve, useNow as Ke, SegmentedField as Y, NumberField as he, EntityListPicker as qe, EntityPicker as me, Field as $t, usageLevel as Ct, formatUsage as $e, UsageBar as _t, ToggleField as St, StatusPill as Ye } from "@glassboard/sdk";
import { createPortal as Mt } from "react-dom";
const Ce = {
  running: { kind: "running", label: "Printing" },
  prepare: { kind: "running", label: "Preparing" },
  slicing: { kind: "running", label: "Slicing" },
  init: { kind: "running", label: "Starting" },
  pause: { kind: "paused", label: "Paused" },
  failed: { kind: "failed", label: "Failed" },
  finish: { kind: "finished", label: "Finished" },
  idle: { kind: "idle", label: "Ready" }
}, Tt = { kind: "offline", label: "Offline" }, Lt = /* @__PURE__ */ new Set(["idle", "printing", "unknown", "offline", "paused_user"]), _e = { paused_filament_runout: "Filament ran out" };
function I(e) {
  return Object.hasOwn(Ce, e) ? Ce[e] : Tt;
}
function At(e) {
  if (e == null) return "";
  const t = Math.max(1, Math.round(e)), n = Math.floor(t / 60);
  return n === 0 ? `${t}m` : t % 60 ? `${n}h ${t % 60}m` : `${n}h`;
}
function re(e, t = /* @__PURE__ */ new Date()) {
  const n = new Date(e || NaN);
  if (Number.isNaN(n.getTime())) return "";
  const l = n.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return n.toDateString() === t.toDateString() ? l : `${n.toLocaleDateString(void 0, { weekday: "short" })} ${l}`;
}
function Ze(e) {
  if (!e || Lt.has(e)) return "";
  if (Object.hasOwn(_e, e)) return _e[e];
  const t = e.replace(/^paused_/, "").replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
}
const Q = (...e) => e.filter(Boolean).join(" · ");
function Qe(e) {
  const { kind: t } = I(e.status);
  return t === "idle" || t === "offline" ? 0 : t === "finished" ? 100 : Math.min(100, Math.max(0, Math.round(e.progress ?? 0)));
}
function Je(e, t = /* @__PURE__ */ new Date()) {
  const { kind: n } = I(e.status), l = `${Qe(e)}%`, s = At(e.remaining), i = Ze(e.stage);
  switch (n) {
    case "running": {
      const r = re(e.endTime, t), o = e.status !== "running";
      return {
        big: l,
        time: o && i || (s ? `${s} left` : i || "Printing"),
        detail: r ? `Done at ${r}` : ""
      };
    }
    case "paused":
      return { big: l, time: i || "Paused", detail: s ? `${s} still to go` : "" };
    case "failed": {
      const r = re(e.changedAt, t);
      return { big: l, time: e.error || i || "Print failed", detail: r ? `Stopped at ${r}` : "" };
    }
    case "finished": {
      const r = re(e.endTime, t);
      return {
        big: "100%",
        time: r ? `Finished at ${r}` : "Finished",
        detail: Q(e.weight !== null && `${Math.round(e.weight)} g`, e.length !== null && `${e.length} m`)
      };
    }
    case "idle":
      return { big: "Ready", time: "Nothing printing", detail: e.humidity !== null ? `AMS at ${e.humidity}% humidity` : "" };
    default:
      return { big: "Offline", time: "Can't reach the printer", detail: "" };
  }
}
const Se = (e) => Q(e.slot, e.empty ? "empty" : e.name, e.active && "in use").replace(/ · /g, ", ");
function zt(e) {
  if (!e) return [];
  const { kind: t } = I(e.status), n = e.name || "Printer", l = e.job ? ` ${e.job}` : "", s = t === "paused" && /^paused_/.test(e.stage || "") && e.stage !== "paused_user";
  if (t === "failed" || s || e.error && t !== "idle" && t !== "finished") {
    const i = e.error || Ze(e.stage) || (t === "failed" ? "Print failed" : "");
    return [{ level: "alert", title: `${n}: ${i || "Print stopped"}` }];
  }
  if (t === "paused") return [{ level: "todo", title: `${n}: print paused` }];
  if (t === "running") {
    const i = Number.isFinite(e.progress) ? ` · ${Math.round(e.progress)} %` : "";
    return [{ level: "activity", title: `${n}: printing${l}${i}` }];
  }
  return [];
}
const Dt = (e) => e.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(), Pt = (e) => e.replace(
  /^([A-Z])|[\s-_]+(\w)/g,
  (t, n, l) => l ? l.toUpperCase() : n.toLowerCase()
), Me = (e) => {
  const t = Pt(e);
  return t.charAt(0).toUpperCase() + t.slice(1);
}, Xe = (...e) => e.filter((t, n, l) => !!t && t.trim() !== "" && l.indexOf(t) === n).join(" ").trim(), Rt = (e) => {
  for (const t in e)
    if (t.startsWith("aria-") || t === "role" || t === "title")
      return !0;
};
var Et = {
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
const Bt = Ie(
  ({
    color: e = "currentColor",
    size: t = 24,
    strokeWidth: n = 2,
    absoluteStrokeWidth: l,
    className: s = "",
    children: i,
    iconNode: r,
    ...o
  }, c) => ue(
    "svg",
    {
      ref: c,
      ...Et,
      width: t,
      height: t,
      stroke: e,
      strokeWidth: l ? Number(n) * 24 / Number(t) : n,
      className: Xe("lucide", s),
      ...!i && !Rt(o) && { "aria-hidden": "true" },
      ...o
    },
    [
      ...r.map(([u, h]) => ue(u, h)),
      ...Array.isArray(i) ? i : [i]
    ]
  )
);
const _ = (e, t) => {
  const n = Ie(
    ({ className: l, ...s }, i) => ue(Bt, {
      ref: i,
      iconNode: t,
      className: Xe(
        `lucide-${Dt(Me(e))}`,
        `lucide-${e}`,
        l
      ),
      ...s
    })
  );
  return n.displayName = Me(e), n;
};
const Ot = [
  ["path", { d: "M12 5v14", key: "s699le" }],
  ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
], xt = _("arrow-down", Ot);
const Ft = [
  ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
  ["path", { d: "M12 19V5", key: "x0mq9r" }]
], Ut = _("arrow-up", Ft);
const jt = [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]], It = _("chevron-down", jt);
const Gt = [
  ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
], Te = _("clock", Gt);
const Vt = [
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
], Wt = _("cpu", Vt);
const Ht = [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
], et = _("lightbulb", Ht);
const Kt = [
  ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
  ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
], qt = _("lock", Kt);
const Yt = [
  [
    "path",
    {
      d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      key: "kfwtm"
    }
  ]
], Zt = _("moon", Yt);
const Qt = [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
], Jt = _("pause", Qt);
const Xt = [
  [
    "path",
    {
      d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
      key: "10ikf1"
    }
  ]
], ea = _("play", Xt);
const ta = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
], aa = _("plus", ta);
const na = [
  ["path", { d: "M12 2v10", key: "mnfbl" }],
  ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
], la = _("power", na);
const sa = [
  ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }]
], tt = _("rotate-cw", sa);
const ia = [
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
], ra = _("sparkles", ia);
const oa = [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
], ca = _("square", oa);
const da = [
  ["path", { d: "M10 11v6", key: "nco0om" }],
  ["path", { d: "M14 11v6", key: "outv1u" }],
  ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
], ua = _("trash-2", da);
const ha = [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
], ma = _("x", ha), pa = 3e3, ba = 800, ga = 2500;
function fa(e, t) {
  const { data: n, loading: l, error: s, updatedAt: i, refresh: r } = j(
    () => P("printer", { endpoint: "printer", card_id: e }),
    { interval: pa, backgroundInterval: Ve, enabled: t && e !== void 0, key: String(e) }
  ), [o, c] = S(
    /** @type {Object|null} */
    null
  ), u = W(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  U(() => () => clearTimeout(u.current), []);
  const h = n && o && o.until > i ? { ...n, ...o.values } : n, m = Ge(async (p, y) => {
    c({ values: y, until: Date.now() + ga });
    try {
      await P("printer", { endpoint: "action", card_id: e, action: p }), clearTimeout(u.current), u.current = setTimeout(r, ba);
    } catch (v) {
      console.error(`Printer ${p}:`, v), c(null);
    }
  }, [e, r]);
  return { printer: h, loading: l && !n, error: n ? null : s, run: {
    pause: () => m("pause", { status: "pause" }),
    resume: () => m("resume", { status: "running" }),
    stop: () => m("stop", { status: "idle" }),
    toggleLight: () => h?.light === "on" ? m("light_off", { light: "off" }) : m("light_on", { light: "on" })
  } };
}
const ya = "linear-gradient(180deg, #5ee07f, #24b04a)", va = 3e3, Na = {
  running: "var(--system-green)",
  paused: "var(--system-orange)",
  failed: "var(--system-red)",
  finished: "var(--system-green)"
}, Z = (e) => e === null ? "–" : `${Math.round(e)}°`, ka = ({ printer: e, run: t }) => {
  const [n, l] = S(!1), s = W(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  U(() => () => clearTimeout(s.current), []);
  const { kind: i } = I(e.status), r = () => {
    clearTimeout(s.current), l(!n), n ? t.stop() : s.current = setTimeout(() => l(!1), va);
  }, o = i === "running" || i === "paused";
  return /* @__PURE__ */ d("div", { className: "printer-buttons", children: [
    i === "running" && e.controls.pause && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Pause print", title: "Pause print", onClick: t.pause, children: /* @__PURE__ */ a(Jt, { size: 20, fill: "currentColor", stroke: "none" }) }),
    i === "paused" && e.controls.resume && /* @__PURE__ */ a("button", { type: "button", className: "button-reset two-tone-header-action", "aria-label": "Resume print", title: "Resume print", onClick: t.resume, children: /* @__PURE__ */ a(ea, { size: 20, fill: "currentColor", stroke: "none" }) }),
    o && e.controls.stop && /* @__PURE__ */ a(
      "button",
      {
        type: "button",
        className: `button-reset two-tone-header-action${n ? " printer-confirm" : ""}`,
        "aria-label": n ? "Confirm stopping the print" : "Stop print",
        title: n ? "Confirm stopping the print" : "Stop print",
        onClick: r,
        children: n ? "Stop?" : /* @__PURE__ */ a(ca, { size: 18, fill: "currentColor", stroke: "none" })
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
        children: /* @__PURE__ */ a(et, { size: 20, fill: e.light === "on" ? "currentColor" : "none", "aria-hidden": "true" })
      }
    )
  ] });
}, at = ({ printer: e }) => {
  const t = Qe(e);
  return /* @__PURE__ */ a("div", { className: "printer-bar", role: "progressbar", "aria-label": "Print progress", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t, children: /* @__PURE__ */ a("i", { style: { width: `${t}%`, background: Na[I(e.status).kind] } }) });
}, nt = ({ printer: e }) => e.spools.length === 0 ? null : /* @__PURE__ */ a("div", { className: "printer-spools", children: e.spools.map((t) => /* @__PURE__ */ a(
  "div",
  {
    className: `printer-spool${t.active ? " active" : ""}${t.empty ? " empty" : ""}`,
    style: t.empty || !t.color ? void 0 : (
      /** @type {Object} */
      { "--spool": t.color }
    ),
    role: "img",
    "aria-label": Se(t),
    title: Se(t)
  },
  t.entity_id
)) }), oe = ({ name: e, value: t, target: n = null }) => /* @__PURE__ */ d("div", { className: "printer-tile", children: [
  /* @__PURE__ */ a("b", { children: Z(t) }),
  /* @__PURE__ */ a("span", { children: n ? `${e} / ${Z(n)}` : e })
] }), wa = ({ printer: e }) => {
  const { kind: t } = I(e.status), { big: n, time: l, detail: s } = Je(e), i = t !== "idle" && t !== "offline", r = i && e.layer && e.totalLayers ? `Layer ${e.layer} of ${e.totalLayers}` : "", o = e.humidity !== null ? `AMS ${e.humidity}%` : "", c = i ? e.job : e.job && `Last print: ${e.job}`;
  return /* @__PURE__ */ d("div", { className: "printer-body", children: [
    /* @__PURE__ */ a("div", { className: "printer-job", children: c }),
    /* @__PURE__ */ d("div", { className: "printer-main", children: [
      /* @__PURE__ */ a("div", { className: "printer-big", children: n }),
      /* @__PURE__ */ d("div", { className: "printer-time", children: [
        l,
        /* @__PURE__ */ a("small", { children: s })
      ] })
    ] }),
    /* @__PURE__ */ a(at, { printer: e }),
    /* @__PURE__ */ d("div", { className: "printer-temps", children: [
      /* @__PURE__ */ a(oe, { name: "Nozzle", value: e.nozzle.value, target: e.nozzle.target }),
      /* @__PURE__ */ a(oe, { name: "Bed", value: e.bed.value, target: e.bed.target }),
      /* @__PURE__ */ a(oe, { name: "Chamber", value: e.chamber })
    ] }),
    /* @__PURE__ */ d("div", { className: "printer-foot", children: [
      /* @__PURE__ */ a(nt, { printer: e }),
      /* @__PURE__ */ a("span", { children: r || o })
    ] })
  ] });
}, $a = ({ printer: e }) => {
  const { big: t, time: n, detail: l } = Je(e);
  return /* @__PURE__ */ d("div", { className: "printer-body", children: [
    /* @__PURE__ */ d("div", { className: "printer-half-main", children: [
      /* @__PURE__ */ a("b", { children: t }),
      /* @__PURE__ */ a("span", { children: Q(n, l) })
    ] }),
    /* @__PURE__ */ a(at, { printer: e }),
    /* @__PURE__ */ d("div", { className: "printer-half-foot", children: [
      /* @__PURE__ */ a("span", { children: Q(
        `Nozzle ${Z(e.nozzle.value)}`,
        `Bed ${Z(e.bed.value)}`,
        `Chamber ${Z(e.chamber)}`
      ) }),
      /* @__PURE__ */ a(nt, { printer: e })
    ] })
  ] });
}, Ca = ({ config: e }) => {
  const t = e.tileSize === "half", { printer: n, loading: l, error: s, run: i } = fa(e.id, !!e.printer);
  We(zt(n));
  let r;
  e.printer ? n ? r = t ? /* @__PURE__ */ a($a, { printer: n }) : /* @__PURE__ */ a(wa, { printer: n }) : r = /* @__PURE__ */ a(R, { message: l ? "Loading…" : `Couldn't load the printer${s ? `: ${s}` : ""}` }) : r = /* @__PURE__ */ a(R, { message: "Choose a printer in the card settings." });
  const o = n ? I(n.status) : null, c = o && o.kind !== "idle" && o.kind !== "offline", u = o && /* @__PURE__ */ a(N, { children: /* @__PURE__ */ a("span", { className: "printer-status", children: Q(o.label, t && c && n.job) }) });
  return /* @__PURE__ */ a(
    K,
    {
      className: `printer-card${t ? " half" : ""}`,
      title: e.title || n?.name || "3D Printer",
      subtitle: u || void 0,
      icon: e.icon || "mdi:printer-3d-nozzle",
      iconBackground: e.iconBackground || ya,
      iconColor: e.iconColor || "#fff",
      actions: n && /* @__PURE__ */ a(ka, { printer: n, run: i }),
      children: r
    }
  );
}, _a = (e) => (Array.isArray(e) ? e : []).map((t) => typeof t == "string" ? { entity_id: t } : t), Sa = ({ config: e, onChange: t }) => {
  const n = (l) => (s) => t(B(e, [l], s));
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ d(L, { title: "Printer", children: [
      /* @__PURE__ */ a(
        w,
        {
          label: "Printer",
          value: e.printer,
          onChange: n("printer"),
          placeholder: "p2s",
          hint: "The start of its entity ids: p2s for sensor.p2s_print_status."
        }
      ),
      /* @__PURE__ */ a(w, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" }),
      /* @__PURE__ */ a(
        w,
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
      fe,
      {
        label: "Spools",
        items: _a(e.trays),
        onChange: n("trays"),
        columns: [{ key: "entity_id", label: "Tray", placeholder: "sensor.ams_2_tray_1", entity: ["sensor"] }],
        addLabel: "Add spool",
        hint: "Optional, for example with several AMS units. Without any, the AMS's four trays and a loaded external spool show."
      }
    )
  ] });
}, Ma = ({ updated: e, now: t }) => /* @__PURE__ */ d("span", { className: "stale-note", title: `Last updated ${He(e)}`, children: [
  /* @__PURE__ */ a(M, { icon: "lu-Clock3", size: 13 }),
  "Updated ",
  Nt(e, t)
] }), Ta = ["dots", "solid"], La = {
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
function Aa(e, t) {
  return typeof e == "string" && /^(cyan|gray)$/i.test(e) ? `var(--system-${e.toLowerCase()})` : kt(e, t);
}
function za(e) {
  return e.tileSize === "half" ? "half" : String(Math.min(3, Math.max(1, Number(e.colSpan) || 1)));
}
function Da(e) {
  const t = e?.categories?.length ? e : La, n = t.categories.map((i, r) => ({
    name: String(i.name || `Category ${r + 1}`),
    ...i.description ? { description: String(i.description) } : {},
    size: Math.max(0, Number(i.size) || 0),
    color: Aa(i.color, r)
  })).filter((i) => i.size > 0), l = n.reduce((i, r) => i + r.size, 0), s = Math.max(Number(t.total) || 0, l, 1);
  return {
    total: s,
    used: l,
    free: s - l,
    percent: Math.round(l / s * 100),
    categories: n.map((i) => ({ ...i, share: i.size / s })),
    updated: Oa(t.updated)
  };
}
function V(e) {
  return e >= 1e3 ? `${(e / 1e3).toFixed(e >= 1e4 ? 1 : 2).replace(/\.?0+$/, "")} TB` : e >= 100 ? `${Math.round(e)} GB` : `${(Math.round(e * 10) / 10).toString()} GB`;
}
function Pa(e, t, n) {
  if (n <= 0 || t <= 0) return e.map(() => 0);
  const l = e.map((o) => o / t * n), s = l.map((o) => Math.floor(o));
  let i = Math.min(n, Math.round(l.reduce((o, c) => o + c, 0))) - s.reduce((o, c) => o + c, 0);
  const r = l.map((o, c) => c).sort((o, c) => l[c] - s[c] - (l[o] - s[o]));
  for (const o of r) {
    if (i <= 0) break;
    s[o] += 1, i -= 1;
  }
  return e.forEach((o, c) => {
    if (o > 0 && s[c] === 0) {
      const u = s.indexOf(Math.max(...s));
      s[u] > 1 && (s[u] -= 1, s[c] = 1);
    }
  }), s;
}
function Ra(e, t) {
  const n = [...e].sort((i, r) => r.size - i.size);
  if (n.length <= t) return n;
  const l = n.slice(t - 1), s = l.reduce((i, r) => i + r.size, 0);
  return [
    ...n.slice(0, t - 1),
    { name: "Other", size: s, color: "var(--system-gray)", share: l.reduce((i, r) => i + r.share, 0), members: l.map((i) => i.name) }
  ];
}
function Ea(e) {
  return e.reduce((t, n) => !t || n.size > t.size ? n : t, void 0);
}
function Ba(e, t, n) {
  let l = Math.imul(e + 2654435769 | 0, 2246822507);
  return l ^= Math.imul(t + 1663821227 | 0, 3266489909), l = Math.imul(l ^ l >>> 15, 739982445), l ^= Math.imul(n + 2135587861 | 0, 668265263), l = Math.imul(l ^ l >>> 13, 374761393), l ^= l >>> 16, (l >>> 0) / 4294967296;
}
function Oa(e) {
  if (e == null || e === "") return;
  const t = typeof e == "number" ? e : /^\d+(\.\d+)?$/.test(String(e)) ? Number(e) : NaN, n = Number.isFinite(t) ? new Date(t < 1e12 ? t * 1e3 : t) : new Date(String(e));
  return Number.isNaN(n.getTime()) ? void 0 : n.toISOString();
}
function xa(e, t, n = /* @__PURE__ */ new Date()) {
  return !e || !(t > 0) ? !1 : n.getTime() - new Date(e).getTime() > t * 6e4;
}
const Fa = 180, Le = 28, Ua = (e, t) => e > 0 ? Math.max(1, Math.min(t, Math.floor((e + Le) / (Fa + Le)))) : t, lt = (e) => e < 5e-3 ? "<1%" : `${Math.round(e * 100)}%`, E = 5;
function ce(e, t, n, l, s) {
  return e.map(([i, r]) => {
    const o = t + (i + 0.5) * E, c = n + (r + 0.5) * E;
    return s ? `M${o - l} ${c - l}h${2 * l}v${2 * l}h${-2 * l}z` : `M${o - l} ${c}a${l} ${l} 0 1 0 ${2 * l} 0a${l} ${l} 0 1 0 ${-2 * l} 0`;
  }).join("");
}
function ja(e, t, n, l, s = () => !0) {
  const i = [], r = [], o = [];
  for (let c = 0; c < e; c += 1)
    for (let u = 0; u < t; u += 1) {
      if (!s(c, u)) continue;
      const h = Ba(n, c, u);
      h < l * 0.25 ? o.push([c, u]) : h < l ? r.push([c, u]) : i.push([c, u]);
    }
  return { base: i, lit: r, twinkle: o };
}
function Ae({ x: e, y: t, cols: n, rows: l, color: s, seed: i, density: r = 0.3, square: o, free: c, inside: u, title: h, state: m, onPointerEnter: b }) {
  const p = n * E, y = l * E, v = ja(n, l, i, c ? 0 : m === "active" ? 0.72 : r, u), $ = o ? 0 : Math.min(4, p / 2);
  return /* @__PURE__ */ d("g", { className: `dot-area${c ? " is-free" : ""}${m ? ` is-${m}` : ""}`, style: { color: s }, onPointerEnter: b, children: [
    h && /* @__PURE__ */ a("title", { children: h }),
    !u && /* @__PURE__ */ a("rect", { className: "dot-area-fill", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: $ }),
    /* @__PURE__ */ a("path", { className: "dot-area-base", d: ce(v.base, e, t, o ? 0.9 : 0.95, o) }),
    /* @__PURE__ */ a("path", { className: "dot-area-lit", d: ce(v.lit, e, t, o ? 1.3 : 1.35, o) }),
    /* @__PURE__ */ a(
      "path",
      {
        className: "dot-area-twinkle",
        d: ce(v.twinkle, e, t, o ? 1.3 : 1.35, o),
        style: { animationDelay: `${-((i * 0.73 + e * 0.011) % 3)}s` }
      }
    ),
    !u && /* @__PURE__ */ a("rect", { className: "dot-area-edge", x: e + 0.5, y: t + 0.5, width: p - 1, height: y - 1, rx: $ })
  ] });
}
const Ia = ({ segments: e, total: t, rows: n, format: l = String, active: s = null, onHover: i, className: r = "" }) => {
  const [{ width: o }, c] = ye(), { style: u } = wt(), h = u === "terminal", m = Math.floor(o / E), b = Pa(e.map((f) => f.size), t, m), p = m - b.reduce((f, k) => f + k, 0), y = Math.floor((o - m * E) / 2), v = n * E, $ = b.map((f, k) => b.slice(0, k).reduce((A, T) => A + T, 0));
  return /* @__PURE__ */ a("div", { className: `dot-matrix ${r}`, ref: c, style: { height: v }, children: m > 0 && /* @__PURE__ */ d(
    "svg",
    {
      width: o,
      height: v,
      role: "img",
      "aria-label": e.map((f) => `${f.name} ${l(f.size)}`).join(", "),
      onPointerLeave: i && (() => i(null)),
      children: [
        p > 0 && /* @__PURE__ */ a(
          Ae,
          {
            x: y + (m - p) * E,
            y: 0,
            cols: p,
            rows: n,
            color: "var(--text-primary)",
            seed: 0,
            square: h,
            free: !0,
            title: i ? void 0 : `Free ${l(t - e.reduce((f, k) => f + k.size, 0))}`,
            state: s ? "dim" : void 0,
            onPointerEnter: i && (() => i(null))
          }
        ),
        e.map((f, k) => {
          const A = y + $[k] * E, T = f.group || f.name;
          return b[k] > 0 && /* @__PURE__ */ a(
            Ae,
            {
              x: A,
              y: 0,
              cols: b[k],
              rows: n,
              color: f.color,
              seed: k + 1,
              square: h,
              title: i ? void 0 : `${f.name} ${l(f.size)}`,
              state: s == null ? void 0 : s === T ? "active" : "dim",
              onPointerEnter: i && (() => i(T))
            },
            f.name
          );
        })
      ]
    }
  ) });
}, Ga = 64, Va = ({ segments: e, total: t, height: n, format: l, active: s = null, onHover: i }) => {
  const [{ width: r }, o] = ye(), c = Math.max(0, t - e.reduce((h, m) => h + m.size, 0)), u = n >= 36;
  return /* @__PURE__ */ d(
    "div",
    {
      className: "solid-bar",
      ref: o,
      style: { height: n },
      role: "img",
      "aria-label": e.map((h) => `${h.name} ${l(h.size)}`).join(", "),
      onPointerLeave: i && (() => i(null)),
      children: [
        e.map((h) => {
          const m = h.group || h.name, b = s == null ? "" : s === m ? " is-active" : " is-dim";
          return /* @__PURE__ */ a(
            "span",
            {
              className: `solid-bar-segment${b}`,
              style: { "--cat": h.color, flexGrow: h.size },
              title: i ? void 0 : `${h.name} ${l(h.size)}`,
              onPointerEnter: i && (() => i(m)),
              children: u && r * h.size / t >= Ga && /* @__PURE__ */ d(N, { children: [
                /* @__PURE__ */ a("b", { children: h.name }),
                /* @__PURE__ */ a("small", { children: l(h.size) })
              ] })
            },
            h.name
          );
        }),
        c > 0 && /* @__PURE__ */ a(
          "span",
          {
            className: `solid-bar-free${s ? " is-dim" : ""}`,
            style: { flexGrow: c },
            title: i ? void 0 : `Free ${l(c)}`,
            onPointerEnter: i && (() => i(null))
          }
        )
      ]
    }
  );
}, Wa = ({ variant: e, segments: t, total: n, rows: l, height: s, format: i, active: r, onHover: o }) => e === "solid" ? /* @__PURE__ */ a(Va, { segments: t, total: n, height: s, format: i, active: r, onHover: o }) : /* @__PURE__ */ a(Ia, { segments: t, total: n, rows: l, format: i, active: r, onHover: o }), Ha = 60 * 1e3, st = ["prometheus", "homeassistant"];
function Ka(e, t) {
  const n = st.includes(t) && e !== void 0, { data: l, loading: s, error: i } = j(
    () => P("storage", { card_id: e }),
    { interval: Ha, backgroundInterval: ve, enabled: n, key: `${e}|${t}` }
  );
  return { volume: l, loading: n && s && !l, error: n ? i : null };
}
function qa(e) {
  const [t, n] = S({ options: null, status: "idle" });
  return U(() => {
    let l = !0;
    return n((s) => s.options ? s : { options: null, status: "loading" }), P("storage", { endpoint: "options" }).then((s) => l && n({ options: s, status: "ready" })).catch(() => l && n({ options: null, status: "error" })), () => {
      l = !1;
    };
  }, [e]), t;
}
const Ya = "linear-gradient(180deg, #8e9bff, #5a5ce6)", Za = { half: 6, 1: 10, 2: 14, 3: 16 }, Qa = { half: 14, 1: 24, 2: 44, 3: 44 }, Ja = 1560, ze = { 1: [4, 1], 2: [4, 2], 3: [3, 3] }, Xa = ({ item: e }) => /* @__PURE__ */ d("span", { className: "storage-hover-sub", style: { "--cat": e.color }, children: [
  /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
  /* @__PURE__ */ a("b", { children: e.name }),
  /* @__PURE__ */ a("span", { children: V(e.size) }),
  /* @__PURE__ */ a("span", { className: "storage-hover-note", children: e.description || `${lt(e.share)} of the disk` })
] }), en = ({ config: e }) => {
  const [t, n] = S(
    /** @type {string|null} */
    null
  ), [{ width: l }, s] = ye(), i = st.includes(e.source), { volume: r, loading: o, error: c } = Ka(e.id, e.source), u = Da(i ? r : void 0), h = za(e), m = Ta.includes(e.bar) ? e.bar : "dots", b = h === "half", [p, y] = ze[h] || ze[1], v = Ua(l, y), $ = p * v, f = Ke(), k = xa(u.updated, e.staleAfter ?? Ja, f), A = `${V(u.used)} of ${V(u.total)} used`, T = b ? u.categories : Ra(u.categories, $), le = Object.fromEntries(T.flatMap((C) => (C.members || [C.name]).map((ft) => [ft, C.name]))), se = u.categories.map((C) => ({ ...C, group: le[C.name] })), g = T.find((C) => C.name === t), z = i && !r, ie = z ? o ? "Loading…" : "No data" : g ? /* @__PURE__ */ a(Xa, { item: g }) : k ? /* @__PURE__ */ a(Ma, { updated: u.updated, now: f }) : A;
  return /* @__PURE__ */ a(
    K,
    {
      className: `storage-card storage-twotone storage-${m} size-${h}${t ? " has-active" : ""}`,
      title: e.title || "Storage",
      subtitle: ie,
      icon: e.icon || "lu-HardDrive",
      iconBackground: e.iconBackground || Ya,
      iconColor: e.iconColor || "#fff",
      actions: z ? null : /* @__PURE__ */ d("span", { className: "storage-percent", children: [
        u.percent,
        /* @__PURE__ */ a("small", { children: "%" })
      ] }),
      children: z ? /* @__PURE__ */ a(R, { message: o ? "Loading…" : `Couldn't load the storage${c ? `: ${c}` : ""}` }) : /* @__PURE__ */ d(N, { children: [
        /* @__PURE__ */ a(
          Wa,
          {
            variant: m,
            segments: se,
            total: u.total,
            rows: Za[h],
            height: Qa[h],
            format: V,
            active: t,
            onHover: n
          }
        ),
        b ? /* @__PURE__ */ d("p", { className: "storage-caption", children: [
          /* @__PURE__ */ d("span", { children: [
            V(u.free),
            " free"
          ] }),
          /* @__PURE__ */ d("span", { children: [
            Ea(u.categories)?.name,
            " is largest"
          ] })
        ] }) : /* @__PURE__ */ a("ul", { ref: s, className: "storage-list", style: { "--list-cols": v }, onPointerLeave: () => n(null), children: T.map((C) => /* @__PURE__ */ d(
          "li",
          {
            style: { "--cat": C.color },
            className: t === C.name ? "is-active" : void 0,
            tabIndex: 0,
            onPointerEnter: () => n(C.name),
            onFocus: () => n(C.name),
            onBlur: () => n(null),
            children: [
              /* @__PURE__ */ a("span", { className: "storage-list-dot" }),
              /* @__PURE__ */ a("span", { className: "storage-list-name", children: C.name }),
              /* @__PURE__ */ a("span", { className: "storage-list-share", children: lt(C.share) }),
              /* @__PURE__ */ a("span", { className: "storage-list-size", children: V(C.size) })
            ]
          },
          C.name
        )) })
      ] })
    }
  );
}, tn = [{ value: "dots", label: "Dots" }, { value: "solid", label: "Solid" }], an = [
  { value: "prometheus", label: "Prometheus" },
  { value: "homeassistant", label: "Home Assistant" }
], nn = [{ value: "entity", label: "From an entity" }, { value: "fixed", label: "Fixed size" }], ln = ["blue", "orange", "green", "purple", "teal", "pink", "yellow", "red", "indigo", "cyan", "gray"], pe = ["sensor"], sn = /^[a-z_]+\.[\w-]+$/, rn = (e) => e.charAt(0).toUpperCase() + e.slice(1), it = (e) => (Array.isArray(e) ? e : [e]).flatMap((t) => typeof t == "string" ? t.split(",") : []).map((t) => t.trim()).filter((t) => sn.test(t)), J = ({ label: e, value: t, options: n, onChange: l, none: s, hint: i }) => {
  const r = yt(), o = n.map((c) => typeof c == "string" ? { value: c, label: c } : c);
  return t && !o.some((c) => c.value === t) && o.unshift({ value: t, label: `${t} (not found)` }), /* @__PURE__ */ a($t, { label: e, hint: i, htmlFor: r, children: /* @__PURE__ */ d("select", { id: r, className: "editor-input", value: t ?? "", onChange: (c) => l(c.target.value || void 0), children: [
    (s !== void 0 || !t) && /* @__PURE__ */ a("option", { value: "", children: s ?? "Choose…" }),
    o.map((c) => /* @__PURE__ */ a("option", { value: c.value, children: c.label }, c.value))
  ] }) });
}, De = ({ label: e, value: t, onChange: n, placeholder: l, hint: s }) => {
  const i = it(t);
  return i.length > 1 ? /* @__PURE__ */ a(qe, { label: e, value: i, domains: pe, hint: s, onChange: (r) => n(r.length > 1 ? r : r[0]) }) : /* @__PURE__ */ a(me, { label: e, value: i[0], domains: pe, placeholder: l, hint: s, onChange: n });
}, on = ({ config: e, set: t, update: n }) => {
  const { options: l, status: s } = qa(!0);
  if (!l)
    return /* @__PURE__ */ d(N, { children: [
      s === "loading" && /* @__PURE__ */ a("p", { className: "editor-hint", children: "Loading pools and filesystems from Prometheus…" }),
      s === "error" && /* @__PURE__ */ a("p", { className: "editor-hint", children: "Couldn’t load the pools and filesystems from Prometheus. Type them instead." }),
      /* @__PURE__ */ a(w, { label: "ZFS pool", value: e.pool, onChange: t("pool"), placeholder: "tank", hint: "Reads the pool from the storage scanner's metrics." }),
      /* @__PURE__ */ a(w, { label: "Filesystem target", value: e.target, onChange: t("target"), placeholder: "docker-node-01", hint: "Or a guest's filesystem, when no pool is set." }),
      /* @__PURE__ */ a(w, { label: "Mount", value: e.mount, onChange: t("mount"), placeholder: "/" })
    ] });
  const i = l.targets.find((r) => r.target === e.target)?.mounts ?? [];
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ a(
      J,
      {
        label: "ZFS pool",
        value: e.pool,
        options: l.pools,
        none: "None",
        onChange: t("pool"),
        hint: "Reads the pool from the storage scanner's metrics."
      }
    ),
    !e.pool && /* @__PURE__ */ d(N, { children: [
      /* @__PURE__ */ a(
        J,
        {
          label: "Filesystem target",
          value: e.target,
          options: l.targets.map((r) => r.target),
          none: "None",
          onChange: (r) => n({ target: r, mount: void 0 }),
          hint: "Or a guest's filesystem, when no pool is set."
        }
      ),
      e.target && /* @__PURE__ */ a(
        J,
        {
          label: "Mount",
          value: e.mount ?? (i.includes("/") ? "/" : void 0),
          options: i,
          onChange: (r) => t("mount")(r === "/" ? void 0 : r)
        }
      )
    ] })
  ] });
}, cn = ({ items: e, onChange: t }) => {
  const [n, l] = S(
    /** @type {number|null} */
    null
  ), s = (o, c) => t(e.map((u, h) => {
    if (h !== o) return u;
    const m = "entities" in c ? B(u, ["entity"], void 0) : u || {};
    return Object.entries(c).reduce((b, [p, y]) => B(b, [p], y), m);
  })), i = (o, c) => {
    const u = o + c, h = [...e];
    [h[o], h[u]] = [h[u], h[o]], t(h), n === o ? l(u) : n === u && l(o);
  }, r = (o) => {
    t(e.filter((c, u) => u !== o)), n === o ? l(null) : n !== null && n > o && l(n - 1);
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
      e.map((o, c) => {
        const u = it(o?.entities ?? o?.entity), h = o?.name || `New category ${c + 1}`, m = n === c;
        return /* @__PURE__ */ d("div", { className: `editor-item${m ? " open" : ""}`, children: [
          /* @__PURE__ */ d("div", { className: "editor-item-head", children: [
            /* @__PURE__ */ d("button", { type: "button", className: "button-reset editor-item-toggle", "aria-expanded": m, onClick: () => l(m ? null : c), children: [
              /* @__PURE__ */ a("span", { className: "editor-item-number", "aria-hidden": "true", children: c + 1 }),
              /* @__PURE__ */ d("span", { className: "editor-item-text", children: [
                /* @__PURE__ */ a("span", { className: `editor-item-title${o?.name ? "" : " empty"}`, children: h }),
                u.length > 0 && /* @__PURE__ */ a("span", { className: "editor-item-detail", children: u.length === 1 ? u[0] : `${u.length} entities` })
              ] }),
              /* @__PURE__ */ a(It, { className: "editor-item-chevron", size: 18, "aria-hidden": "true" })
            ] }),
            /* @__PURE__ */ d("div", { className: "editor-item-actions", children: [
              /* @__PURE__ */ a("button", { type: "button", className: "button-reset editor-item-action", "aria-label": `Move ${h} up`, disabled: c === 0, onClick: () => i(c, -1), children: /* @__PURE__ */ a(Ut, { size: 16, "aria-hidden": "true" }) }),
              /* @__PURE__ */ a("button", { type: "button", className: "button-reset editor-item-action", "aria-label": `Move ${h} down`, disabled: c === e.length - 1, onClick: () => i(c, 1), children: /* @__PURE__ */ a(xt, { size: 16, "aria-hidden": "true" }) }),
              /* @__PURE__ */ a("button", { type: "button", className: "button-reset editor-item-action destructive", "aria-label": `Remove ${h}`, onClick: () => r(c), children: /* @__PURE__ */ a(ua, { size: 16, "aria-hidden": "true" }) })
            ] })
          ] }),
          m && /* @__PURE__ */ d("div", { className: "editor-item-fields", children: [
            /* @__PURE__ */ a(w, { label: "Name", value: o?.name, placeholder: "Media", onChange: (b) => s(c, { name: b }) }),
            /* @__PURE__ */ a(
              qe,
              {
                label: "Entities",
                value: u,
                domains: pe,
                hint: "Their sizes are added up.",
                onChange: (b) => s(c, { entities: b.length ? b : void 0 })
              }
            ),
            /* @__PURE__ */ a(
              J,
              {
                label: "Color",
                value: o?.color,
                none: "Automatic",
                options: ln.map((b) => ({ value: b, label: rn(b) })),
                onChange: (b) => s(c, { color: b })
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
            t([...e, {}]), l(e.length);
          },
          children: [
            /* @__PURE__ */ a(aa, { size: 16, "aria-hidden": "true" }),
            "Add category"
          ]
        }
      )
    ] })
  ] });
}, dn = ({ config: e, onChange: t }) => {
  const n = (o) => (c) => t(B(e, [o], c)), l = (o) => t(Object.entries(o).reduce((c, [u, h]) => B(c, [u], h), e)), [s, i] = S(typeof e.total == "number" ? "fixed" : "entity"), r = (o) => {
    i(o), o === "fixed" != (typeof e.total == "number") && n("total")(void 0);
  };
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ d(L, { title: "Card", children: [
      /* @__PURE__ */ a(w, { label: "Title", value: e.title, onChange: n("title"), placeholder: "Storage" }),
      /* @__PURE__ */ a(
        Y,
        {
          label: "Bar",
          value: e.bar === "solid" ? "solid" : "dots",
          options: tn,
          onChange: n("bar"),
          hint: "A matrix of dots, or flat blocks like the Graph card's bars."
        }
      )
    ] }),
    /* @__PURE__ */ d(L, { title: "Data", description: "Where the sizes come from. Until one is picked, the card shows sample data.", children: [
      /* @__PURE__ */ a(Y, { label: "Source", value: e.source, options: an, onChange: n("source") }),
      e.source === "prometheus" && /* @__PURE__ */ a(on, { config: e, set: n, update: l }),
      e.source === "homeassistant" && /* @__PURE__ */ d(N, { children: [
        /* @__PURE__ */ a(Y, { label: "Total", value: s, options: nn, onChange: r }),
        s === "fixed" ? /* @__PURE__ */ a(he, { label: "Size in GB", value: e.total, min: 0, placeholder: "4000", onChange: n("total") }) : /* @__PURE__ */ a(
          De,
          {
            label: "Size entity",
            value: e.total,
            placeholder: "sensor.nas_size",
            onChange: n("total"),
            hint: "An entity with the volume's size."
          }
        ),
        /* @__PURE__ */ a(
          De,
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
    e.source === "homeassistant" && /* @__PURE__ */ a(cn, { items: Array.isArray(e.categories) ? e.categories : [], onChange: n("categories") })
  ] });
}, X = ["cpu", "ram", "storage", "network", "temp"], un = 70, rt = 85;
function ot(e) {
  const t = Array.isArray(e?.sensors) ? e.sensors : Array.isArray(e?.data?.sensors) ? e.data.sensors : X;
  return X.filter((n) => t.includes(n));
}
function hn(e) {
  return Number.isFinite(e) ? e < 3600 ? `Up ${Math.max(1, Math.round(e / 60))} min` : e < 2 * 86400 ? `Up ${Math.round(e / 3600)} h` : `Up ${Math.floor(e / 86400)} days` : null;
}
function Pe(e) {
  const t = Number.isFinite(e) && e > 0 ? e : 0, [n, l] = t >= 1024 ** 2 ? [t / 1024 ** 2, "MB/s"] : t >= 1024 ? [t / 1024, "KB/s"] : [t, "B/s"];
  return `${n < 10 && l === "MB/s" ? n.toFixed(1) : Math.round(n)} ${l}`;
}
function mn(e, t) {
  if (!e) return [];
  const n = e.info?.hostname || "Server", l = [], s = e.temp?.[e.temp.length - 1];
  t.includes("temp") && Number.isFinite(s) && s >= rt && l.push({ level: "alert", title: `${n} is running hot (${Math.round(s)} °C)` });
  const { used: i, total: r } = e.storage || {};
  return t.includes("storage") && r > 0 && Ct(i / r * 100) === "high" && l.push({ level: "alert", title: `${n} storage is ${Math.round(i / r * 100)} % full` }), l;
}
const pn = 15 * 1e3;
function bn(e, t) {
  const n = !!t && e !== void 0, { data: l, loading: s, error: i } = j(
    () => P("promstats", { card_id: e }),
    { interval: pn, backgroundInterval: ve, enabled: n, key: `${e}|${t}` }
  );
  return { stats: l, loading: n && s && !l, error: n ? i : null };
}
const ee = ({ title: e, iconName: t, value: n, tone: l = "", children: s }) => /* @__PURE__ */ d("div", { className: "promstats-row", children: [
  /* @__PURE__ */ d("div", { className: "promstats-row-head", children: [
    /* @__PURE__ */ a(M, { icon: t, size: 16, className: "promstats-row-icon" }),
    /* @__PURE__ */ a("span", { className: "promstats-title", children: e }),
    /* @__PURE__ */ a("span", { className: `promstats-value ${l}`.trim(), children: n })
  ] }),
  s
] }), de = ({ title: e, iconName: t, value: n, max: l, label: s }) => {
  const i = Number.isFinite(n) && l > 0, r = i ? n / l * 100 : 0;
  return /* @__PURE__ */ a(ee, { title: e, iconName: t, value: i ? s || `${Math.round(r)}%` : "No data", children: /* @__PURE__ */ a(_t, { percent: r, label: e }) });
}, gn = ({ network: e }) => /* @__PURE__ */ a(
  ee,
  {
    title: "Network",
    iconName: "lu-Network",
    value: /* @__PURE__ */ d("span", { className: "promstats-network", children: [
      /* @__PURE__ */ a(M, { icon: "lu-ArrowDown", size: 13 }),
      " ",
      Pe(e?.in),
      /* @__PURE__ */ a(M, { icon: "lu-ArrowUp", size: 13 }),
      " ",
      Pe(e?.out)
    ] })
  }
), fn = ({ data: e }) => {
  if (!e.length) return /* @__PURE__ */ a(ee, { title: "Temperature", iconName: "lu-Thermometer", value: "No data" });
  const t = e[e.length - 1], n = Math.max(...e, 60), l = Math.min(...e, 30), s = t >= rt ? "high" : t >= un ? "warn" : "";
  return /* @__PURE__ */ a(ee, { title: "Temperature", iconName: "lu-Thermometer", value: `${t}°C`, tone: s, children: /* @__PURE__ */ a("div", { className: "promstats-history", "aria-hidden": "true", children: e.map((i, r) => /* @__PURE__ */ a("div", { style: { height: `${Math.max(10, (i - l) / (n - l || 1) * 100)}%` } }, r)) }) });
}, yn = ({ config: e }) => {
  const { stats: t, loading: n, error: l } = bn(e.id, e.instance), s = ot(e);
  We(mn(t, s));
  const i = t?.info?.hostname || e.name || e.instance || "Server", r = e.instance ? t ? hn(t.uptime) || "Online" : n ? "Loading…" : "No data" : "No host";
  let o;
  return e.instance ? t ? o = /* @__PURE__ */ d("div", { className: "promstats-grid", children: [
    s.includes("cpu") && /* @__PURE__ */ a(de, { title: "CPU Load", iconName: "lu-Cpu", value: t.cpu, max: 100 }),
    s.includes("ram") && /* @__PURE__ */ a(
      de,
      {
        title: "RAM Usage",
        iconName: "lu-MemoryStick",
        value: t.ram?.used,
        max: t.ram?.total,
        label: t.ram && $e(t.ram.used, t.ram.total)
      }
    ),
    s.includes("storage") && /* @__PURE__ */ a(
      de,
      {
        title: "Storage",
        iconName: "lu-HardDrive",
        value: t.storage?.used,
        max: t.storage?.total,
        label: t.storage && $e(t.storage.used, t.storage.total)
      }
    ),
    s.includes("network") && /* @__PURE__ */ a(gn, { network: t.network }),
    s.includes("temp") && /* @__PURE__ */ a(fn, { data: t.temp || [] })
  ] }) : o = /* @__PURE__ */ a(R, { message: n ? "Loading…" : `Couldn't load the server${l ? `: ${l}` : ""}` }) : o = /* @__PURE__ */ a(R, { message: "Choose a host (its Prometheus instance) in the card settings." }), /* @__PURE__ */ a(
    K,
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
}, vn = { cpu: "CPU load", ram: "RAM usage", storage: "Storage", network: "Network", temp: "Temperature" }, Nn = ({ config: e, onChange: t }) => {
  const n = (i) => (r) => t(B(e, [i], r)), l = ot(e), s = (i) => (r) => {
    const o = X.filter((b) => b === i ? r : l.includes(b)), { data: c, ...u } = e, { sensors: h, ...m } = c || {};
    t({ ...u, ...Object.keys(m).length ? { data: m } : {}, sensors: o });
  };
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ d(L, { title: "Host", description: "Read from Prometheus' node exporter metrics.", children: [
      /* @__PURE__ */ a(
        w,
        {
          label: "Instance",
          value: e.instance,
          onChange: n("instance"),
          placeholder: "docker-node-01",
          hint: "The host's instance label in Prometheus."
        }
      ),
      /* @__PURE__ */ a(w, { label: "Name", value: e.name, onChange: n("name"), placeholder: "Defaults to the instance" }),
      /* @__PURE__ */ a(w, { label: "Mount", value: e.mount, onChange: n("mount"), placeholder: "/", hint: "The filesystem the storage row shows." }),
      /* @__PURE__ */ a(
        w,
        {
          label: "Interfaces",
          value: e.interfaces,
          onChange: n("interfaces"),
          placeholder: "eth0|enp3s0",
          hint: "Optional. A regex of the network interfaces to add up; by default all but loopback, bridges and virtual ones."
        }
      )
    ] }),
    /* @__PURE__ */ a(L, { title: "Rows", children: X.map((i) => /* @__PURE__ */ a(St, { label: vn[i], checked: l.includes(i), onChange: s(i) }, i)) })
  ] });
}, kn = {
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
}, Re = ["var(--system-orange)", "var(--system-purple)", "var(--system-teal)", "var(--system-pink)", "var(--system-green)", "var(--system-blue)"];
function Ne(e) {
  const t = String(e?.status || "").toLowerCase(), [n, l] = kn[t] || wn[e?.state] || [e?.status || e?.state || "Unknown", "warn"];
  return t === "df1" ? { text: `${n} · 2 cycles left`, level: l } : t === "df2" ? { text: `${n} · 1 cycle left`, level: l } : { text: n, level: l };
}
const ke = (e) => Ne(e).level === "busy", we = (e) => e == null ? "" : e >= 90 ? "bad" : e >= 70 ? "warn" : "", ct = (e) => e == null ? "" : e <= 20 ? "bad" : e <= 40 ? "warn" : "", $n = (e) => (e || []).map((t, n) => ({ ...t, color: t.color || Re[n % Re.length] }));
function O(e, t = "") {
  if (e == null || !Number.isFinite(e)) return "–";
  const n = e.toLocaleString(void 0, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return t ? `${n} ${t}` : n;
}
function D(e) {
  const t = new Date(typeof e == "string" ? Date.parse(e) : e ?? NaN);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleTimeString(void 0, { hour: "2-digit", minute: "2-digit" });
}
function Cn(e) {
  const t = (e || []).filter((n) => n.weight !== null && n.weight !== void 0);
  return t.length === 0 ? null : t.reduce((n, l) => (Date.parse(l.weighed_at) || 0) > (Date.parse(n.weighed_at) || 0) ? l : n);
}
function dt(e) {
  const t = (e || []).filter((n) => n.visits !== null && n.visits !== void 0);
  return t.length ? t.reduce((n, l) => n + l.visits, 0) : null;
}
function _n(e) {
  let t = null;
  return (e?.cats || []).forEach((n) => (n.visits || []).forEach((l) => {
    (!t || l > t.time) && (t = { time: l, index: n.index });
  })), t;
}
function te(e) {
  const t = new Date(e);
  return (t.getHours() * 3600 + t.getMinutes() * 60 + t.getSeconds()) / 86400;
}
function ut(e) {
  return !Array.isArray(e) || e.length < 2 ? null : e[e.length - 1].v - e[0].v;
}
function ht(e, t = "") {
  return e === null || !Number.isFinite(e) ? "" : `${e < 0 ? "−" : "+"}${O(Math.abs(e), t)}`;
}
const Sn = ({ cats: e, history: t, now: n }) => /* @__PURE__ */ d("div", { className: "lb-chart lb-today", children: [
  /* @__PURE__ */ a("div", { className: "lb-today-lanes", children: e.map((l) => {
    const s = t?.cats?.find((i) => i.index === l.index)?.visits || [];
    return /* @__PURE__ */ d("div", { className: "lb-lane", style: (
      /** @type {import('react').CSSProperties} */
      { "--cat": l.color }
    ), children: [
      /* @__PURE__ */ a("span", { className: "lb-lane-name", children: l.name }),
      /* @__PURE__ */ d("div", { className: "lb-lane-track", role: "img", "aria-label": `${l.name}: ${s.length ? s.map(D).join(", ") : "no visits yet"}`, children: [
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "25%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "50%" } }),
        /* @__PURE__ */ a("span", { className: "lb-grid", style: { left: "75%" } }),
        s.map((i, r) => /* @__PURE__ */ a("span", { className: "lb-lane-visit", style: { left: `${te(i) * 100}%` }, children: /* @__PURE__ */ a("span", { className: "lb-lane-time", children: D(i) }) }, `${i}-${r}`)),
        /* @__PURE__ */ a("span", { className: "lb-now", style: { left: `${te(n) * 100}%` } })
      ] })
    ] }, l.index);
  }) }),
  /* @__PURE__ */ d("div", { className: "lb-axis lb-chart-axis", "aria-hidden": "true", children: [
    /* @__PURE__ */ a("span", { children: "00" }),
    /* @__PURE__ */ a("span", { children: "06" }),
    /* @__PURE__ */ a("span", { children: "12" }),
    /* @__PURE__ */ a("span", { children: "18" }),
    /* @__PURE__ */ a("span", { children: "24" })
  ] })
] }), Mn = ({ cats: e, history: t }) => {
  const n = t?.start ?? null, l = e.map((o) => t?.cats?.find((c) => c.index === o.index)?.days || Array(7).fill(0)), s = Array.from({ length: 7 }, (o, c) => l.reduce((u, h) => u + (h[c] || 0), 0)), i = Math.max(4, ...s), r = (o) => {
    if (o === 6) return "Today";
    if (n === null) return "";
    const c = new Date(n);
    return c.setDate(c.getDate() + o), c.toLocaleDateString(void 0, { weekday: "short" });
  };
  return /* @__PURE__ */ a("div", { className: "lb-chart lb-week", role: "img", "aria-label": `Visits per day: ${s.map((o, c) => `${r(c)} ${o}`).join(", ")}`, children: s.map((o, c) => /* @__PURE__ */ d("div", { className: "lb-day", children: [
    /* @__PURE__ */ d("div", { className: "lb-day-bar", children: [
      /* @__PURE__ */ a("b", { className: "lb-day-total", children: o }),
      e.map((u, h) => {
        const m = l[h][c] || 0;
        return m > 0 && /* @__PURE__ */ a("span", { className: "lb-day-part", style: { height: `${m / i * 100}%`, background: u.color } }, u.index);
      })
    ] }),
    /* @__PURE__ */ a("span", { className: "lb-day-name", children: r(c) })
  ] }, c)) });
}, Tn = ({ cats: e, history: t }) => /* @__PURE__ */ a("div", { className: "lb-chart lb-weight", children: e.map((n) => {
  const l = t?.cats?.find((p) => p.index === n.index)?.points || [], s = ut(l), i = l.map((p) => p.v), r = i.length ? Math.min(...i) : 0, o = i.length ? Math.max(...i) : 1, c = Math.max((o - r) * 0.15, 0.05), u = l[0]?.t ?? 0, h = l[l.length - 1]?.t ?? 1, m = (p) => h > u ? (p - u) / (h - u) * 100 : 50, b = (p) => 100 - (p - (r - c)) / (o - r + c * 2) * 100;
  return /* @__PURE__ */ d("div", { className: "lb-weight-cat", style: (
    /** @type {import('react').CSSProperties} */
    { "--cat": n.color }
  ), children: [
    /* @__PURE__ */ d("div", { className: "lb-weight-head", children: [
      /* @__PURE__ */ a("b", { children: n.name }),
      /* @__PURE__ */ d("span", { children: [
        O(n.weight ?? i[i.length - 1] ?? null, n.weight_unit),
        s !== null && ` · ${ht(s, n.weight_unit)} in 30 days`
      ] })
    ] }),
    l.length > 1 ? /* @__PURE__ */ d("div", { className: "lb-weight-plot", children: [
      /* @__PURE__ */ d("span", { className: "lb-weight-scale", "aria-hidden": "true", children: [
        /* @__PURE__ */ a("span", { style: { top: `${b(o)}%` }, children: O(o) }),
        o !== r && /* @__PURE__ */ a("span", { style: { top: `${b(r)}%` }, children: O(r) })
      ] }),
      /* @__PURE__ */ a("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", role: "img", "aria-label": `${n.name}'s weight over 30 days, from ${O(l[0].v, n.weight_unit)} to ${O(l[l.length - 1].v, n.weight_unit)}`, children: /* @__PURE__ */ a("polyline", { points: l.map((p) => `${m(p.t).toFixed(2)},${b(p.v).toFixed(2)}`).join(" "), vectorEffect: "non-scaling-stroke" }) })
    ] }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: t ? "No weights in the last 30 days" : "Loading…" })
  ] }, n.index);
}) }), Ln = 5e3, An = { today: 6e4, week: 5 * 6e4, weight: 10 * 6e4 }, zn = 800, Dn = 4e3;
function Pn(e, t) {
  const { data: n, loading: l, error: s, updatedAt: i, refresh: r } = j(
    () => P("litterbox", { endpoint: "litterbox", card_id: e }),
    { interval: Ln, backgroundInterval: Ve, enabled: t && e !== void 0, key: String(e) }
  ), [o, c] = S(
    /** @type {Object|null} */
    null
  ), u = W(
    /** @type {ReturnType<typeof setTimeout>|undefined} */
    void 0
  );
  U(() => () => clearTimeout(u.current), []);
  let h = n || null;
  if (h && o && o.until > i) {
    const { until: p, ...y } = o;
    h = {
      ...h,
      ...y,
      clean_delay: y.clean_delay !== void 0 && h.clean_delay ? { ...h.clean_delay, value: y.clean_delay } : h.clean_delay,
      globe_light: y.globe_light !== void 0 && h.globe_light ? { ...h.globe_light, value: y.globe_light } : h.globe_light
    };
  }
  const m = Ge(async (p, y = {}, v = null) => {
    v && c(($) => ({ ...$?.until > Date.now() ? $ : {}, ...v, until: Date.now() + Dn }));
    try {
      await P("litterbox", { endpoint: "litterbox_action", card_id: e, action: p, ...y }), clearTimeout(u.current), u.current = setTimeout(r, zn);
    } catch ($) {
      console.error(`Litter box ${p}:`, $), c(null);
    }
  }, [e, r]);
  return { box: h, loading: l && !n, error: n ? null : s, run: {
    clean: () => m("clean", {}, { status: "ccp" }),
    reset: () => m("reset"),
    setCleanDelay: (p) => m("set_clean_delay", { value: p }, { clean_delay: p }),
    setGlobeLight: (p) => m("set_globe_light", { value: p }, { globe_light: p }),
    setPanelLock: (p) => m("set_panel_lock", { value: p }, { panel_lock: p })
  } };
}
function be(e, t, n) {
  const { data: l, loading: s, error: i } = j(
    () => P("litterbox", { endpoint: "litterbox_history", card_id: e, range: t }),
    { interval: An[t] || 6e4, enabled: n && e !== void 0, key: `${e}|${t}` }
  );
  return { history: l || null, loading: s && !l, error: l ? null : i };
}
const Rn = 4e3, En = [["today", "Today"], ["week", "7 days"], ["weight", "Weight"]], Bn = {
  today: "From each cat's visits-today sensor.",
  week: "Visits per day, stacked by cat.",
  weight: "Weight per cat as the robot measured it."
}, G = (e) => e.stopPropagation(), F = ({ icon: e, name: t, children: n }) => /* @__PURE__ */ d("div", { className: "lb-set-row", children: [
  e,
  /* @__PURE__ */ a("span", { className: "lb-set-name", children: t }),
  n
] }), Ee = ({ label: e, select: t, onChange: n, format: l = (s) => s }) => /* @__PURE__ */ a("div", { className: "lb-seg", role: "group", "aria-label": e, children: t.options.map((s) => /* @__PURE__ */ a("button", { type: "button", className: "button-reset", "aria-pressed": t.value === s, onClick: () => n(s), children: l(s) }, s)) }), Be = (e) => e && e.charAt(0).toUpperCase() + e.slice(1).replace(/_/g, " "), On = (e) => /^\d+$/.test(e) ? `${e} min` : e, xn = ({ box: e, cats: t, cardId: n, run: l, onClose: s }) => {
  const i = W(
    /** @type {HTMLDialogElement|null} */
    null
  ), r = W(
    /** @type {HTMLButtonElement|null} */
    null
  ), o = W(!1), [c, u] = S(t.length ? "today" : null), [h, m] = S(!1), [b, p] = S(() => Date.now()), { history: y } = be(n, c || "today", !!c), v = y?.range === c ? y : null, $ = be(n, "weight", t.length > 0).history, f = Ne(e), k = ke(e);
  U(() => {
    const g = setInterval(() => p(Date.now()), 6e4);
    return () => clearInterval(g);
  }, []), U(() => {
    if (!h) return;
    const g = setTimeout(() => m(!1), Rn);
    return () => clearTimeout(g);
  }, [h]), vt(() => {
    const g = i.current;
    if (!g) return;
    const z = (
      /** @type {HTMLElement|null} */
      document.activeElement
    );
    return g.open || (g.showModal ? g.showModal() : g.setAttribute("open", "")), r.current?.focus(), () => {
      g.open && g.close?.(), z?.focus?.();
    };
  }, []);
  const A = () => {
    if (!h) {
      m(!0);
      return;
    }
    m(!1), l.reset();
  }, T = [f.text, e.last_seen ? `last seen ${D(e.last_seen)}` : null].filter(Boolean).join(" · "), le = e.clean_delay || e.globe_light || e.panel_lock !== null || e.sleep, se = e.hopper || e.firmware || e.last_seen;
  return Mt(
    /* @__PURE__ */ a(
      "dialog",
      {
        ref: i,
        className: "lb-overlay",
        "aria-labelledby": "lb-dialog-title",
        onCancel: (g) => {
          g.preventDefault(), s();
        },
        onKeyDown: G,
        onPointerUp: G,
        onTouchStart: G,
        onTouchMove: G,
        onTouchEnd: G,
        onContextMenu: G,
        onPointerDown: (g) => {
          g.stopPropagation(), o.current = g.target === g.currentTarget;
        },
        onClick: (g) => {
          g.stopPropagation(), g.target === g.currentTarget && o.current && s(), o.current = !1;
        },
        children: /* @__PURE__ */ d("div", { className: `lb-panel${c ? "" : " single"}`, children: [
          /* @__PURE__ */ a("div", { className: "lb-grabber", "aria-hidden": "true" }),
          /* @__PURE__ */ d("header", { className: "lb-head", children: [
            /* @__PURE__ */ a("span", { className: "lb-head-icon", "aria-hidden": "true", children: /* @__PURE__ */ a(M, { icon: "mdi:cat", size: 22 }) }),
            /* @__PURE__ */ d("div", { className: "lb-head-titles", children: [
              /* @__PURE__ */ a("h2", { id: "lb-dialog-title", className: "lb-head-title", children: e.name }),
              /* @__PURE__ */ a("div", { className: "lb-head-sub", children: T })
            ] }),
            /* @__PURE__ */ a("button", { type: "button", ref: r, className: "button-reset lb-round", "aria-label": "Close", onClick: s, children: /* @__PURE__ */ a(ma, { size: 20, "aria-hidden": "true" }) })
          ] }),
          /* @__PURE__ */ d("div", { className: "lb-panes", children: [
            c && /* @__PURE__ */ d("div", { className: "lb-view-pane", children: [
              /* @__PURE__ */ a("div", { className: "lb-seg lb-tabs", role: "tablist", "aria-label": "History", children: En.map(([g, z]) => /* @__PURE__ */ a("button", { type: "button", role: "tab", className: "button-reset", "aria-selected": c === g, "aria-pressed": c === g, onClick: () => u(g), children: z }, g)) }),
              /* @__PURE__ */ d("div", { className: "lb-viewer", role: "tabpanel", children: [
                t.length > 1 && /* @__PURE__ */ a("div", { className: "lb-legend", children: t.map((g) => /* @__PURE__ */ a("span", { style: (
                  /** @type {import('react').CSSProperties} */
                  { "--cat": g.color }
                ), children: g.name }, g.index)) }),
                v ? c === "today" ? /* @__PURE__ */ a(Sn, { cats: t, history: v, now: b }) : c === "week" ? /* @__PURE__ */ a(Mn, { cats: t, history: v }) : /* @__PURE__ */ a(Tn, { cats: t, history: v }) : /* @__PURE__ */ a("div", { className: "lb-chart-empty", children: "Loading…" }),
                /* @__PURE__ */ a("div", { className: "lb-viewer-note", children: Bn[c] })
              ] })
            ] }),
            /* @__PURE__ */ d("div", { className: "lb-side", children: [
              /* @__PURE__ */ d("div", { className: "lb-side-scroll", children: [
                (e.waste !== null || e.litter !== null) && /* @__PURE__ */ d(N, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Levels" }),
                  e.waste !== null && /* @__PURE__ */ d("div", { className: `lb-part ${we(e.waste)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Waste drawer" }),
                    /* @__PURE__ */ d("span", { className: "lb-part-value", children: [
                      Math.round(e.waste),
                      "%",
                      e.waste >= 70 ? " · empty soon" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.waste}%` } }) })
                  ] }),
                  e.litter !== null && /* @__PURE__ */ d("div", { className: `lb-part ${ct(e.litter)}`, children: [
                    /* @__PURE__ */ a("span", { className: "lb-part-name", children: "Litter" }),
                    /* @__PURE__ */ d("span", { className: "lb-part-value", children: [
                      Math.round(e.litter),
                      "%",
                      e.litter <= 40 ? " · top up" : ""
                    ] }),
                    /* @__PURE__ */ a("div", { className: "lb-bar", children: /* @__PURE__ */ a("div", { style: { width: `${e.litter}%` } }) })
                  ] })
                ] }),
                t.length > 0 && /* @__PURE__ */ d(N, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Cats" }),
                  t.map((g) => {
                    const z = ut($?.cats?.find((ie) => ie.index === g.index)?.points);
                    return /* @__PURE__ */ d("div", { className: "lb-cat-line", style: (
                      /** @type {import('react').CSSProperties} */
                      { "--cat": g.color }
                    ), children: [
                      /* @__PURE__ */ a("i", { "aria-hidden": "true" }),
                      /* @__PURE__ */ a("b", { children: g.name }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-weight", children: O(g.weight, g.weight_unit) }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-sub", children: g.visits !== null ? `${g.visits} ${g.visits === 1 ? "visit" : "visits"} today` : "" }),
                      /* @__PURE__ */ a("span", { className: "lb-cat-change", children: z !== null ? `${ht(z, g.weight_unit)} / 30 d` : "" })
                    ] }, g.index);
                  })
                ] }),
                le && /* @__PURE__ */ d(N, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Settings" }),
                  e.clean_delay && e.clean_delay.options.length > 0 && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(Te, { size: 18, "aria-hidden": "true" }), name: "Clean after", children: /* @__PURE__ */ a(Ee, { label: "Clean after", select: e.clean_delay, onChange: l.setCleanDelay, format: On }) }),
                  e.globe_light && e.globe_light.options.length > 0 && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(et, { size: 18, "aria-hidden": "true" }), name: "Globe light", children: /* @__PURE__ */ a(Ee, { label: "Globe light", select: e.globe_light, onChange: l.setGlobeLight, format: Be }) }),
                  e.panel_lock !== null && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(qt, { size: 18, "aria-hidden": "true" }), name: "Panel lock", children: /* @__PURE__ */ a(
                    "button",
                    {
                      type: "button",
                      role: "switch",
                      className: "button-reset lb-switch-hit",
                      "aria-checked": e.panel_lock,
                      "aria-label": "Panel lock",
                      onClick: () => l.setPanelLock(!e.panel_lock),
                      children: /* @__PURE__ */ a("span", { className: "lb-switch" })
                    }
                  ) }),
                  e.sleep && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(Zt, { size: 18, "aria-hidden": "true" }), name: "Sleep mode", children: /* @__PURE__ */ d("span", { className: "lb-set-value", children: [
                    D(e.sleep.start),
                    " – ",
                    D(e.sleep.end)
                  ] }) })
                ] }),
                se && /* @__PURE__ */ d(N, { children: [
                  /* @__PURE__ */ a("div", { className: "lb-section", children: "Device" }),
                  e.hopper && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(ra, { size: 18, "aria-hidden": "true" }), name: "Hopper", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: Be(e.hopper) }) }),
                  e.firmware && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(Wt, { size: 18, "aria-hidden": "true" }), name: "Firmware", children: /* @__PURE__ */ a("span", { className: `lb-set-value${e.firmware.update ? " lb-update" : ""}`, children: e.firmware.update ? `Update to ${e.firmware.latest || "new version"}` : e.firmware.installed ? `${e.firmware.installed} · up to date` : "Up to date" }) }),
                  e.last_seen && /* @__PURE__ */ a(F, { icon: /* @__PURE__ */ a(Te, { size: 18, "aria-hidden": "true" }), name: "Last seen", children: /* @__PURE__ */ a("span", { className: "lb-set-value", children: D(e.last_seen) }) })
                ] })
              ] }),
              /* @__PURE__ */ a("div", { className: "lb-primary", children: /* @__PURE__ */ d("div", { className: `lb-actions${e.resettable ? "" : " single"}`, children: [
                /* @__PURE__ */ d("button", { type: "button", className: "button-reset lb-action accent", disabled: k || e.state === "unavailable", onClick: l.clean, children: [
                  /* @__PURE__ */ a(tt, { size: 18, "aria-hidden": "true" }),
                  k ? `${f.text}…` : "Clean now"
                ] }),
                e.resettable && /* @__PURE__ */ d("button", { type: "button", className: `button-reset lb-action${h ? " confirm" : ""}`, onClick: A, children: [
                  /* @__PURE__ */ a(la, { size: 18, "aria-hidden": "true" }),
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
}, Fn = ({ box: e, cats: t, today: n }) => {
  const l = dt(t), s = Cn(t), i = _n(n);
  return /* @__PURE__ */ d("div", { className: "lb-stats", children: [
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Visits today" }),
      /* @__PURE__ */ a("b", { children: l ?? "–" })
    ] }),
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: s && t.length > 1 ? `${s.name}'s weight` : "Cat weight" }),
      /* @__PURE__ */ d("b", { children: [
        s ? O(s.weight) : "–",
        s?.weight_unit && /* @__PURE__ */ a("small", { children: s.weight_unit })
      ] })
    ] }),
    /* @__PURE__ */ d("div", { children: [
      /* @__PURE__ */ a("span", { className: "lb-stat-name", children: "Last visit" }),
      /* @__PURE__ */ a("b", { children: i ? D(i.time) : e.last_seen && !t.length ? D(e.last_seen) : "–" })
    ] })
  ] });
}, Oe = ({ name: e, value: t, level: n }) => /* @__PURE__ */ d("div", { className: `lb-level ${n}`, children: [
  /* @__PURE__ */ d("div", { className: "lb-level-head", children: [
    /* @__PURE__ */ a("span", { children: e }),
    /* @__PURE__ */ a("b", { children: t === null ? "–" : `${Math.round(t)}%` })
  ] }),
  /* @__PURE__ */ a("div", { className: "lb-bar", role: "meter", "aria-label": e, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": t ?? void 0, children: /* @__PURE__ */ a("div", { style: { width: `${t ?? 0}%` } }) })
] }), Un = ({ box: e }) => {
  const t = [
    e.waste !== null && /* @__PURE__ */ a(Oe, { name: "Waste drawer", value: e.waste, level: we(e.waste) }, "waste"),
    e.litter !== null && /* @__PURE__ */ a(Oe, { name: "Litter", value: e.litter, level: ct(e.litter) }, "litter")
  ].filter(Boolean);
  return t.length ? /* @__PURE__ */ a("div", { className: "lb-levels", children: t }) : null;
}, jn = ({ cats: e, today: t, now: n }) => {
  const l = `${te(n) * 100}%`;
  return /* @__PURE__ */ d("div", { className: "lb-timelines", style: (
    /** @type {import('react').CSSProperties} */
    { "--rows": e.length }
  ), children: [
    /* @__PURE__ */ a("span", { className: "lb-timelines-title", children: "Today" }),
    e.map((s) => {
      const i = t?.cats?.find((r) => r.index === s.index)?.visits || [];
      return /* @__PURE__ */ d("div", { className: "lb-cat-row", style: (
        /** @type {import('react').CSSProperties} */
        { "--cat": s.color }
      ), children: [
        /* @__PURE__ */ a("b", { className: "lb-cat-name", children: s.name }),
        /* @__PURE__ */ d("div", { className: "lb-track", role: "img", "aria-label": `${s.name}: ${i.length ? i.map(D).join(", ") : "no visits yet"} today`, children: [
          i.map((r, o) => /* @__PURE__ */ a("span", { className: "lb-visit", style: { left: `${te(r) * 100}%` } }, `${r}-${o}`)),
          /* @__PURE__ */ a("span", { className: "lb-now", style: { left: l } })
        ] }),
        /* @__PURE__ */ a("span", { className: "lb-cat-count", children: s.visits !== null ? `${s.visits} ${s.visits === 1 ? "visit" : "visits"}` : "" })
      ] }, s.index);
    }),
    /* @__PURE__ */ d("div", { className: "lb-axis", "aria-hidden": "true", children: [
      /* @__PURE__ */ a("span", { children: "00" }),
      /* @__PURE__ */ a("span", { children: "06" }),
      /* @__PURE__ */ a("span", { children: "12" }),
      /* @__PURE__ */ a("span", { children: "18" }),
      /* @__PURE__ */ a("span", { children: "24" })
    ] })
  ] });
}, In = ({ box: e, onClean: t }) => {
  const n = ke(e);
  return /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      className: "button-reset two-tone-header-action lb-clean",
      "aria-label": "Clean now",
      title: "Clean now",
      disabled: n || e.state === "unavailable",
      onClick: t,
      children: /* @__PURE__ */ a(tt, { size: 19, "aria-hidden": "true" })
    }
  );
}, xe = "mdi:cat", Gn = "linear-gradient(180deg, #d58cf7, #9b3fd6)", Vn = { "": "var(--system-purple)", warn: "var(--system-orange)", bad: "var(--system-red)" }, Wn = ({ config: e }) => {
  const t = e.tileSize === "quarter" || e.tileSize === "half" ? e.tileSize : "full", { box: n, loading: l, error: s, run: i } = Pn(e.id, !!e.entity_id), r = $n(n?.cats), { history: o } = be(e.id, "today", !!n && r.some((f) => f.visits !== null) && t !== "quarter"), [c, u] = S(!1), [h, m] = S(() => Date.now());
  U(() => {
    if (t !== "full") return;
    const f = setInterval(() => m(Date.now()), 6e4);
    return () => clearInterval(f);
  }, [t]);
  const b = n ? Ne(n) : null, p = c && n && /* @__PURE__ */ a(xn, { box: n, cats: r, cardId: e.id, run: i, onClose: () => u(!1) });
  if (t === "quarter") {
    const f = e.title || n?.name || "Litter box", k = n ? we(n.waste) : "", A = n ? ke(n) : !1, T = n ? A || b.level === "bad" || n.waste === null ? b.text : `Drawer ${Math.round(n.waste)}%` : l ? "Loading…" : "Unavailable";
    return /* @__PURE__ */ d("div", { className: "ha-control-card litterbox-tile", children: [
      /* @__PURE__ */ d("div", { className: `ha-tile has-dialog ${A ? "on" : "off"}`, children: [
        /* @__PURE__ */ a(
          "button",
          {
            type: "button",
            className: "button-reset ha-tile-open",
            "aria-haspopup": "dialog",
            "aria-label": `${f}, ${T}. Show details`,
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
              { "--p": n?.waste ?? 0, "--c": Vn[k] }
            ),
            "aria-label": `${f}: clean now`,
            disabled: !n || A,
            onClick: i.clean,
            children: /* @__PURE__ */ a(M, { icon: e.icon || xe, size: 18 })
          }
        ),
        /* @__PURE__ */ d("div", { className: "ha-tile-content", children: [
          /* @__PURE__ */ a("div", { className: "ha-tile-name", title: f, children: f }),
          /* @__PURE__ */ a("div", { className: "ha-tile-state", children: T })
        ] })
      ] }),
      p
    ] });
  }
  let y;
  if (!e.entity_id) y = /* @__PURE__ */ a(R, { message: "Choose the litter box's vacuum entity in the card settings." });
  else if (!n) y = /* @__PURE__ */ a(R, { message: l ? "Loading…" : `Couldn't load the litter box${s ? `: ${s}` : ""}` });
  else {
    const f = t === "full" && r.some((k) => k.visits !== null);
    y = /* @__PURE__ */ d(N, { children: [
      /* @__PURE__ */ a(Fn, { box: n, cats: r, today: o }),
      /* @__PURE__ */ a(Un, { box: n }),
      f && /* @__PURE__ */ a(jn, { cats: r.filter((k) => k.visits !== null), today: o, now: h })
    ] });
  }
  const v = n ? dt(r) : null, $ = n ? [b.text, n.last_seen ? `last seen ${D(n.last_seen)}` : v !== null ? `${v} visits today` : null].filter(Boolean).join(" · ") : void 0;
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ a(
      K,
      {
        className: `litterbox-card size-${t} status-${b?.level || "none"}`,
        title: e.title || n?.name || "Litter box",
        subtitle: $,
        icon: e.icon || xe,
        iconBackground: e.iconBackground || Gn,
        iconColor: e.iconColor || "#fff",
        onHeaderClick: n ? () => u(!0) : void 0,
        headerLabel: n ? `${n.name} details` : void 0,
        actions: n && /* @__PURE__ */ a(In, { box: n, onClean: i.clean }),
        children: /* @__PURE__ */ a("div", { className: "lb-body", children: y })
      }
    ),
    p
  ] });
}, mt = [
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
], Hn = (e, t) => {
  const n = { ...e, entity_id: t }, l = /^vacuum\.(.+?)_litter_box$/.exec(t || "")?.[1];
  if (!l) return n;
  for (const { key: s, pattern: i } of mt)
    n[s] || (n[s] = i.replace("<p>", l));
  return n;
}, Kn = ({ config: e, onChange: t }) => {
  const n = (l) => (s) => t(B(e, [l], s));
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ d(L, { title: "Litter box", children: [
      /* @__PURE__ */ a(
        me,
        {
          label: "Vacuum entity",
          value: e.entity_id,
          onChange: (l) => t(Hn(e, l)),
          domains: ["vacuum"],
          placeholder: "vacuum.litter_robot_4_litter_box",
          clearable: !1,
          hint: "For a Litter-Robot, the other entities below are filled in for you."
        }
      ),
      /* @__PURE__ */ a(w, { label: "Name", value: e.name, onChange: n("name"), placeholder: "From Home Assistant" })
    ] }),
    /* @__PURE__ */ a(L, { title: "Entities", description: "Optional entities of the litter box. Those left empty are hidden.", children: mt.map(({ key: l, label: s, domains: i, pattern: r }) => /* @__PURE__ */ a(me, { label: s, domains: i, value: e[l], onChange: n(l), placeholder: r.replace("<p>", "litter_robot_4") }, l)) }),
    /* @__PURE__ */ a(
      fe,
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
}, x = {
  ok: { rank: 0, label: "OK", tone: "green" },
  unknown: { rank: 1, label: "Unknown", tone: "gray" },
  stale: { rank: 2, label: "Stale", tone: "orange" },
  warn: { rank: 2, label: "Filling up", tone: "orange" },
  failed: { rank: 3, label: "Failed", tone: "red" }
}, H = 3600, ae = 24 * H;
function qn(e) {
  return e < 60 ? "just now" : e < H ? `${Math.round(e / 60)} min ago` : e < 2 * ae ? `${Math.round(e / H)} h ago` : `${Math.round(e / ae)} d ago`;
}
function Yn(e) {
  return e < H ? `in ${Math.max(1, Math.round(e / 60))} min` : e < 2 * ae ? `in ${Math.round(e / H)} h` : `in ${Math.round(e / ae)} d`;
}
function q(e) {
  const t = ["B", "kB", "MB", "GB", "TB", "PB"];
  let n = Math.max(0, e), l = 0;
  for (; n >= 1e3 && l < t.length - 1; )
    n /= 1e3, l += 1;
  return `${n >= 10 || l === 0 ? Math.round(n) : n.toFixed(1)} ${t[l]}`;
}
function Zn(e, t) {
  const n = e.type || null, l = { name: e.name, kind: e.kind === "usage" ? "usage" : "age", icon: e.icon || null, type: n, section: e.section === "maintenance" ? "maintenance" : "backups", last: null }, s = (...u) => [n, ...u].filter(Boolean).join(" · ");
  if (e.error) return { ...l, state: "unknown", value: "–", detail: s(e.error) };
  if (e.kind === "usage") {
    if (!(e.total > 0) || e.used == null) return { ...l, state: "unknown", value: "–", detail: s("No data yet") };
    const u = e.used / e.total * 100, h = u > e.failAbove ? "failed" : u > e.warnAbove ? "warn" : "ok";
    return { ...l, state: h, percent: u, usage: `${q(e.used)} of ${q(e.total)} used`, value: `${Math.round(u)} %`, detail: s(`${q(e.total - e.used)} free of ${q(e.total)}`) };
  }
  const i = [];
  if (e.count != null && i.push(e.count === 1 ? "1 snapshot" : `${Math.round(e.count)} snapshots`), e.size != null && i.push(q(e.size)), e.next != null && e.next > t && i.push(`next ${Yn(e.next - t)}`), e.last == null)
    return { ...l, state: e.failed ? "failed" : "unknown", value: "–", detail: s(e.failed ? "Last run failed" : "No backup yet") };
  const r = Math.max(0, t - e.last), o = e.failed ? "failed" : r > e.staleAfter * H ? "stale" : "ok", c = e.failed ? ["Last run failed", ...i] : i;
  return { ...l, last: e.last, state: o, value: qn(r), detail: s(...c) };
}
function Qn(e, t, n = !1) {
  const l = (Array.isArray(e?.rows) ? e.rows : []).map((m) => Zn(m, t)), s = (m) => n ? [...m].sort((b, p) => x[p.state].rank - x[b.state].rank) : m, i = s(l.filter((m) => m.section === "backups")), r = s(l.filter((m) => m.section === "maintenance")), o = l.find((m) => m.kind === "usage") || null, c = Object.fromEntries(Object.keys(x).map((m) => [m, 0]));
  l.forEach((m) => {
    c[m.state] += 1;
  });
  const u = l.length ? l.reduce((m, b) => x[b.state].rank > x[m].rank ? b.state : m, "ok") : "unknown", h = i.filter((m) => m.state === "ok").length;
  return { rows: [...i, ...r], backups: i, maintenance: r, datastore: o, healthy: h, worst: u, counts: c };
}
function Jn(e) {
  const t = e.backups.length;
  return t ? `${e.healthy}/${t} ${t === 1 ? "backup" : "backups"} healthy` : "No backups";
}
const Xn = 60 * 1e3;
function el(e, t, n) {
  const l = e !== void 0 && n, { data: s, loading: i, error: r } = j(
    () => P("backups", { card_id: e }),
    { interval: Xn, backgroundInterval: ve, enabled: l, key: `${e}|${t}` }
  );
  return { data: s, loading: l && i && !s, error: l ? r : null };
}
const tl = "linear-gradient(180deg, #34c759, #248a3d)", al = ({ row: e }) => /* @__PURE__ */ d("li", { className: `backups-row is-${e.state}`, children: [
  /* @__PURE__ */ a("span", { className: "backups-dot", "aria-hidden": "true" }),
  e.icon && /* @__PURE__ */ a(M, { icon: e.icon, size: 16, className: "backups-icon" }),
  /* @__PURE__ */ d("span", { className: "backups-text", children: [
    /* @__PURE__ */ a("span", { className: "backups-name", children: e.name }),
    e.detail && /* @__PURE__ */ a("span", { className: "backups-detail", title: e.detail, children: e.detail })
  ] }),
  e.state !== "ok" && /* @__PURE__ */ a(Ye, { tone: x[e.state].tone, className: "backups-pill", children: x[e.state].label }),
  /* @__PURE__ */ a(
    "span",
    {
      className: "backups-value",
      title: e.last ? `Last good backup ${He(new Date(e.last * 1e3).toISOString())}` : void 0,
      children: e.value
    }
  )
] }), nl = ({ config: e }) => {
  const t = [
    ...Array.isArray(e.items) ? e.items : [],
    ...Array.isArray(e.maintenance) ? e.maintenance : []
  ], { data: n, loading: l, error: s } = el(e.id, JSON.stringify(t), t.length > 0), i = Ke(), r = Qn(n, i.getTime() / 1e3, e.problemsFirst !== !1), o = Math.min(3, Math.max(1, Number(e.colSpan) || 1)), c = x[r.worst], u = r.datastore, h = t.length ? n ? null : l ? "Loading…" : `Couldn't load the backups${s ? `: ${s}` : ""}` : "Add the backups to show in the settings", m = h ? null : u ? /* @__PURE__ */ d("span", { className: `backups-percent is-${u.state}`, title: `${u.name}: ${u.detail}`, children: [
    u.percent != null ? Math.round(u.percent) : "–",
    /* @__PURE__ */ a("small", { children: "%" })
  ] }) : /* @__PURE__ */ a(Ye, { tone: c.tone, children: c.label }), b = h ? l ? "Loading…" : "No data" : [Jn(r), u?.usage].filter(Boolean).join(" · "), p = (y) => /* @__PURE__ */ a("ul", { className: "backups-list", style: { "--list-cols": o }, children: y.map((v, $) => /* @__PURE__ */ a(al, { row: v }, `${$}-${v.name}`)) });
  return /* @__PURE__ */ a(
    K,
    {
      className: `backups-card is-${r.worst}`,
      title: e.title || "Backups",
      subtitle: b,
      icon: e.icon || "lu-DatabaseBackup",
      iconBackground: e.iconBackground || tl,
      iconColor: e.iconColor || "#fff",
      url: e.url,
      actions: m,
      children: h ? /* @__PURE__ */ a(R, { message: h }) : /* @__PURE__ */ d(N, { children: [
        p(r.backups),
        r.maintenance.length > 0 && /* @__PURE__ */ d("section", { className: "backups-section", children: [
          /* @__PURE__ */ a("h3", { className: "backups-section-title", children: e.maintenanceTitle || "Maintenance" }),
          p(r.maintenance)
        ] })
      ] })
    }
  );
}, ll = ({ config: e, onChange: t }) => {
  const n = (l) => (s) => t(B(e, [l], s));
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ a(L, { title: "Card", children: /* @__PURE__ */ a(w, { label: "Title", value: e.title, onChange: n("title"), placeholder: "Backups" }) }),
    /* @__PURE__ */ a(
      fe,
      {
        label: "Backups",
        items: Array.isArray(e.items) ? e.items : [],
        onChange: n("items"),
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
}, sl = 300 * 1e3, il = (e, t, n) => {
  const { data: l, loading: s, error: i } = j(
    () => P("mealie", { cardId: e, view: t, ...t === "recipes" && n ? { category: n } : {} }),
    { interval: sl, enabled: e !== void 0, key: `${e}|${t}|${n ?? ""}` }
  );
  return { data: l, loading: s, error: i };
}, rl = 1440 * 60 * 1e3, Fe = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  side: "Side",
  snack: "Snack",
  drink: "Drink",
  dessert: "Dessert"
}, ge = (e) => {
  const [t, n, l] = String(e).split("-").map(Number);
  return new Date(t, (n || 1) - 1, l || 1);
}, ol = (e) => [e.getFullYear(), String(e.getMonth() + 1).padStart(2, "0"), String(e.getDate()).padStart(2, "0")].join("-");
function Ue(e, t = /* @__PURE__ */ new Date()) {
  const n = ge(e), l = new Date(t);
  l.setHours(0, 0, 0, 0);
  const s = Math.round((n.getTime() - l.getTime()) / rl), i = n.toLocaleDateString(void 0, { month: "short", day: "numeric" });
  return s === 0 ? { label: "Today", detail: i } : s === 1 ? { label: "Tomorrow", detail: i } : { label: n.toLocaleDateString(void 0, { weekday: "long" }), detail: i };
}
function cl(e) {
  if (!e?.start || !e?.end) return [];
  const t = [], n = ge(e.end).getTime();
  for (let l = ge(e.start); l.getTime() <= n && t.length < 62; l = new Date(l.getFullYear(), l.getMonth(), l.getDate() + 1)) {
    const s = ol(l);
    t.push({ date: s, entries: (e.entries || []).filter((i) => i.date === s) });
  }
  return t;
}
function ne(e) {
  if (!e) return null;
  const t = /^P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?$/i.exec(String(e).trim());
  if (!t) return String(e);
  const [n, l] = [Number(t[1] || 0), Number(t[2] || 0)];
  return !n && !l ? null : n ? l ? `${n} h ${l} min` : `${n} h` : `${l} min`;
}
function dl(e, t, n = "min") {
  return !t?.id || !t.image ? null : `/api/plugins/glassboard-cards/mealie/image?${new URLSearchParams({ card_id: String(e), recipe_id: t.id, size: n, v: t.image })}`;
}
function ul(e, t) {
  return [
    { key: "recipes", icon: "lu-BookOpen", value: e?.recipes, label: "recipes" },
    { key: "categories", icon: "lu-LayoutGrid", value: e?.categories, label: "categories" },
    { key: "tags", icon: "lu-Tag", value: e?.tags, label: "tags" },
    { key: "planned", icon: "lu-CalendarDays", value: t ? (t.entries || []).length : null, label: "planned" }
  ].filter((l) => Number.isFinite(l.value));
}
const pt = ({ cardId: e, recipe: t }) => {
  const n = dl(e, t), [l, s] = S(
    /** @type {string|null} */
    null
  );
  return !n || l === n ? /* @__PURE__ */ a("div", { className: "mealie-poster-fallback", "aria-hidden": "true", children: /* @__PURE__ */ a(M, { icon: t ? "lu-ChefHat" : "lu-StickyNote", size: 28 }) }) : /* @__PURE__ */ a("img", { className: "mealie-poster-img", src: n, alt: "", loading: "lazy", decoding: "async", onError: () => s(n) });
}, bt = ({ cardId: e, recipe: t, title: n, badge: l, meta: s, rating: i }) => {
  const r = /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ a(pt, { cardId: e, recipe: t }),
    /* @__PURE__ */ a("div", { className: "mealie-poster-shade", "aria-hidden": "true" }),
    l && /* @__PURE__ */ a("span", { className: "mealie-poster-badge", children: l }),
    /* @__PURE__ */ d("div", { className: "mealie-poster-text", children: [
      /* @__PURE__ */ a("span", { className: "mealie-poster-title", children: n }),
      (s || i) && /* @__PURE__ */ d("span", { className: "mealie-poster-meta", children: [
        s && /* @__PURE__ */ a("span", { className: "mealie-poster-meta-item", children: s }),
        i ? /* @__PURE__ */ d("span", { className: "mealie-poster-meta-item", title: `Rated ${i} of 5`, children: [
          /* @__PURE__ */ a(M, { icon: "lu-Star", size: 11, strokeWidth: 2.5 }),
          " ",
          i
        ] }) : null
      ] })
    ] })
  ] });
  return t?.url ? /* @__PURE__ */ a(
    "a",
    {
      className: "mealie-poster mealie-poster-link",
      href: t.url,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": [l, n].filter(Boolean).join(": "),
      children: r
    }
  ) : /* @__PURE__ */ a("div", { className: `mealie-poster${t ? "" : " is-note"}`, children: r });
}, gt = ({ cardId: e, recipe: t, title: n, badge: l, meta: s, rating: i }) => {
  const r = /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ a("div", { className: "mealie-row-thumb", children: /* @__PURE__ */ a(pt, { cardId: e, recipe: t }) }),
    /* @__PURE__ */ d("div", { className: "mealie-row-text", children: [
      /* @__PURE__ */ a("span", { className: "mealie-row-title", children: n }),
      (l || s || i) && /* @__PURE__ */ d("span", { className: "mealie-row-meta", children: [
        l && /* @__PURE__ */ a("span", { className: "mealie-row-badge", children: l }),
        s && /* @__PURE__ */ a("span", { className: "mealie-row-meta-item", children: s }),
        i ? /* @__PURE__ */ d("span", { className: "mealie-row-meta-item", title: `Rated ${i} of 5`, children: [
          /* @__PURE__ */ a(M, { icon: "lu-Star", size: 11, strokeWidth: 2.5 }),
          " ",
          i
        ] }) : null
      ] })
    ] }),
    t?.url && /* @__PURE__ */ a(M, { icon: "lu-ChevronRight", size: 16, className: "mealie-row-chevron" })
  ] });
  return t?.url ? /* @__PURE__ */ a(
    "a",
    {
      className: "mealie-row mealie-row-link",
      href: t.url,
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": [l, n].filter(Boolean).join(": "),
      children: r
    }
  ) : /* @__PURE__ */ a("div", { className: `mealie-row${t ? "" : " is-note"}`, children: r });
}, hl = ({ cardId: e, plan: t, list: n = !1 }) => {
  const l = cl(t);
  return n ? /* @__PURE__ */ a("div", { className: "mealie-list", children: l.map(({ date: s, entries: i }) => {
    const { label: r, detail: o } = Ue(s);
    return /* @__PURE__ */ d("section", { className: `mealie-list-day${r === "Today" ? " is-today" : ""}`, "aria-label": `${r}, ${o}`, children: [
      /* @__PURE__ */ d("header", { className: "mealie-day-header", children: [
        /* @__PURE__ */ a("span", { className: "mealie-day-name", children: r }),
        /* @__PURE__ */ a("span", { className: "mealie-day-date", children: o })
      ] }),
      i.length === 0 ? /* @__PURE__ */ a("div", { className: "mealie-row is-empty", children: "Nothing planned" }) : i.map((c) => /* @__PURE__ */ a(
        gt,
        {
          cardId: e,
          recipe: c.recipe,
          title: c.title,
          badge: Fe[c.meal] || c.meal,
          meta: c.recipe ? ne(c.recipe.totalTime) : c.note
        },
        c.id
      ))
    ] }, s);
  }) }) : /* @__PURE__ */ a("div", { className: "mealie-strip", children: l.map(({ date: s, entries: i }) => {
    const { label: r, detail: o } = Ue(s);
    return /* @__PURE__ */ d("section", { className: `mealie-day${r === "Today" ? " is-today" : ""}`, "aria-label": `${r}, ${o}`, children: [
      /* @__PURE__ */ d("header", { className: "mealie-day-header", children: [
        /* @__PURE__ */ a("span", { className: "mealie-day-name", children: r }),
        /* @__PURE__ */ a("span", { className: "mealie-day-date", children: o })
      ] }),
      /* @__PURE__ */ a("div", { className: "mealie-day-posters", children: i.length === 0 ? /* @__PURE__ */ d("div", { className: "mealie-poster is-empty", children: [
        /* @__PURE__ */ a(M, { icon: "lu-CalendarPlus", size: 20 }),
        /* @__PURE__ */ a("span", { children: "Nothing planned" })
      ] }) : i.map((c) => /* @__PURE__ */ a(
        bt,
        {
          cardId: e,
          recipe: c.recipe,
          title: c.title,
          badge: Fe[c.meal] || c.meal,
          meta: c.recipe ? ne(c.recipe.totalTime) : c.note
        },
        c.id
      )) })
    ] }, s);
  }) });
}, ml = ({ cardId: e, data: t, onCategory: n, list: l = !1 }) => /* @__PURE__ */ d("div", { className: "mealie-recipes", children: [
  t.categories?.length > 0 && /* @__PURE__ */ a("div", { className: "mealie-chips", role: "tablist", "aria-label": "Categories", children: t.categories.map((s) => /* @__PURE__ */ a(
    "button",
    {
      type: "button",
      role: "tab",
      "aria-selected": s.slug === t.category,
      className: `button-reset mealie-chip${s.slug === t.category ? " is-active" : ""}`,
      onClick: () => n(s.slug),
      children: s.name
    },
    s.slug
  )) }),
  t.recipes?.length > 0 && l ? /* @__PURE__ */ a("div", { className: "mealie-list", role: "tabpanel", children: t.recipes.map((s) => /* @__PURE__ */ a(gt, { cardId: e, recipe: s, title: s.name, meta: ne(s.totalTime), rating: s.rating }, s.id)) }) : t.recipes?.length > 0 ? /* @__PURE__ */ a("div", { className: "mealie-strip mealie-strip-recipes", role: "tabpanel", children: t.recipes.map((s) => /* @__PURE__ */ a(bt, { cardId: e, recipe: s, title: s.name, meta: ne(s.totalTime), rating: s.rating }, s.id)) }) : /* @__PURE__ */ a(R, { message: t.categories?.length ? "No recipes in this category" : "No categories in Mealie" })
] }), pl = ({ config: e = {} }) => {
  const [t, n] = S(
    /** @type {'plan'|'recipes'} */
    e.view === "recipes" ? "recipes" : "plan"
  ), [l, s] = S(
    /** @type {string|null} */
    e.category ?? null
  ), { data: i, error: r } = il(e.id, t, l), o = i?.view === t ? i : null, c = ul(i?.stats, o?.plan), u = (
    /** @type {'plan'|'recipes'} */
    t === "plan" ? "recipes" : "plan"
  ), h = (Number(e.colSpan) || 1) <= 1;
  return /* @__PURE__ */ a(
    K,
    {
      className: `mealie-card${h ? " is-list" : ""}`,
      title: e.title || "Mealie",
      url: e.link || i?.link || e.publicUrl || e.url,
      icon: e.icon || "sh-mealie",
      iconColor: e.iconColor,
      iconBackground: e.iconBackground,
      subtitle: c.length > 0 ? /* @__PURE__ */ a("span", { className: "mealie-stats", children: c.map((m) => /* @__PURE__ */ d("span", { className: "mealie-stat", title: `${m.value} ${m.label}`, children: [
        /* @__PURE__ */ a(M, { icon: m.icon, size: 12 }),
        " ",
        m.value,
        /* @__PURE__ */ d("span", { className: "visually-hidden", children: [
          " ",
          m.label
        ] })
      ] }, m.key)) }) : r ? "Unavailable" : void 0,
      actions: /* @__PURE__ */ a(
        "button",
        {
          type: "button",
          className: "button-reset two-tone-header-action",
          onClick: () => n(u),
          "aria-label": u === "plan" ? "Show meal plan" : "Show recipes by category",
          title: u === "plan" ? "Meal plan" : "Recipes",
          children: /* @__PURE__ */ a(M, { icon: u === "plan" ? "lu-CalendarDays" : "lu-LayoutGrid", size: 18 })
        }
      ),
      children: r && !o ? /* @__PURE__ */ a(R, { message: `Could not load Mealie: ${r}` }) : o ? t === "plan" ? /* @__PURE__ */ a(hl, { cardId: e.id, plan: o.plan, list: h }) : /* @__PURE__ */ a(ml, { cardId: e.id, data: o, onCategory: s, list: h }) : /* @__PURE__ */ a("div", { className: "mealie-loading", "aria-hidden": "true" })
    }
  );
}, je = (e) => {
  const t = String(e || "").split(",").map((n) => n.trim()).filter(Boolean);
  return t.length > 0 ? t : void 0;
}, bl = ({ config: e, onChange: t }) => {
  const n = (l, s) => t(B(e, [l], s));
  return /* @__PURE__ */ d(N, { children: [
    /* @__PURE__ */ d(L, { title: "Display", children: [
      /* @__PURE__ */ a(w, { label: "Title", value: e.title, placeholder: "Mealie", onChange: (l) => n("title", l) }),
      /* @__PURE__ */ a(
        w,
        {
          label: "Header link",
          value: e.link,
          placeholder: "Your recipes in Mealie",
          hint: "Where clicking the card's title opens.",
          onChange: (l) => n("link", l)
        }
      ),
      /* @__PURE__ */ a(
        Y,
        {
          label: "Shows first",
          value: e.view === "recipes" ? "recipes" : "plan",
          options: [{ value: "plan", label: "Meal plan" }, { value: "recipes", label: "Recipes" }],
          onChange: (l) => n("view", l === "plan" ? void 0 : l),
          hint: "The button in the card's header switches between the two."
        }
      )
    ] }),
    /* @__PURE__ */ d(L, { title: "Meal plan", children: [
      /* @__PURE__ */ a(he, { label: "Days", value: e.days, placeholder: "7", min: 1, step: 1, onChange: (l) => n("days", l) }),
      /* @__PURE__ */ a(
        w,
        {
          label: "Meals",
          value: [e.meals || []].flat().join(", "),
          placeholder: "All meals",
          hint: "Comma-separated, such as dinner, lunch. Leave empty to show every meal.",
          onChange: (l) => n("meals", je(l))
        }
      )
    ] }),
    /* @__PURE__ */ d(L, { title: "Recipes", children: [
      /* @__PURE__ */ a(
        w,
        {
          label: "Categories",
          value: [e.categories || []].flat().join(", "),
          placeholder: "All categories",
          hint: "Category names or slugs, comma-separated, in the order to show them.",
          onChange: (l) => n("categories", je(l))
        }
      ),
      /* @__PURE__ */ a(
        Y,
        {
          label: "Order",
          value: e.order || "random",
          options: [
            { value: "random", label: "Random" },
            { value: "recent", label: "Newest" },
            { value: "rating", label: "Rating" },
            { value: "name", label: "Name" }
          ],
          onChange: (l) => n("order", l === "random" ? void 0 : l)
        }
      ),
      /* @__PURE__ */ a(he, { label: "Recipes per category", value: e.limit, placeholder: "12", min: 1, step: 1, onChange: (l) => n("limit", l) })
    ] }),
    /* @__PURE__ */ d(L, { title: "Connection", description: "The API key goes in services.yaml (services.mealie.apiKey) or MEALIE_API_KEY.", children: [
      /* @__PURE__ */ a(w, { label: "Mealie address", value: e.url, placeholder: "From services.yaml", onChange: (l) => n("url", l) }),
      /* @__PURE__ */ a(
        w,
        {
          label: "Address for links",
          value: e.publicUrl,
          placeholder: "Same as the Mealie address",
          hint: "Where recipes open, when the browser reaches Mealie under another address than the server.",
          onChange: (l) => n("publicUrl", l)
        }
      )
    ] })
  ] });
}, Nl = {
  id: "glassboard-cards",
  name: "Glassboard Cards",
  register(e) {
    e.registerCard("printer", {
      Component: Ca,
      headerIcon: !0,
      name: "3D Printer",
      description: "Progress, temperatures, spools and controls of a Bambu Lab printer",
      icon: "mdi:printer-3d-nozzle",
      sizes: ["half", "1"],
      defaults: { printer: "" },
      Editor: Sa
    }), e.registerCard("storage", {
      Component: en,
      headerIcon: !0,
      name: "Storage",
      description: "How full a volume is and what takes the space",
      icon: "lu-HardDrive",
      sizes: ["half", "1", "2", "3"],
      defaults: { colSpan: 2 },
      Editor: dn
    }), e.registerCard("promstats", {
      Component: yn,
      headerIcon: !0,
      name: "Server Stats (Prometheus)",
      description: "CPU, memory, storage, network and temperature of a host, from Prometheus",
      icon: "lu-Gauge",
      defaults: { colSpan: 2, instance: "", sensors: ["cpu", "ram", "storage", "network", "temp"] },
      Editor: Nn
    }), e.registerCard("litterbox", {
      Component: Wn,
      headerIcon: !0,
      name: "Litter box",
      description: "Waste drawer, litter level, visits and weight of each cat",
      icon: "mdi:cat",
      sizes: ["quarter", "half", "1"],
      defaults: { entity_id: "" },
      Editor: Kn
    }), e.registerCard("backups", {
      Component: nl,
      headerIcon: !0,
      rows: !0,
      name: "Backups",
      description: "How old the last good backup of each source is, and whether it failed",
      icon: "lu-DatabaseBackup",
      sizes: ["1", "2", "3"],
      defaults: { items: [] },
      Editor: ll
    }), e.registerCard("mealie", {
      Component: pl,
      Editor: bl,
      headerIcon: !0,
      name: "Mealie",
      description: "Meal plan and recipes by category, with pictures of the dishes",
      icon: "sh-mealie",
      sizes: ["1", "2", "3"],
      rows: !0,
      defaults: { colSpan: 2 }
    });
  }
};
export {
  Nl as default
};
