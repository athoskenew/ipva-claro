window.IpvaVisual = (function () {
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function render(el, st) {
    if (!el) return;
    if (!st) {
      el.innerHTML = '<svg viewBox="0 0 520 150" role="img" aria-label="Resumo visual do IPVA">' +
        '<rect x="10" y="14" width="500" height="122" rx="16" fill="var(--s2,#f1f5f9)"/>' +
        '<text x="260" y="72" text-anchor="middle" fill="var(--mut,#64748b)" font-size="16" font-weight="600">Informe o valor FIPE e o estado (UF)</text>' +
        '<text x="260" y="96" text-anchor="middle" fill="var(--mut,#64748b)" font-size="13">O gráfico compara IPVA cheio, desconto à vista e parcelas</text>' +
        '</svg>';
      return;
    }
    var w1 = Math.max(16, Math.min(440, Math.round((st.ratio || 1) * 440)));
    el.innerHTML =
      '<svg viewBox="0 0 520 150" role="img" aria-label="' + esc(st.titulo) + '">' +
      '<rect x="10" y="10" width="500" height="130" rx="16" fill="var(--s2,#f1f5f9)"/>' +
      '<text x="30" y="38" fill="var(--fg,#0f172a)" font-size="15" font-weight="700">' + esc(st.titulo) + '</text>' +
      '<rect x="30" y="54" width="440" height="28" rx="14" fill="#cbd5e1"/>' +
      '<rect x="30" y="54" width="' + w1 + '" height="28" rx="14" fill="' + (st.color || '#B45309') + '"/>' +
      '<text x="480" y="73" text-anchor="end" fill="' + (st.color || '#B45309') + '" font-size="13" font-weight="700">' + esc(st.badge || '') + '</text>' +
      '<text x="30" y="106" fill="var(--mut,#475569)" font-size="13" font-weight="600">' + esc(st.sub) + '</text>' +
      '<text x="30" y="126" fill="var(--mut,#64748b)" font-size="12">' + esc(st.rodape) + '</text>' +
      '</svg>';
  }
  return { render: render };
})();
