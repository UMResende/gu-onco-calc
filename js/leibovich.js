/*
 * Leibovich 2003 - CCR de celulas claras localizado (risco de metastase pos-nefrectomia).
 * Fonte: Leibovich BC et al. Cancer. 2003;97(7):1663-1671.
 * Escore 0-11: pT (pT1a 0 / pT1b 2 / pT2 3 / pT3-pT4 4), pN (pN0/Nx 0 / pN1-2 2),
 *   tamanho (<10cm 0 / >=10cm 1), grau Fuhrman (1-2 = 0 / 3 = 1 / 4 = 3), necrose (nao 0 / sim 1).
 * Grupos: baixo 0-2; intermediario 3-5; alto >=6.
 */
(function () {
  "use strict";

  function group(score) {
    if (score <= 2) return { key: "baixo", rotulo: "Baixo" };
    if (score <= 5) return { key: "intermediario", rotulo: "Intermediario" };
    return { key: "alto", rotulo: "Alto" };
  }

  window.LEIBOVICH = { group: group };

  window.initLeibovich = function () {
    var form = document.getElementById("leibovich-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ids = ["l-t", "l-n", "l-size", "l-grade", "l-nec"];
      var score = ids.reduce(function (s, id) { return s + parseInt(document.getElementById(id).value, 10); }, 0);
      var g = group(score);
      var html = "<h3>Escore de Leibovich 2003</h3>" +
        '<div class="metric"><span class="metric__label">Escore total (0&ndash;11)</span>' +
        '<span class="metric__value">' + score + '</span></div>' +
        '<div class="metric"><span class="metric__label">Grupo de risco</span>' +
        '<span class="badge badge--' + g.key + '">' + g.rotulo + '</span></div>' +
        '<p class="note">Risco de metastase apos nefrectomia (CCR de celulas claras). ' +
        'Baixo 0&ndash;2 &middot; intermediario 3&ndash;5 &middot; alto &ge;6.</p>';
      var box = document.getElementById("leibovich-result");
      box.innerHTML = html;
      box.hidden = false;
    });
  };
})();
