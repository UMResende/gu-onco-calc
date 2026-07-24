/*
 * MSKCC / Motzer - CCR metastatico.
 * Fonte: Motzer RJ et al. J Clin Oncol. 1999;17(8):2530-2540 (atualizacao 2004).
 * 5 fatores adversos (1 ponto cada). Grupos: 0 favoravel; 1-2 intermediario; >=3 pobre.
 */
(function () {
  "use strict";

  function group(count) {
    if (count === 0) return { key: "favoravel", rotulo: "Favoravel", os: "~30 meses" };
    if (count <= 2) return { key: "intermediario", rotulo: "Intermediario", os: "~14 meses" };
    return { key: "pobre", rotulo: "Pobre", os: "~5 meses" };
  }
  var BADGE = { favoravel: "baixo", intermediario: "intermediario", pobre: "alto" };

  window.MOTZER = { group: group };

  window.initMotzer = function () {
    var form = document.getElementById("motzer-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ids = ["mo-kps", "mo-ldh", "mo-hb", "mo-ca", "mo-time"];
      var count = ids.reduce(function (n, id) { return n + (document.getElementById(id).checked ? 1 : 0); }, 0);
      var g = group(count);
      var html = "<h3>Grupo de risco MSKCC/Motzer</h3>" +
        '<div class="metric"><span class="metric__label">' + count + ' fator(es) adverso(s)</span>' +
        '<span class="badge badge--' + BADGE[g.key] + '">' + g.rotulo + '</span></div>' +
        '<div class="metric"><span class="metric__label">OS mediana de referencia</span>' +
        '<span class="metric__value metric__value--sm">' + g.os + '</span></div>' +
        '<p class="note">Referencia da coorte MSKCC (era da citocina; varia entre estudos). ' +
        'Contagem: 0 = favoravel; 1&ndash;2 = intermediario; &ge;3 = pobre.</p>';
      var box = document.getElementById("motzer-result");
      box.innerHTML = html;
      box.hidden = false;
    });
  };
})();
