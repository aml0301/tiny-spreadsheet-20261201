import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const I = process.env.MAKEFUN_INPUT_DIR ?? '/input', O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const E = c => ({ t: 'e', v: c }), N = v => ({ t: 'n', v }), S = v => ({ t: 's', v }), B = v => ({ t: 'b', v }), K = { t: 'k' };
const VE = E('#VALUE!'), DE = E('#DIV/0!'), NE = E('#NUM!'), NA = E('#N/A'), RF = E('#REF!'), NM = E('#NAME?'), CI = E('#CIRC!');
function tk(s) {
  let a = [], i = 0;
  while (i < s.length) {
    let c = s[i];
    if (c == ' ') { i++; continue; }
    if (c == '"') { let j = i + 1, o = ''; while (j < s.length) { if (s[j] == '"') { if (s[j + 1] == '"') { o += '"'; j += 2; } else { j++; break; } } else o += s[j++]; } a.push({ k: 's', v: o }); i = j; continue; }
    if (c >= '0' && c <= '9') { let m = /^\d+(\.\d+)?/.exec(s.slice(i)); a.push({ k: 'n', v: +m[0] }); i += m[0].length; continue; }
    if (/[A-Za-z$]/.test(c)) { let m = /^[A-Za-z0-9$]+/.exec(s.slice(i)); a.push({ k: 'w', v: m[0] }); i += m[0].length; continue; }
    let two = s.slice(i, i + 2);
    if (two == '<=' || two == '>=' || two == '<>') { a.push({ k: 'o', v: two }); i += 2; continue; }
    a.push({ k: 'o', v: c }); i++;
  }
  return a;
}
function ps(t) {
  let p = 0; const pk = () => t[p], nx = () => t[p++];
  function cmp() { let l = cat(); while (pk() && pk().k == 'o' && ['=', '<>', '<', '>', '<=', '>='].includes(pk().v)) { let o = nx().v; l = { k: 'b', o, l, r: cat() }; } return l; }
  function cat() { let l = add(); while (pk() && pk().v == '&') { nx(); l = { k: 'b', o: '&', l, r: add() }; } return l; }
  function add() { let l = mul(); while (pk() && (pk().v == '+' || pk().v == '-')) { let o = nx().v; l = { k: 'b', o, l, r: mul() }; } return l; }
  function mul() { let l = pow(); while (pk() && (pk().v == '*' || pk().v == '/')) { let o = nx().v; l = { k: 'b', o, l, r: pow() }; } return l; }
  function pow() { let l = un(); while (pk() && pk().v == '^') { nx(); l = { k: 'b', o: '^', l, r: un() }; } return l; }
  function un() { if (pk() && (pk().v == '-' || pk().v == '+')) { let o = nx().v; return { k: 'u', o, x: un() }; } return post(); }
  function post() { let x = pri(); while (pk() && pk().v == '%') { nx(); x = { k: '%', x }; } return x; }
  function pri() {
    let t = nx(); if (!t) return { k: 'x' };
    if (t.k == 'n') return { k: 'n', v: t.v };
    if (t.k == 's') return { k: 's', v: t.v };
    if (t.v == '(') { let e = cmp(); nx(); return e; }
    if (t.k == 'w') {
      let w = t.v.toUpperCase();
      if (pk() && pk().v == '(') { nx(); let a = []; if (!(pk() && pk().v == ')')) { a.push(cmp()); while (pk() && pk().v == ',') { nx(); a.push(cmp()); } } nx(); return { k: 'f', f: w, a }; }
      if (w == 'TRUE') return { k: 't', v: true };
      if (w == 'FALSE') return { k: 't', v: false };
      let m = /^\$?([A-Z])\$?(\d+)$/.exec(w);
      if (m) { let r = m[1] + (+m[2]); if (pk() && pk().v == ':') { nx(); let m2 = /^\$?([A-Z])\$?(\d+)$/.exec(nx().v.toUpperCase()); return { k: 'g', a: r, b: m2[1] + (+m2[2]) }; } return { k: 'r', r }; }
      return { k: 'x' };
    }
    return { k: 'x' };
  }
  return cmp();
}
const rc = r => [r.charCodeAt(0) - 65, +r.slice(1)];
function cells(a, b) { let [c1, r1] = rc(a), [c2, r2] = rc(b), o = []; for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) o.push(String.fromCharCode(65 + c) + r); return o; }
function refs(n, o) { if (!n) return; if (n.k == 'r') o.push(n.r); else if (n.k == 'g') o.push(...cells(n.a, n.b)); else if (n.k == 'b') { refs(n.l, o); refs(n.r, o); } else if (n.k == 'u' || n.k == '%') refs(n.x, o); else if (n.k == 'f') n.a.forEach(x => refs(x, o)); }
const isRef = n => n.k == 'r' || n.k == 'g';
const cellsOf = n => n.k == 'r' ? [n.r] : cells(n.a, n.b);
function dims(n) { if (n.k == 'r') return { h: 1, w: 1 }; let [c1, r1] = rc(n.a), [c2, r2] = rc(n.b); return { h: Math.abs(r2 - r1) + 1, w: Math.abs(c2 - c1) + 1 }; }
function tn(v) { if (v.t == 'n' || v.t == 'e') return v; if (v.t == 'b') return N(v.v ? 1 : 0); if (v.t == 'k') return N(0); let s = v.v.replace(/^ +| +$/g, ''); let m = /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?)(%)?$/.exec(s); if (!m) return VE; let x = +m[1]; return N(m[2] ? x / 100 : x); }
function tt(v) { if (v.t == 's' || v.t == 'e') return v; if (v.t == 'k') return S(''); if (v.t == 'b') return S(v.v ? 'TRUE' : 'FALSE'); return S(v.v == 0 ? '0' : String(Number(v.v.toPrecision(15)))); }
function tb(v) { if (v.t == 'b' || v.t == 'e') return v; if (v.t == 'n') return B(v.v != 0); if (v.t == 'k') return B(false); let s = v.v.toUpperCase(); return s == 'TRUE' ? B(true) : s == 'FALSE' ? B(false) : VE; }
function ti(v) { let n = tn(v); return n.t == 'e' ? n : N(Math.trunc(n.v)); }
function cmpv(l, r) {
  if (l.t == 'k' && r.t == 'k') return 0;
  if (l.t == 'k') l = r.t == 'n' ? N(0) : r.t == 's' ? S('') : B(false);
  if (r.t == 'k') r = l.t == 'n' ? N(0) : l.t == 's' ? S('') : B(false);
  let o = { n: 0, s: 1, b: 2 };
  if (l.t != r.t) return o[l.t] - o[r.t];
  if (l.t == 'n') return l.v < r.v ? -1 : l.v > r.v ? 1 : 0;
  if (l.t == 's') { let a = l.v.toLowerCase(), b = r.v.toLowerCase(); return a < b ? -1 : a > b ? 1 : 0; }
  return l.v == r.v ? 0 : l.v ? 1 : -1;
}
function look(vs, v, ty) { let best = -1; for (let i = 0; i < vs.length; i++) { let c = vs[i]; if (c.t == 'k' || c.t == 'e' || c.t != v.t) continue; let m = cmpv(c, v); if (ty == 0) { if (m == 0) return i; } else if (ty > 0) { if (m > 0) break; best = i; } else { if (m < 0) break; best = i; } } return best; }
let C, M;
function cv(r) { if (r in M) return M[r]; let c = C[r]; if (!c) return K; if (c.val) return M[r] = c.val; M[r] = CI; return M[r] = ev(c.ast); }
function bin(n) {
  let o = n.o;
  if (o == '&') { let l = tt(ev(n.l)); if (l.t == 'e') return l; let r = tt(ev(n.r)); return r.t == 'e' ? r : S(l.v + r.v); }
  if (['=', '<>', '<', '>', '<=', '>='].includes(o)) { let l = ev(n.l); if (l.t == 'e') return l; let r = ev(n.r); if (r.t == 'e') return r; let c = cmpv(l, r); return B(o == '=' ? c == 0 : o == '<>' ? c != 0 : o == '<' ? c < 0 : o == '>' ? c > 0 : o == '<=' ? c <= 0 : c >= 0); }
  let l = tn(ev(n.l)); if (l.t == 'e') return l; let r = tn(ev(n.r)); if (r.t == 'e') return r; let a = l.v, b = r.v, x;
  if (o == '+') x = a + b; else if (o == '-') x = a - b; else if (o == '*') x = a * b;
  else if (o == '/') { if (b == 0) return DE; x = a / b; }
  else { if (a == 0 && b == 0) return NE; if (a == 0 && b < 0) return DE; x = Math.pow(a, b); if (isNaN(x)) return NE; }
  return isFinite(x) ? N(x) : NE;
}
function call(n) {
  let f = n.f, a = n.a;
  if (f == 'IF') { if (a.length < 2 || a.length > 3) return VE; let c = tb(ev(a[0])); if (c.t == 'e') return c; return c.v ? ev(a[1]) : a.length == 3 ? ev(a[2]) : B(false); }
  if (f == 'COUNT') { let c = 0; for (let x of a) { if (isRef(x)) { for (let r of cellsOf(x)) if (cv(r).t == 'n') c++; } else { let v = ev(x); if (v.t == 'n' || v.t == 'b') c++; else if (v.t == 's' && tn(v).t == 'n') c++; } } return N(c); }
  if (['SUM', 'AVERAGE', 'MIN', 'MAX'].includes(f)) {
    if (!a.length) return VE; let ns = [];
    for (let x of a) { if (isRef(x)) { for (let r of cellsOf(x)) { let v = cv(r); if (v.t == 'e') return v; if (v.t == 'n') ns.push(v.v); } } else { let v = tn(ev(x)); if (v.t == 'e') return v; ns.push(v.v); } }
    if (f == 'SUM' || f == 'AVERAGE') { let s = 0; for (let v of ns) { s += v; if (!isFinite(s)) return NE; } return f == 'SUM' ? N(s) : ns.length ? N(s / ns.length) : DE; }
    return N(ns.length ? (f == 'MIN' ? Math.min(...ns) : Math.max(...ns)) : 0);
  }
  if (f == 'CONCAT') { if (!a.length) return VE; let o = ''; for (let x of a) { if (isRef(x)) { for (let r of cellsOf(x)) { let v = tt(cv(r)); if (v.t == 'e') return v; o += v.v; } } else { let v = tt(ev(x)); if (v.t == 'e') return v; o += v.v; } } return S(o); }
  if (f == 'VLOOKUP') {
    if (a.length < 3 || a.length > 4) return VE; let v = ev(a[0]); if (v.t == 'e') return v; if (v.t == 'k') return NA;
    if (!isRef(a[1])) return VE; let col = ti(ev(a[2])); if (col.t == 'e') return col;
    let ap = B(true); if (a.length == 4) { ap = tb(ev(a[3])); if (ap.t == 'e') return ap; }
    let d = dims(a[1]); if (col.v < 1) return VE; if (col.v > d.w) return RF;
    let cs = cellsOf(a[1]), first = []; for (let i = 0; i < d.h; i++) first.push(cv(cs[i * d.w]));
    let ix = look(first, v, ap.v ? 1 : 0); return ix < 0 ? NA : cv(cs[ix * d.w + col.v - 1]);
  }
  if (f == 'INDEX') {
    if (a.length < 2 || a.length > 3) return VE; if (!isRef(a[0])) return VE; let d = dims(a[0]);
    let r1 = ti(ev(a[1])); if (r1.t == 'e') return r1; let rw, cl;
    if (a.length == 3) { let c1 = ti(ev(a[2])); if (c1.t == 'e') return c1; rw = r1.v; cl = c1.v; }
    else if (d.h == 1 && d.w > 1) { rw = 1; cl = r1.v; } else { rw = r1.v; cl = 1; }
    if (rw < 1 || cl < 1) return VE; if (rw > d.h || cl > d.w) return RF; return cv(cellsOf(a[0])[(rw - 1) * d.w + cl - 1]);
  }
  if (f == 'MATCH') {
    if (a.length < 2 || a.length > 3) return VE; let v = ev(a[0]); if (v.t == 'e') return v; if (v.t == 'k') return NA;
    if (!isRef(a[1])) return VE; let ty = 1; if (a.length == 3) { let t = ti(ev(a[2])); if (t.t == 'e') return t; ty = Math.sign(t.v); }
    let d = dims(a[1]); if (d.h > 1 && d.w > 1) return NA;
    let ix = look(cellsOf(a[1]).map(cv), v, ty); return ix < 0 ? NA : N(ix + 1);
  }
  if (f == 'LEFT' || f == 'RIGHT') { if (a.length < 1 || a.length > 2) return VE; let s = tt(ev(a[0])); if (s.t == 'e') return s; let nn = 1; if (a.length == 2) { let t = ti(ev(a[1])); if (t.t == 'e') return t; nn = t.v; } if (nn < 0) return VE; return S(f == 'LEFT' ? s.v.slice(0, nn) : nn == 0 ? '' : s.v.slice(-nn)); }
  if (f == 'LEN') { if (a.length != 1) return VE; let s = tt(ev(a[0])); return s.t == 'e' ? s : N(s.v.length); }
  if (f == 'DATE') {
    if (a.length != 3) return VE; let y = ti(ev(a[0])); if (y.t == 'e') return y; let mo = ti(ev(a[1])); if (mo.t == 'e') return mo; let d = ti(ev(a[2])); if (d.t == 'e') return d;
    if (y.v < 1900 || y.v > 9999) return NE;
    let dt = new Date(0); dt.setUTCHours(0, 0, 0, 0); dt.setUTCFullYear(y.v, mo.v - 1, 1); dt.setUTCDate(dt.getUTCDate() + d.v - 1);
    let s = Math.round((dt.getTime() - Date.UTC(1899, 11, 30)) / 864e5); return s < 61 || s > 2958465 ? NE : N(s);
  }
  if (f == 'YEAR' || f == 'MONTH' || f == 'DAY') { if (a.length != 1) return VE; let n = tn(ev(a[0])); if (n.t == 'e') return n; let s = Math.floor(n.v); if (s < 61 || s > 2958465) return NE; let dt = new Date(Date.UTC(1899, 11, 30) + s * 864e5); return N(f == 'YEAR' ? dt.getUTCFullYear() : f == 'MONTH' ? dt.getUTCMonth() + 1 : dt.getUTCDate()); }
  return NM;
}
function ev(n) {
  switch (n.k) {
    case 'n': return N(n.v);
    case 's': return S(n.v);
    case 't': return B(n.v);
    case 'x': return NM;
    case 'r': return cv(n.r);
    case 'g': return VE;
    case '%': { let a = tn(ev(n.x)); return a.t == 'e' ? a : N(a.v / 100); }
    case 'u': { let a = ev(n.x); if (n.o == '+') return a; let m = tn(a); return m.t == 'e' ? m : N(m.v == 0 ? 0 : -m.v); }
    case 'b': return bin(n);
    case 'f': return call(n);
  }
  return VE;
}
const fmt = v => v.t == 'n' ? String(v.v) : v.t == 's' ? JSON.stringify(v.v) : v.t == 'b' ? (v.v ? 'TRUE' : 'FALSE') : v.t == 'e' ? v.v : '0';
for (const id of readdirSync(I).sort()) {
  const lines = readFileSync(join(I, id, 'workbook.txt'), 'utf8').split('\n').filter(x => x);
  C = {}; M = {}; const F = [];
  for (const l of lines) {
    const t = l.indexOf('\t'), r = l.slice(0, t), c = l.slice(t + 1);
    if (c[0] == '=') { C[r] = { ast: ps(tk(c.slice(1))) }; F.push(r); }
    else if (c[0] == "'") C[r] = { val: S(c.slice(1)) };
    else if (c == 'TRUE') C[r] = { val: B(true) };
    else if (c == 'FALSE') C[r] = { val: B(false) };
    else if (/^-?\d+(\.\d+)?$/.test(c)) C[r] = { val: N(+c) };
    else C[r] = { val: S(c) };
  }
  const G = {};
  for (const r of F) { const o = []; refs(C[r].ast, o); G[r] = o.filter(x => C[x] && C[x].ast); }
  for (const r of F) { const seen = new Set(), st = [...G[r]]; while (st.length) { const x = st.pop(); if (x == r) { M[r] = CI; break; } if (seen.has(x)) continue; seen.add(x); st.push(...(G[x] || [])); } }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'values.txt'), F.map(r => r + '\t' + fmt(cv(r)) + '\n').join(''));
}
