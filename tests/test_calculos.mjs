/*
 * Testes headless: validam a logica dos calculos contra valores de referencia.
 * Executa o codigo do navegador num shim minimo de `window`.
 *   node tests/test_calculos.mjs
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Shim: window global; document so referenciado dentro de funcoes nao chamadas no load.
const sandbox = { window: {}, document: { addEventListener() {} }, navigator: {}, console };
sandbox.window.addEventListener = () => {};
vm.createContext(sandbox);
for (const f of ["js/mskcc.js", "js/psadt.js", "js/risco.js", "js/eortc.js", "js/imdc.js", "js/motzer.js", "js/leibovich.js"]) {
  vm.runInContext(readFileSync(join(root, f), "utf8"), sandbox, { filename: f });
}
const { MSKCC, PSADT, RISCO, EORTC, IMDC, MOTZER, LEIBOVICH } = sandbox.window;

let pass = 0, fail = 0;
function check(name, got, exp, tol) {
  const ok = Math.abs(got - exp) <= tol;
  console.log(`${ok ? "OK  " : "FAIL"}  ${name}: got ${got.toFixed(2)} exp ${exp} (tol ${tol})`);
  ok ? pass++ : fail++;
}
function eq(name, got, exp) {
  const ok = got === exp;
  console.log(`${ok ? "OK  " : "FAIL"}  ${name}: got "${got}" exp "${exp}"`);
  ok ? pass++ : fail++;
}

// ---------- MSKCC golden values (reproduzidos dos coeficientes jun/2022) ----------
function mk(age, psa, gp, gs, stage) {
  const gg = MSKCC.gradeGroup(gp, gs);
  return {
    ocd: MSKCC.predict("organ_confined", age, psa, gg, stage) * 100,
    ece: MSKCC.predict("extracapsular_extension", age, psa, gg, stage) * 100,
    svi: MSKCC.predict("seminal_vesicle", age, psa, gg, stage) * 100,
    lni: MSKCC.predict("lymph_node", age, psa, gg, stage) * 100
  };
}
console.log("== MSKCC ==");
let a = mk(60, 5.0, 3, 4, "T1c");
check("A OCD", a.ocd, 67.26, 0.5); check("A ECE", a.ece, 31.67, 0.5); check("A SVI", a.svi, 3.63, 0.5); check("A LNI", a.lni, 3.68, 0.5);
let b = mk(65, 10.0, 4, 3, "T2b");
check("B OCD", b.ocd, 21.63, 0.5); check("B ECE", b.ece, 75.32, 0.5); check("B SVI", b.svi, 20.83, 0.5); check("B LNI", b.lni, 23.88, 0.5);
let c = mk(55, 3.0, 3, 3, "T1c");
check("C OCD", c.ocd, 89.54, 0.5); check("C ECE", c.ece, 10.35, 0.5); check("C SVI", c.svi, 0.63, 0.3); check("C LNI", c.lni, 0.58, 0.3);
let d = mk(70, 25.0, 4, 5, "T2c");
check("D OCD", d.ocd, 2.62, 0.3); check("D ECE", d.ece, 96.73, 0.5); check("D SVI", d.svi, 80.42, 0.5); check("D LNI", d.lni, 76.07, 0.5);
let e = mk(62, 8.0, 4, 4, "T2a");
check("E OCD", e.ocd, 37.04, 0.5); check("E ECE", e.ece, 60.28, 0.5); check("E SVI", e.svi, 14.71, 0.5); check("E LNI", e.lni, 19.35, 0.5);

// Grade Group mapping
console.log("== Grade Group ==");
eq("3+3 -> GG1", MSKCC.gradeGroup(3, 3), 1);
eq("3+4 -> GG2", MSKCC.gradeGroup(3, 4), 2);
eq("4+3 -> GG3", MSKCC.gradeGroup(4, 3), 3);
eq("4+4 -> GG4", MSKCC.gradeGroup(4, 4), 4);
eq("4+5 -> GG5", MSKCC.gradeGroup(4, 5), 5);
eq("5+5 -> GG5", MSKCC.gradeGroup(5, 5), 5);

// ---------- PSADT: duplicacao anual -> ~12 meses ----------
console.log("== PSADT ==");
const pts = [
  { t: new Date("2020-01-01").getTime(), psa: 1 },
  { t: new Date("2021-01-01").getTime(), psa: 2 },
  { t: new Date("2022-01-01").getTime(), psa: 4 }
];
const r = PSADT.compute(pts);
check("PSADT ~12 meses", r.dtMonths, 12.0, 0.2);
// PSA em queda -> nao aplicavel
const rd = PSADT.compute([
  { t: new Date("2020-01-01").getTime(), psa: 4 },
  { t: new Date("2021-01-01").getTime(), psa: 2 }
]);
eq("PSA em queda -> dtMonths null", rd.dtMonths, null);

// ---------- Risco ----------
console.log("== Risco ==");
eq("D'Amico baixo", RISCO.damico(8, 3, 3, "T1c"), "baixo");
eq("D'Amico interm (Gleason7)", RISCO.damico(8, 3, 4, "T1c"), "intermediario");
eq("D'Amico interm (T2b)", RISCO.damico(8, 3, 3, "T2b"), "intermediario");
eq("D'Amico alto (PSA>20)", RISCO.damico(25, 3, 3, "T1c"), "alto");
eq("D'Amico alto (Gleason8)", RISCO.damico(8, 4, 4, "T1c"), "alto");

const n = (psa, gp, gs, cT, dens, pos) => RISCO.nccn(psa, gp, gs, RISCO.gradeGroup(gp, gs), cT, dens, pos);
eq("NCCN baixo", n(8, 3, 3, "T1c", null, null).grupo, "baixo");
eq("NCCN muito baixo", n(8, 3, 3, "T1c", 0.10, null).grupo, "muito-baixo");
eq("NCCN interm favoravel (1 FRI GG2)", n(8, 3, 4, "T1c", null, null).grupo, "favoravel");
eq("NCCN interm desfavoravel (GG3)", n(8, 4, 3, "T1c", null, null).grupo, "desfavoravel");
eq("NCCN interm desfavoravel (2 FRI)", n(12, 3, 4, "T1c", null, null).grupo, "desfavoravel");
eq("NCCN alto (PSA>20)", n(25, 3, 4, "T1c", null, null).grupo, "alto");
eq("NCCN alto (GG4)", n(8, 4, 4, "T1c", null, null).grupo, "alto");
eq("NCCN muito alto (T3b)", n(8, 3, 4, "T3b", null, null).grupo, "muito-alto");
eq("NCCN muito alto (padrao 5)", n(8, 5, 4, "T2a", null, null).grupo, "muito-alto");
eq("NCCN muito alto (2 alto risco)", n(25, 4, 4, "T1c", null, null).grupo, "muito-alto");

// ---------- EORTC (bexiga) ----------
console.log("== EORTC ==");
const eLow = EORTC.compute({ num: "0", size: "0", prior: "0", t: "0", cis: "0", grade: "0" });
eq("EORTC baixo recScore", eLow.recScore, 0); eq("EORTC baixo progScore", eLow.progScore, 0);
check("EORTC baixo rec 1a", eLow.rec.y1, 15, 0); check("EORTC baixo prog 5a", eLow.prog.y5, 0.8, 0);
const eHigh = EORTC.compute({ num: "2", size: "1", prior: "2", t: "1", cis: "1", grade: "2" });
eq("EORTC max recScore", eHigh.recScore, 17); eq("EORTC max progScore", eHigh.progScore, 23);
check("EORTC max rec 5a", eHigh.rec.y5, 78, 0); check("EORTC max prog 5a", eHigh.prog.y5, 45, 0);
const eMid = EORTC.compute({ num: "1", size: "0", prior: "1", t: "1", cis: "0", grade: "2" });
eq("EORTC mid recScore", eMid.recScore, 8); eq("EORTC mid progScore", eMid.progScore, 14);
check("EORTC mid rec 1a", eMid.rec.y1, 38, 0); check("EORTC mid prog 1a", eMid.prog.y1, 17, 0);

// ---------- IMDC / MOTZER / LEIBOVICH (rim) ----------
console.log("== Rim ==");
eq("IMDC 0 -> favoravel", IMDC.group(0).key, "favoravel");
eq("IMDC 2 -> intermediario", IMDC.group(2).key, "intermediario");
eq("IMDC 3 -> pobre", IMDC.group(3).key, "pobre");
eq("IMDC 6 -> pobre", IMDC.group(6).key, "pobre");
eq("Motzer 0 -> favoravel", MOTZER.group(0).key, "favoravel");
eq("Motzer 2 -> intermediario", MOTZER.group(2).key, "intermediario");
eq("Motzer 3 -> pobre", MOTZER.group(3).key, "pobre");
eq("Leibovich 2 -> baixo", LEIBOVICH.group(2).key, "baixo");
eq("Leibovich 3 -> intermediario", LEIBOVICH.group(3).key, "intermediario");
eq("Leibovich 5 -> intermediario", LEIBOVICH.group(5).key, "intermediario");
eq("Leibovich 6 -> alto", LEIBOVICH.group(6).key, "alto");
eq("Leibovich 11 -> alto", LEIBOVICH.group(11).key, "alto");

console.log(`\n${pass} passaram, ${fail} falharam`);
process.exit(fail ? 1 : 0);
