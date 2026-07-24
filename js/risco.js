/*
 * Classificacao de grupo de risco.
 * D'Amico: D'Amico AV et al. JAMA 1998;280(11):969-974.
 * NCCN: NCCN Clinical Practice Guidelines in Oncology - Prostate Cancer, v1.2025.
 * GG: GG1 = Gleason <=6; GG2 = 3+4; GG3 = 4+3; GG4 = total 8; GG5 = total 9-10.
 */
(function () {
  "use strict";

  function gradeGroup(gp, gs) {
    var total = gp + gs;
    if (gp === 3 && gs === 4) return 2;
    if (gp === 4 && gs === 3) return 3;
    if (total === 8) return 4;
    if (total >= 9) return 5;
    return 1;
  }

  var T_ORDER = ["T1a", "T1b", "T1c", "T2a", "T2b", "T2c", "T3a", "T3b", "T3c", "T4"];
  function tIndex(t) { return T_ORDER.indexOf(t); }

  // ---- D'Amico (Gleason score classico) ----
  function damico(psa, gp, gs, cT) {
    var gleason = gp + gs;
    var tier = 0; // 0 baixo, 1 intermediario, 2 alto
    // Estadio: <=T2a baixo; T2b intermediario; >=T2c alto
    if (tIndex(cT) >= tIndex("T2c")) tier = Math.max(tier, 2);
    else if (cT === "T2b") tier = Math.max(tier, 1);
    // Gleason
    if (gleason >= 8) tier = Math.max(tier, 2);
    else if (gleason === 7) tier = Math.max(tier, 1);
    // PSA
    if (psa > 20) tier = Math.max(tier, 2);
    else if (psa > 10) tier = Math.max(tier, 1);
    return ["baixo", "intermediario", "alto"][tier];
  }

  // ---- NCCN v1.2025 (simplificado) ----
  function nccn(psa, gp, gs, gg, cT, density, percentPos) {
    var isT3bT4 = tIndex(cT) >= tIndex("T3b");
    var isT3a = (cT === "T3a");
    var primaryPattern5 = (gp === 5);

    var high = [];
    if (isT3a) high.push("cT3a");
    if (gg >= 4) high.push("Grade Group " + gg);
    if (psa > 20) high.push("PSA > 20 ng/mL");

    // Muito alto
    var vhReasons = [];
    if (isT3bT4) vhReasons.push("cT3b-T4");
    if (primaryPattern5) vhReasons.push("padrao primario de Gleason 5");
    if (high.length >= 2) vhReasons.push(high.length + " fatores de alto risco");
    if (vhReasons.length) return { grupo: "muito-alto", rotulo: "Muito alto", motivo: vhReasons.join("; ") };

    // Alto
    if (high.length >= 1) return { grupo: "alto", rotulo: "Alto", motivo: high.join("; ") };

    // Intermediario (fatores de risco intermediario)
    var irf = [];
    if (cT === "T2b" || cT === "T2c") irf.push("cT2b-T2c");
    if (psa >= 10 && psa <= 20) irf.push("PSA 10-20 ng/mL");
    if (gg === 2 || gg === 3) irf.push("Grade Group " + gg);

    if (irf.length >= 1) {
      var unfavorable = (gg === 3) || (irf.length >= 2) || (percentPos !== null && percentPos >= 50);
      var caveat = null;
      if (!unfavorable && percentPos === null) {
        caveat = "Sem o % de fragmentos positivos: favoravel presume < 50% de fragmentos acometidos; se >= 50%, reclassifica como desfavoravel.";
      }
      if (unfavorable) return { grupo: "desfavoravel", rotulo: "Intermediario desfavoravel", motivo: irf.join("; "), caveat: caveat };
      return { grupo: "favoravel", rotulo: "Intermediario favoravel", motivo: irf.join("; "), caveat: caveat };
    }

    // Baixo / Muito baixo (apenas fatores favoraveis: GG1, PSA<10, <=T2a)
    var veryLowOK = (cT === "T1c") && (density !== null && density < 0.15);
    var caveatVL = null;
    if (cT === "T1c" && density === null) {
      caveatVL = "Pode ser MUITO BAIXO risco se densidade de PSA < 0,15 ng/mL/g e < 3 fragmentos positivos (<= 50% em cada) - dados nao informados.";
    }
    if (veryLowOK) {
      return { grupo: "muito-baixo", rotulo: "Muito baixo", motivo: "cT1c, GG1, PSA < 10, densidade < 0,15",
        caveat: "Criterio NCCN completo tambem exige < 3 fragmentos positivos e <= 50% de acometimento em cada - confirme na biopsia." };
    }
    return { grupo: "baixo", rotulo: "Baixo", motivo: "cT1-T2a, GG1, PSA < 10", caveat: caveatVL };
  }

  window.RISCO = { gradeGroup: gradeGroup, damico: damico, nccn: nccn };

  function updateGG() {
    var gp = parseInt(document.getElementById("r-gp").value, 10);
    var gs = parseInt(document.getElementById("r-gs").value, 10);
    var gg = gradeGroup(gp, gs);
    document.getElementById("r-gg").innerHTML =
      "Grade Group (ISUP): <strong>" + gg + "</strong> (Gleason " + gp + "+" + gs + " = " + (gp + gs) + ")";
  }

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function render(psa, gp, gs, cT, density, percentPos) {
    var gg = gradeGroup(gp, gs);
    var d = damico(psa, gp, gs, cT);
    var n = nccn(psa, gp, gs, gg, cT, density, percentPos);

    var html = '<h3>Grupo de risco</h3><div class="risk-grid">';
    html += '<div class="risk-card"><h4>D\'Amico 1998</h4>' +
      '<span class="badge badge--' + d + '">' + cap(d) + '</span></div>';
    html += '<div class="risk-card"><h4>NCCN v1.2025</h4>' +
      '<span class="badge badge--' + n.grupo + '">' + n.rotulo + '</span>' +
      '<div class="risk-note">' + n.motivo + '</div></div>';
    html += '</div>';

    if (n.caveat) html += '<p class="note">&#9432; ' + n.caveat + '</p>';
    if (percentPos !== null) html += '<p class="note">Fragmentos positivos: ' + percentPos.toFixed(0) + '%.</p>';
    html += '<p class="note">Grade Group ' + gg + ' (Gleason ' + gp + '+' + gs + '). ' +
      'D\'Amico usa o escore de Gleason; NCCN usa Grade Group, densidade de PSA e % de fragmentos.</p>';

    var box = document.getElementById("risco-result");
    box.innerHTML = html;
    box.hidden = false;
  }

  window.initRisco = function () {
    var gp = document.getElementById("r-gp");
    var gs = document.getElementById("r-gs");
    if (gp) gp.addEventListener("change", updateGG);
    if (gs) gs.addEventListener("change", updateGG);
    updateGG();

    var form = document.getElementById("risco-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var psa = parseFloat(document.getElementById("r-psa").value);
      var cT = document.getElementById("r-stage").value;
      var gpv = parseInt(gp.value, 10);
      var gsv = parseInt(gs.value, 10);
      var density = parseFloat(document.getElementById("r-density").value);
      var pos = parseFloat(document.getElementById("r-pos").value);
      var total = parseFloat(document.getElementById("r-total").value);
      var box = document.getElementById("risco-result");

      if (isNaN(psa) || psa <= 0) {
        box.innerHTML = '<p class="err">Informe um PSA valido (&gt; 0).</p>';
        box.hidden = false;
        return;
      }
      var densityVal = isNaN(density) ? null : density;
      var percentPos = (!isNaN(pos) && !isNaN(total) && total > 0) ? (pos / total) * 100 : null;
      render(psa, gpv, gsv, cT, densityVal, percentPos);
    });
  };
})();
