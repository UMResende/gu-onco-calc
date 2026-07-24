/*
 * IMDC / Heng - CCR metastatico.
 * Fonte: Heng DYC et al. J Clin Oncol. 2009;27(34):5794-5799.
 * 6 fatores adversos (1 ponto cada). Grupos: 0 favoravel; 1-2 intermediario; 3-6 pobre.
 */
(function () {
  "use strict";

  function group(count) {
    if (count === 0) return { key: "favoravel", rotulo: "Favoravel", os: "~43 meses" };
    if (count <= 2) return { key: "intermediario", rotulo: "Intermediario", os: "~23 meses" };
    return { key: "pobre", rotulo: "Pobre", os: "~8 meses" };
  }
  // badge classes reuse: favoravel(verde), intermediario(amarelo), pobre(vermelho)
  var BADGE = { favoravel: "baixo", intermediario: "intermediario", pobre: "alto" };

  window.IMDC = { group: group };

  function correctedCalcium() {
    var ca = parseFloat(document.getElementById("i-cav").value);
    var alb = parseFloat(document.getElementById("i-alb").value);
    var out = document.getElementById("i-cacorr");
    if (isNaN(ca) || isNaN(alb)) { out.textContent = "Calcio corrigido: —"; return; }
    var corr = ca + 0.8 * (4 - alb);
    out.innerHTML = "Calcio corrigido: <strong>" + corr.toFixed(2).replace(".", ",") + " mg/dL</strong>" +
      (corr > 10 ? " (adverso)" : "");
    if (corr > 10) document.getElementById("i-ca").checked = true;
  }

  window.initImdc = function () {
    var form = document.getElementById("imdc-form");
    if (!form) return;
    var ca = document.getElementById("i-cav"), alb = document.getElementById("i-alb");
    if (ca) ca.addEventListener("input", correctedCalcium);
    if (alb) alb.addEventListener("input", correctedCalcium);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ids = ["i-kps", "i-time", "i-hb", "i-ca", "i-neu", "i-plt"];
      var count = ids.reduce(function (n, id) { return n + (document.getElementById(id).checked ? 1 : 0); }, 0);
      var g = group(count);
      var html = "<h3>Grupo de risco IMDC</h3>" +
        '<div class="metric"><span class="metric__label">' + count + ' fator(es) adverso(s)</span>' +
        '<span class="badge badge--' + BADGE[g.key] + '">' + g.rotulo + '</span></div>' +
        '<div class="metric"><span class="metric__label">OS mediana de referencia</span>' +
        '<span class="metric__value metric__value--sm">' + g.os + '</span></div>' +
        '<p class="note">Referencia da coorte de validacao IMDC (varia entre estudos). ' +
        'Contagem: 0 = favoravel; 1&ndash;2 = intermediario; 3&ndash;6 = pobre.</p>';
      var box = document.getElementById("imdc-result");
      box.innerHTML = html;
      box.hidden = false;
    });
  };
})();
