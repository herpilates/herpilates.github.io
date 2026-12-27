// People needed so a class covers the room and the instructor's own pay.
(function (r) {
  function need(x) {
    const net = x.price / (1 + x.vat / 100) - x.price * x.fee / 100;
    const cost = x.room + x.pay;
    if (net <= 0) return { net, cost, min: null };
    const min = Math.max(1, Math.ceil(cost / net - 1e-9));
    return { net, cost, min, fits: min <= x.places, full: x.places * net - x.room };
  }
  r.need = need; if (typeof module !== 'undefined') module.exports = need;
})(typeof window !== 'undefined' ? window : globalThis);
