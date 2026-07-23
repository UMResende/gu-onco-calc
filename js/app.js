/* Navegacao por abas, disclaimer global, conteudo de Fontes e registro do service worker. */
(function () {
  "use strict";

  var DISCLAIMER =
    '<strong>&#9888; Ferramenta de apoio a decisao clinica &mdash; nao substitui julgamento medico.</strong> ' +
    'As coortes que originaram estes modelos (MSKCC/Nova York, D\'Amico/Boston &mdash; populacoes norte-americanas, ' +
    'predominantemente brancas; NCCN e diretriz de consenso) <strong>nao incluem populacao brasileira</strong>. ' +
    'Todos os resultados sao estimativas probabilisticas e devem ser interpretados no contexto clinico individual. ' +
    '<strong>Privacidade:</strong> nenhum dado digitado e armazenado, transmitido ou registrado &mdash; ' +
    'todo o processamento ocorre localmente no seu navegador e e descartado ao recarregar ou fechar a pagina.';

  var FONTES =
    '<h3>1. Nomograma MSKCC pre-prostatectomia radical</h3>' +
    '<ul>' +
    '<li><strong>Metodologia (fonte primaria):</strong> Kattan MW, Eastham JA, Scardino PT et al. (Memorial Sloan Kettering Cancer Center). ' +
    'Regressao logistica com spline cubico restrito sobre o PSA pre-operatorio.</li>' +
    '<li><strong>Coeficientes:</strong> ferramenta online <em>MSKCC Prostate Cancer Nomograms</em> ' +
    '(mskcc.org/nomograms/prostate/pre_op), conjunto versionado em <code>2 de junho de 2022</code>. ' +
    'Os coeficientes exatos nao estao publicados em artigo &mdash; sao reajustados periodicamente na coorte institucional.</li>' +
    '<li><strong>Checagem cruzada da logica:</strong> reimplementacao em Python <code>MedPhysUL/prostate-nomograms</code>.</li>' +
    '<li><strong>Coorte:</strong> institucional MSKCC (Nova York, EUA); n &asymp; 13.606&ndash;14.851 por desfecho; ' +
    'populacao predominantemente branca/segurada.</li>' +
    '<li><strong>Desempenho:</strong> AUC 0,766 (orgao-confinado), 0,759 (ext. extraprostatica), 0,831 (vesicula seminal), 0,836 (linfonodo).</li>' +
    '</ul>' +

    '<h3>2. PSADT e velocidade de PSA</h3>' +
    '<ul>' +
    '<li><strong>PSADT</strong> = ln(2) &divide; inclinacao da regressao linear de ln(PSA) vs tempo (cinetica exponencial de 1&ordf; ordem).</li>' +
    '<li><strong>Velocidade</strong> = inclinacao da regressao linear de PSA vs tempo (ng/mL/ano). Metodo do MSKCC PSA Doubling Time nomogram.</li>' +
    '<li>Schmid HP, McNeal JE, Stamey TA. Observations on the doubling time of prostate cancer. <em>Cancer.</em> 1993;71(6):2031&ndash;2040.</li>' +
    '<li>Carter HB, Pearson JD, Metter EJ et al. Longitudinal evaluation of PSA in men with and without prostate disease. <em>JAMA.</em> 1992;267(16):2215&ndash;2220.</li>' +
    '</ul>' +

    '<h3>3. Grupos de risco</h3>' +
    '<ul>' +
    '<li><strong>D\'Amico:</strong> D\'Amico AV, Whittington R, Malkowicz SB et al. Biochemical outcome after radical prostatectomy, ' +
    'external beam radiation therapy, or interstitial radiation therapy for clinically localized prostate cancer. ' +
    '<em>JAMA.</em> 1998;280(11):969&ndash;974. Coorte &asymp; 1.872 homens, Boston/EUA, predominantemente branca.</li>' +
    '<li><strong>NCCN:</strong> NCCN Clinical Practice Guidelines in Oncology &mdash; Prostate Cancer, <strong>v1.2025</strong>. ' +
    'Diretriz de consenso (nao coorte unica); base majoritariamente norte-americana/europeia. ' +
    'Implementacao simplificada: campos de densidade de PSA e % de fragmentos sao opcionais e refinam a subclassificacao muito-baixo / favoravel-desfavoravel.</li>' +
    '</ul>' +

    '<h3>Limitacao comum</h3>' +
    '<p>Nenhuma das coortes de origem e brasileira. Estes instrumentos sao apoio a decisao e ' +
    '<strong>nao substituem o julgamento clinico individualizado</strong>.</p>' +

    '<h3>Privacidade</h3>' +
    '<p>Site 100% estatico, sem backend, sem analytics e sem chamadas de rede externas. ' +
    'Nenhum dado de paciente e armazenado (sem cookies, localStorage ou sessionStorage): tudo e processado em memoria e descartado ao recarregar.</p>';

  function initTabs() {
    var tabs = document.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var name = tab.getAttribute("data-tab");
        tabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        document.querySelectorAll(".panel").forEach(function (p) {
          p.hidden = (p.id !== "tab-" + name);
        });
        window.scrollTo(0, 0);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("disclaimer").innerHTML = DISCLAIMER;
    document.getElementById("fontes-content").innerHTML = FONTES;
    initTabs();
    if (window.initMskcc) window.initMskcc();
    if (window.initPsadt) window.initPsadt();
    if (window.initRisco) window.initRisco();

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () { /* offline opcional */ });
      });
    }
  });
})();
