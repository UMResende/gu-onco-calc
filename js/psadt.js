/*
 * PSA doubling time (PSADT) e velocidade de PSA.
 *   PSADT = ln(2) / slope, slope = coef. angular da regressao linear de ln(PSA) vs tempo (anos).
 *   Velocidade = coef. angular da regressao linear de PSA vs tempo (ng/mL/ano).
 * Metodo identico ao MSKCC PSA Doubling Time nomogram.
 * Fontes: Schmid 1993 (Cancer); Carter 1992 (JAMA).
 */
(function () {
  "use strict";

  var MS_PER_YEAR = 365.25 * 24 * 3600 * 1000;

  // regressao linear simples: retorna slope e intercepto de y sobre x
  function linreg(xs, ys) {
    var n = xs.length, sx = 0, sy = 0, i;
    for (i = 0; i < n; i++) { sx += xs[i]; sy += ys[i]; }
    var mx = sx / n, my = sy / n, num = 0, den = 0;
    for (i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); den += (xs[i] - mx) * (xs[i] - mx); }
    if (den === 0) return null;
    return { slope: num / den, intercept: my - (num / den) * mx };
  }

  // exposto para testes
  window.PSADT = {
    compute: function (points) {
      // points: [{t: DateMs, psa: number}]
      var pts = points.slice().sort(function (a, b) { return a.t - b.t; });
      var t0 = pts[0].t;
      var xs = pts.map(function (p) { return (p.t - t0) / MS_PER_YEAR; });
      var ysPsa = pts.map(function (p) { return p.psa; });
      var ysLn = pts.map(function (p) { return Math.log(p.psa); });
      var regPsa = linreg(xs, ysPsa);
      var regLn = linreg(xs, ysLn);
      if (!regPsa || !regLn) return { error: "Datas iguais ou insuficientes." };
      var velocity = regPsa.slope; // ng/mL/ano
      var dtYears = regLn.slope > 0 ? Math.LN2 / regLn.slope : null;
      return {
        velocity: velocity,
        dtYears: dtYears,
        dtMonths: dtYears !== null ? dtYears * 12 : null,
        lnSlope: regLn.slope,
        spanYears: xs[xs.length - 1]
      };
    }
  };

  function rowTemplate(i) {
    return '<div class="psadt-row" data-i="' + i + '">' +
      '<div><label>Data</label><input type="date" class="p-date"></div>' +
      '<div><label>PSA (ng/mL)</label><input type="number" inputmode="decimal" class="p-psa" min="0.01" step="0.01" placeholder="ex.: 2.1"></div>' +
      '<button type="button" class="rm" title="Remover" aria-label="Remover">&times;</button>' +
      '</div>';
  }

  function collect() {
    var rows = document.querySelectorAll("#psadt-rows .psadt-row");
    var pts = [];
    rows.forEach(function (r) {
      var d = r.querySelector(".p-date").value;
      var v = parseFloat(r.querySelector(".p-psa").value);
      if (d && !isNaN(v) && v > 0) pts.push({ t: new Date(d + "T00:00:00").getTime(), psa: v });
    });
    return pts;
  }

  function fmt(x, dec) { return x.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec }); }

  function render(res, nPoints) {
    var box = document.getElementById("psadt-result");
    if (res.error) { box.innerHTML = '<p class="err">' + res.error + '</p>'; box.hidden = false; return; }
    var html = "<h3>Resultado</h3>";

    if (res.dtMonths !== null) {
      html += '<div class="metric"><span class="metric__label">Tempo de duplicacao do PSA (PSADT)</span>' +
        '<span class="metric__value">' + fmt(res.dtMonths, 1) + '<span style="font-size:.7rem"> meses</span></span></div>';
      html += '<div class="metric"><span class="metric__label">PSADT em anos</span>' +
        '<span class="metric__value metric__value--sm">' + fmt(res.dtYears, 2) + '</span></div>';
    } else {
      html += '<div class="metric"><span class="metric__label">PSADT</span>' +
        '<span class="metric__value metric__value--sm">nao aplicavel</span></div>' +
        '<p class="note">O PSA esta estavel ou em queda (inclinacao &le; 0), logo nao ha duplicacao a estimar.</p>';
    }
    var vel = res.velocity;
    html += '<div class="metric"><span class="metric__label">Velocidade de PSA</span>' +
      '<span class="metric__value metric__value--sm">' + fmt(vel, 2) + '<span style="font-size:.65rem"> ng/mL/ano</span></span></div>';

    html += '<p class="note">Baseado em ' + nPoints + ' medidas ao longo de ' + fmt(res.spanYears, 2) + ' anos. ' +
      'Poucos pontos ou erro de medida do PSA tornam a estimativa instavel; interprete com cautela.</p>';
    box.innerHTML = html;
    box.hidden = false;
  }

  window.initPsadt = function () {
    var container = document.getElementById("psadt-rows");
    if (!container) return;
    var counter = 0;
    function addRow() { container.insertAdjacentHTML("beforeend", rowTemplate(counter++)); }
    addRow(); addRow(); addRow();

    container.addEventListener("click", function (e) {
      if (e.target.classList.contains("rm")) {
        if (container.querySelectorAll(".psadt-row").length > 2) e.target.closest(".psadt-row").remove();
      }
    });
    document.getElementById("psadt-add").addEventListener("click", addRow);

    document.getElementById("psadt-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var pts = collect();
      var box = document.getElementById("psadt-result");
      if (pts.length < 2) {
        box.innerHTML = '<p class="err">Informe pelo menos 2 medidas validas (data + PSA &gt; 0).</p>';
        box.hidden = false;
        return;
      }
      render(window.PSADT.compute(pts), pts.length);
    });
  };
})();
