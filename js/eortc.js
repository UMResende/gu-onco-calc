/*
 * Tabelas de risco EORTC - NMIBC Ta/T1 (recorrencia e progressao, 1 e 5 anos).
 * Fonte: Sylvester RJ et al. Eur Urol. 2006;49(3):466-477.
 * Pesos e faixas de probabilidade das tabelas de risco EORTC.
 */
(function () {
  "use strict";

  // Cada fator -> [pontos recorrencia, pontos progressao]
  var PTS = {
    num:   { "0": [0, 0], "1": [3, 3], "2": [6, 3] },   // 1 / 2-7 / >=8
    size:  { "0": [0, 0], "1": [3, 3] },                 // <3 / >=3 cm
    prior: { "0": [0, 0], "1": [2, 2], "2": [4, 2] },    // primario / <=1/ano / >1/ano
    t:     { "0": [0, 0], "1": [1, 4] },                 // Ta / T1
    cis:   { "0": [0, 0], "1": [1, 6] },                 // nao / sim
    grade: { "0": [0, 0], "1": [1, 0], "2": [2, 5] }     // G1 / G2 / G3 (WHO 1973)
  };

  // Faixas de probabilidade (%) - Sylvester 2006
  function recProb(score) {
    if (score === 0) return { y1: 15, y5: 31 };
    if (score <= 4) return { y1: 24, y5: 46 };
    if (score <= 9) return { y1: 38, y5: 62 };
    return { y1: 61, y5: 78 };            // 10-17
  }
  function progProb(score) {
    if (score === 0) return { y1: 0.2, y5: 0.8 };
    if (score <= 6) return { y1: 1, y5: 6 };
    if (score <= 13) return { y1: 5, y5: 17 };
    return { y1: 17, y5: 45 };            // 14-23
  }

  function compute(f) {
    var rec = 0, prog = 0;
    ["num", "size", "prior", "t", "cis", "grade"].forEach(function (k) {
      rec += PTS[k][f[k]][0];
      prog += PTS[k][f[k]][1];
    });
    return { recScore: rec, progScore: prog, rec: recProb(rec), prog: progProb(prog) };
  }

  window.EORTC = { compute: compute };

  function fmt(x) { return (x % 1 === 0) ? x.toFixed(0) : x.toFixed(1).replace(".", ","); }

  window.initEortc = function () {
    var form = document.getElementById("eortc-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = {
        num: document.getElementById("e-num").value,
        size: document.getElementById("e-size").value,
        prior: document.getElementById("e-prior").value,
        t: document.getElementById("e-t").value,
        cis: document.getElementById("e-cis").value,
        grade: document.getElementById("e-grade").value
      };
      var r = compute(f);
      var html = "<h3>Probabilidades EORTC</h3>" +
        '<div class="metric"><span class="metric__label">Recorrencia &mdash; 1 ano</span><span class="metric__value">' + fmt(r.rec.y1) + '%</span></div>' +
        '<div class="metric"><span class="metric__label">Recorrencia &mdash; 5 anos</span><span class="metric__value">' + fmt(r.rec.y5) + '%</span></div>' +
        '<div class="metric"><span class="metric__label">Progressao &mdash; 1 ano</span><span class="metric__value">' + fmt(r.prog.y1) + '%</span></div>' +
        '<div class="metric"><span class="metric__label">Progressao &mdash; 5 anos</span><span class="metric__value">' + fmt(r.prog.y5) + '%</span></div>' +
        '<p class="note">Escore de recorrencia ' + r.recScore + ' (0&ndash;17) &middot; escore de progressao ' + r.progScore + ' (0&ndash;23). ' +
        'Probabilidades por faixa (Sylvester 2006); tende a superestimar na era do BCG de manutencao.</p>';
      var box = document.getElementById("eortc-result");
      box.innerHTML = html;
      box.hidden = false;
    });
  };
})();
