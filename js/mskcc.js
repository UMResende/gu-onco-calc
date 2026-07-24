/*
 * Nomograma MSKCC pre-prostatectomia radical.
 * Coeficientes: ferramenta online MSKCC Prostate Cancer Nomograms, versao 2 de junho de 2022
 *   (regressao logistica com spline cubico restrito sobre o PSA pre-operatorio).
 * Metodologia (fonte primaria): Kattan MW, Eastham JA, Scardino PT et al. (MSKCC).
 * Checagem cruzada da logica: MedPhysUL/prostate-nomograms.
 * Coeficientes identicos a data/mskcc_coef.json (embutidos aqui para funcionar offline).
 */
(function () {
  "use strict";

  var KNOTS = { k1: 0.2, k2: 4.78, k3: 7.3, k4: 307.0 };

  var MODELS = {
    organ_confined: {
      rotulo: "Doenca orgao-confinada", positivo_bom: true,
      intercept: 4.32614934, age: -0.02750214, psa: -0.23329264,
      s1: 0.00150617, s2: -0.00416692,
      gg2: -0.95627213, gg3: -1.48980407, gg4: -1.56000262, gg5: -2.55847357,
      t2a: -0.3016105, t2b: -0.88032957, t2c: -0.90212421, t3: -1.76093271,
      auc: 0.766, n: 14838
    },
    extracapsular_extension: {
      rotulo: "Extensao extraprostatica (extracapsular)", positivo_bom: false,
      intercept: -4.36644071, age: 0.02824699, psa: 0.22926508,
      s1: -0.00153902, s2: 0.00426701,
      gg2: 0.92649489, gg3: 1.38288589, gg4: 1.50616362, gg5: 2.43913196,
      t2a: 0.28084029, t2b: 0.86575467, t2c: 0.92857596, t3: 1.74854159,
      auc: 0.759, n: 14851
    },
    seminal_vesicle: {
      rotulo: "Invasao de vesicula seminal", positivo_bom: false,
      intercept: -6.97424875, age: 0.01975243, psa: 0.29093038,
      s1: -0.00228885, s2: 0.00639119,
      gg2: 1.30718733, gg3: 2.15458057, gg4: 2.27405845, gg5: 3.28350819,
      t2a: 0.26469091, t2b: 0.61733764, t2c: 1.26943224, t3: 1.15217769,
      auc: 0.831, n: 14845
    },
    lymph_node: {
      rotulo: "Comprometimento linfonodal", positivo_bom: false,
      intercept: -6.60038112, age: 0.01120972, psa: 0.29793074,
      s1: -0.00237714, s2: 0.0066205,
      gg2: 1.43597898, gg3: 2.42410932, gg4: 2.62563632, gg5: 3.41432454,
      t2a: 0.37735952, t2b: 0.68802559, t2c: 1.16380623, t3: 1.23807322,
      auc: 0.836, n: 13606
    }
  };

  var ORDER = ["organ_confined", "extracapsular_extension", "seminal_vesicle", "lymph_node"];

  function pos3(x) { return x > 0 ? x * x * x : 0; }

  // Spline cubico restrito (Harrell), 4 nos -> 2 termos. Nao normalizado (coef. ja na escala).
  function spline1(psa) {
    var k1 = KNOTS.k1, k3 = KNOTS.k3, k4 = KNOTS.k4;
    return pos3(psa - k1)
      - pos3(psa - k3) * (k4 - k1) / (k4 - k3)
      + pos3(psa - k4) * (k3 - k1) / (k4 - k3);
  }
  function spline2(psa) {
    var k2 = KNOTS.k2, k3 = KNOTS.k3, k4 = KNOTS.k4;
    return pos3(psa - k2)
      - pos3(psa - k3) * (k4 - k2) / (k4 - k3)
      + pos3(psa - k4) * (k3 - k2) / (k4 - k3);
  }

  // GG1 = Gleason <=6 (referencia); GG2 = 3+4; GG3 = 4+3; GG4 = total 8; GG5 = total 9-10.
  function gradeGroup(gp, gs) {
    var total = gp + gs;
    if (gp === 3 && gs === 4) return 2;
    if (gp === 4 && gs === 3) return 3;
    if (total === 8) return 4;
    if (total >= 9) return 5;
    return 1;
  }

  function gleasonTerm(m, gg) {
    if (gg === 2) return m.gg2;
    if (gg === 3) return m.gg3;
    if (gg === 4) return m.gg4;
    if (gg === 5) return m.gg5;
    return 0;
  }

  function stageTerm(m, stage) {
    if (stage === "T2a") return m.t2a;
    if (stage === "T2b") return m.t2b;
    if (stage === "T2c") return m.t2c;
    if (stage === "T3a" || stage === "T3b" || stage === "T3c") return m.t3;
    return 0; // T1c / T1x = referencia
  }

  function predict(m, age, psa, gg, stage) {
    var eta = m.intercept
      + age * m.age
      + psa * m.psa
      + spline1(psa) * m.s1
      + spline2(psa) * m.s2
      + gleasonTerm(m, gg)
      + stageTerm(m, stage);
    return 1 / (1 + Math.exp(-eta));
  }

  // exposto para testes
  window.MSKCC = {
    gradeGroup: gradeGroup,
    predict: function (key, age, psa, gg, stage) { return predict(MODELS[key], age, psa, gg, stage); },
    MODELS: MODELS,
    ORDER: ORDER
  };

  function updateGG() {
    var gp = parseInt(document.getElementById("m-gp").value, 10);
    var gs = parseInt(document.getElementById("m-gs").value, 10);
    var gg = gradeGroup(gp, gs);
    document.getElementById("m-gg").innerHTML =
      "Grade Group (ISUP): <strong>" + gg + "</strong> (Gleason " + gp + "+" + gs + " = " + (gp + gs) + ")";
  }

  function render(age, psa, gp, gs, stage) {
    var gg = gradeGroup(gp, gs);
    var html = "<h3>Probabilidades patologicas estimadas</h3>";
    ORDER.forEach(function (key) {
      var m = MODELS[key];
      var p = predict(m, age, psa, gg, stage) * 100;
      html += '<div class="metric"><span class="metric__label">' + m.rotulo +
        '</span><span class="metric__value">' + p.toFixed(0) + '%</span></div>';
    });
    html += '<p class="note">Entrada: idade ' + age + ' anos, PSA ' + psa +
      ' ng/mL, Gleason ' + gp + '+' + gs + ' (GG' + gg + '), estadio ' + stage +
      '. Modelos com AUC 0,76&ndash;0,84 (coorte MSKCC).</p>';
    var box = document.getElementById("mskcc-result");
    box.innerHTML = html;
    box.hidden = false;
  }

  window.initMskcc = function () {
    var gp = document.getElementById("m-gp");
    var gs = document.getElementById("m-gs");
    if (gp) gp.addEventListener("change", updateGG);
    if (gs) gs.addEventListener("change", updateGG);
    updateGG();

    var form = document.getElementById("mskcc-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var age = parseFloat(document.getElementById("m-age").value);
      var psa = parseFloat(document.getElementById("m-psa").value);
      var stage = document.getElementById("m-stage").value;
      var gpv = parseInt(gp.value, 10);
      var gsv = parseInt(gs.value, 10);
      var box = document.getElementById("mskcc-result");
      if (isNaN(age) || isNaN(psa) || age < 30 || age > 90 || psa <= 0) {
        box.innerHTML = '<p class="err">Verifique idade (30&ndash;90) e PSA (&gt; 0).</p>';
        box.hidden = false;
        return;
      }
      render(age, psa, gpv, gsv, stage);
    });
  };
})();
