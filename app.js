(function () {
  'use strict';
  // Alíquotas padrão de referência (carro de passeio %) por UF
  var ALIQUOTAS_UF = {
    AC: 2.0, AL: 3.0, AP: 3.0, AM: 3.0, BA: 2.5, CE: 3.5, DF: 3.5,
    ES: 2.0, GO: 3.75, MA: 2.5, MT: 3.0, MS: 3.0, MG: 4.0, PA: 2.5,
    PB: 2.5, PR: 3.5, PE: 2.4, PI: 2.5, RJ: 4.0, RN: 3.0, RS: 3.0,
    RO: 3.0, RR: 3.0, SC: 2.0, SP: 4.0, SE: 2.5, TO: 2.0
  };
  var DESC_PADRAO_UF = {
    SP: 3, RJ: 3, MG: 3, PR: 6, RS: 6, SC: 0, BA: 15, PE: 7, CE: 5,
    DF: 10, GO: 8, ES: 15, PA: 15, AM: 10, MA: 10, MT: 5, MS: 15
  };

  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var pValor = $('panel-valor');
  var pComp = $('panel-comp');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim().replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function moeda(v) {
    return 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'comp' ? 'comp' : 'valor';
  }

  function syncUf() {
    var uf = ($('i-uf') && $('i-uf').value) || 'SP';
    var aliq = ALIQUOTAS_UF[uf] || 3.0;
    var desc = DESC_PADRAO_UF[uf] != null ? DESC_PADRAO_UF[uf] : 5;
    if ($('i-aliq')) $('i-aliq').value = String(aliq).replace('.', ',');
    if ($('i-desc')) $('i-desc').value = String(desc).replace('.', ',');
    calc();
  }

  function syncModo() {
    var m = modoAtual();
    if (pValor) pValor.hidden = m !== 'valor';
    if (pComp) pComp.hidden = m !== 'comp';
    calc();
  }

  function calc() {
    var m = modoAtual();
    if (m === 'valor') {
      var fipe = num($('i-fipe'));
      var uf = ($('i-uf') && $('i-uf').value) || 'SP';
      var aliq = num($('i-aliq'));
      var desc = num($('i-desc'));
      if (!isFinite(desc) || desc < 0) desc = 0;

      if (!(fipe > 0) || !(aliq > 0)) {
        resMain.textContent = '—';
        resSub.textContent = 'Informe o valor da Tabela FIPE e o estado para estimar o IPVA.';
        resGrid.innerHTML = '';
        lastCopy = '';
        window.IpvaVisual.render(fig, null);
        if (window.Kit && Kit.show) Kit.show(null);
        return;
      }

      var ipvaCheio = fipe * (aliq / 100);
      var econ = ipvaCheio * (desc / 100);
      var ipvaVista = ipvaCheio - econ;
      var parc5 = ipvaCheio / 5;
      var parc3 = ipvaCheio / 3;

      resMain.textContent = moeda(ipvaCheio);
      resMain.setAttribute('data-peek-value', moeda(ipvaCheio));
      resSub.textContent = uf + ' (' + aliq.toLocaleString('pt-BR') + '% sobre ' + moeda(fipe) + ')';
      resGrid.innerHTML = tiles([
        ['À vista (' + desc.toLocaleString('pt-BR') + '% desc.)', moeda(ipvaVista)],
        ['Economia à vista', moeda(econ)],
        ['Em 3x sem juros', moeda(parc3) + '/mês'],
        ['Em 5x sem juros', moeda(parc5) + '/mês']
      ]);
      lastCopy = 'IPVA Claro — ' + uf + ' (' + aliq + '% sobre ' + moeda(fipe) + '): IPVA cheio ' + moeda(ipvaCheio) + ' | À vista (' + desc + '% desc.): ' + moeda(ipvaVista) + ' (economia de ' + moeda(econ) + ').';

      window.IpvaVisual.render(fig, {
        titulo: 'IPVA ' + uf + ': ' + moeda(ipvaVista) + ' à vista vs. ' + moeda(ipvaCheio) + ' cheio',
        ratio: ipvaCheio > 0 ? ipvaVista / ipvaCheio : 1,
        color: '#B45309',
        badge: '-' + desc.toLocaleString('pt-BR') + '%',
        sub: 'Economia na cota única: ' + moeda(econ) + ' · Em 5x: ' + moeda(parc5) + '/mês',
        rodape: 'Alíquota editável (padrão de passeio; motos, utilitários e elétricos variam por UF).'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'valor', ipva: ipvaCheio });
    } else {
      var cheio = num($('c-ipva'));
      var dPct = num($('c-desc'));
      var nParc = parseInt(($('c-parc') && $('c-parc').value) || '5', 10);
      var cdiLiq = num($('c-cdi'));
      if (!isFinite(dPct) || dPct < 0) dPct = 0;
      if (!isFinite(cdiLiq) || cdiLiq < 0) cdiLiq = 10.0;

      if (!(cheio > 0)) {
        resMain.textContent = '—';
        resSub.textContent = 'Informe o valor cheio do IPVA e o desconto à vista para comparar com o parcelamento.';
        resGrid.innerHTML = '';
        lastCopy = '';
        window.IpvaVisual.render(fig, null);
        if (window.Kit && Kit.show) Kit.show(null);
        return;
      }

      var rMes = Math.pow(1 + cdiLiq / 100, 1 / 12) - 1;
      var parc = cheio / nParc;
      // Valor presente das parcelas (1ª paga hoje, demais nos meses 1..n-1)
      var vpParcelado = 0;
      for (var k = 0; k < nParc; k++) {
        vpParcelado += parc / Math.pow(1 + rMes, k);
      }
      var vista = cheio * (1 - dPct / 100);
      var dif = vpParcelado - vista;
      var melhorVista = dif >= 0;
      var ganho = Math.abs(dif);
      var veredito = melhorVista ? 'Vale mais pagar à vista' : 'Vale mais parcelar';

      resMain.textContent = veredito;
      resMain.setAttribute('data-peek-value', veredito);
      resSub.textContent = 'Vantagem líquida estimada de ' + moeda(ganho) + ' considerando ' + cdiLiq.toLocaleString('pt-BR') + '% a.a. líquido';
      resGrid.innerHTML = tiles([
        ['Cota única (' + dPct.toLocaleString('pt-BR') + '% desc.)', moeda(vista)],
        ['Parcelado (' + nParc + 'x)', moeda(parc) + '/mês'],
        ['Custo presente parcelado', moeda(vpParcelado)],
        ['Vantagem financeira', moeda(ganho)]
      ]);
      lastCopy = 'IPVA Claro — ' + veredito + ' (vantagem líquida de ' + moeda(ganho) + '): à vista ' + moeda(vista) + ' vs. ' + nParc + 'x de ' + moeda(parc) + ' (VP ' + moeda(vpParcelado) + ' a ' + cdiLiq + '% a.a.).';

      window.IpvaVisual.render(fig, {
        titulo: veredito + ' (+' + moeda(ganho) + ')',
        ratio: Math.min(1, vista / Math.max(vista, vpParcelado)),
        color: melhorVista ? '#047857' : '#0369A1',
        badge: melhorVista ? 'À vista' : (nParc + 'x'),
        sub: 'À vista: ' + moeda(vista) + ' · Valor presente em ' + nParc + 'x: ' + moeda(vpParcelado),
        rodape: 'Assume 1ª parcela à vista e saldo restante aplicado a ' + cdiLiq.toLocaleString('pt-BR') + '% a.a. líquido.'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'comp', melhorVista: melhorVista });
    }
  }

  function exemplo() {
    if (modoAtual() === 'valor') {
      $('i-fipe').value = '65000';
      $('i-uf').value = 'SP';
      syncUf();
    } else {
      $('c-ipva').value = '2600';
      $('c-desc').value = '3';
      $('c-parc').value = '5';
      $('c-cdi').value = '10,5';
      calc();
    }
  }

  function limpar() {
    ['i-fipe', 'c-ipva'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  if ($('i-uf')) {
    $('i-uf').addEventListener('change', syncUf);
    $('i-uf').addEventListener('ct-change', syncUf);
  }
  ['i-fipe', 'i-aliq', 'i-desc', 'c-ipva', 'c-desc', 'c-parc', 'c-cdi'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#comparar' && elModo) elModo.value = 'comp';
  syncModo();
})();
