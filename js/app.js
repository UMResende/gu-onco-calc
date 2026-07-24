/* Navegacao (sitio tumoral + sub-abas), tema por doenca, disclaimer, Fontes e service worker. */
(function () {
  "use strict";

  var THEME_COLORS = { prostata: "#0b3d5c", bexiga: "#5b2a86", rim: "#0a6b3d", fontes: "#33424d" };

  var DISCLAIMER =
    '<strong>&#9888; Ferramenta de apoio a decisao clinica &mdash; nao substitui julgamento medico.</strong> ' +
    'As coortes de origem destes modelos (MSKCC/Nova York, Johns Hopkins e D\'Amico/Boston na prostata; ' +
    'EORTC/Europa na bexiga; IMDC/Canada-EUA, MSKCC e Mayo/Leibovich no rim) <strong>nao incluem populacao brasileira</strong>, ' +
    'e algumas refletem eras terapeuticas anteriores (EORTC pre-BCG de manutencao; MSKCC/Motzer era da citocina), ' +
    'o que pode descalibrar as estimativas atuais. Todos os resultados sao estimativas e devem ser interpretados no contexto clinico individual. ' +
    '<strong>Privacidade:</strong> nenhum dado digitado e armazenado, transmitido ou registrado &mdash; ' +
    'tudo e processado localmente no navegador e descartado ao recarregar ou fechar a pagina.';

  var FONTES =
    '<h3>Prostata</h3>' +
    '<ul>' +
    '<li><strong>Nomograma MSKCC pre-prostatectomia</strong> (orgao-confinado, ext. extraprostatica, vesicula seminal, linfonodo): ' +
    'metodologia de Kattan MW et al.; coeficientes da ferramenta online MSKCC (versao 2 jun 2022), regressao logistica com spline cubico restrito. ' +
    'Coorte MSKCC (NY, EUA), n &asymp; 13.606&ndash;14.851. Checagem cruzada: MedPhysUL/prostate-nomograms.</li>' +
    '<li><strong>PSADT / velocidade</strong>: PSADT = ln(2)/inclinacao de ln(PSA)&times;tempo; velocidade = inclinacao de PSA&times;tempo (ng/mL/ano). ' +
    'Schmid HP et al. <em>Cancer.</em> 1993;71(6):2031&ndash;2040; Carter HB et al. <em>JAMA.</em> 1992;267(16):2215&ndash;2220.</li>' +
    '<li><strong>Risco</strong>: D\'Amico AV et al. <em>JAMA.</em> 1998;280(11):969&ndash;974; NCCN Guidelines Prostate Cancer v1.2025.</li>' +
    '</ul>' +

    '<h3>Bexiga</h3>' +
    '<ul>' +
    '<li><strong>Tabelas de risco EORTC (NMIBC Ta/T1)</strong>: escore de 6 fatores (nº, tamanho, recorrencia previa, T, CIS, grau WHO 1973) ' +
    'mapeado para probabilidade de recorrencia e progressao em 1 e 5 anos. ' +
    'Sylvester RJ et al. <em>Eur Urol.</em> 2006;49(3):466&ndash;477. Coorte 2.596 pacientes, 7 ensaios EORTC (Europa). ' +
    '<em>Limitacao de epoca:</em> pre-BCG de manutencao/re-RTU; tende a superestimar. Ha validacao externa brasileira do escore.</li>' +
    '</ul>' +

    '<h3>Rim</h3>' +
    '<ul>' +
    '<li><strong>IMDC / Heng</strong> (CCR metastatico): 6 fatores adversos (Karnofsky &lt;80%, dx&rarr;tratamento &lt;1 ano, Hb&lt;LIN, ' +
    'calcio corrigido &gt;10 mg/dL, neutrofilos &gt;LSN, plaquetas &gt;LSN). 0 = favoravel; 1&ndash;2 = intermediario; 3&ndash;6 = pobre. ' +
    'Heng DYC et al. <em>J Clin Oncol.</em> 2009;27(34):5794&ndash;5799. Coorte 645 pacientes (Canada/EUA).</li>' +
    '<li><strong>MSKCC / Motzer</strong> (CCR metastatico): 5 fatores (Karnofsky &lt;80%, LDH &gt;1,5&times;LSN, Hb&lt;LIN, calcio &gt;10 mg/dL, ' +
    'dx&rarr;tratamento &lt;1 ano). 0 = favoravel; 1&ndash;2 = intermediario; &ge;3 = pobre. ' +
    'Motzer RJ et al. <em>J Clin Oncol.</em> 1999;17(8):2530&ndash;2540. <em>Era da citocina.</em></li>' +
    '<li><strong>Leibovich 2003</strong> (CCR celulas claras localizado): escore 0&ndash;11 (pT, pN, tamanho, grau Fuhrman, necrose); ' +
    'baixo 0&ndash;2, intermediario 3&ndash;5, alto &ge;6. Leibovich BC et al. <em>Cancer.</em> 2003;97(7):1663&ndash;1671. Coorte 1.671, Mayo Clinic.</li>' +
    '</ul>' +

    '<h3>Calculadoras adiadas (fonte nao verificavel neste momento)</h3>' +
    '<p>Para manter fidelidade a fonte primaria, <strong>nao</strong> foram incluidas por nao ter sido possivel obter a tabela completa ' +
    'verificada: <strong>grupos de risco EAU 2021 (bexiga)</strong>, <strong>escore SSIGN (rim)</strong> e ' +
    '<strong>nomograma pos-cistectomia (bexiga)</strong>. Serao adicionadas quando houver acesso ao documento primario.</p>' +

    '<h3>Limitacao comum e privacidade</h3>' +
    '<p>Nenhuma coorte de origem e brasileira &mdash; apoio a decisao, nao substitui julgamento clinico. ' +
    'Site 100% estatico, sem backend, sem analytics e sem chamadas de rede externas. Nenhum dado de paciente e armazenado ' +
    '(sem cookies, localStorage ou sessionStorage): tudo em memoria, descartado ao recarregar.</p>';

  function selectDisease(name) {
    document.body.setAttribute("data-disease", name);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta && THEME_COLORS[name]) meta.setAttribute("content", THEME_COLORS[name]);
    document.querySelectorAll(".disease-btn").forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-disease") === name ? "true" : "false");
    });
    document.querySelectorAll(".disease-section").forEach(function (s) {
      s.hidden = (s.getAttribute("data-disease") !== name);
    });
    window.scrollTo(0, 0);
  }

  function initDiseaseNav() {
    document.querySelectorAll(".disease-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { selectDisease(btn.getAttribute("data-disease")); });
    });
  }

  // Sub-abas dentro de cada secao de doenca (escopadas a secao)
  function initSubTabs() {
    document.querySelectorAll(".disease-section").forEach(function (section) {
      var tabs = section.querySelectorAll(".tab");
      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          var name = tab.getAttribute("data-tab");
          tabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
          section.querySelectorAll(".panel").forEach(function (p) { p.hidden = (p.id !== "tab-" + name); });
          window.scrollTo(0, 0);
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("disclaimer").innerHTML = DISCLAIMER;
    document.getElementById("fontes-content").innerHTML = FONTES;
    initDiseaseNav();
    initSubTabs();
    ["initMskcc", "initPsadt", "initRisco", "initEortc", "initImdc", "initMotzer", "initLeibovich"].forEach(function (fn) {
      if (window[fn]) window[fn]();
    });

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () { /* offline opcional */ });
      });
    }
  });
})();
