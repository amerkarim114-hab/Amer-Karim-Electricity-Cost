(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PowerLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }

  // Energy used by an appliance: power in watts, time in hours.
  function energy(powerW, hours) {
    if (!fin(powerW) || powerW < 0) return { ok: false, reason: 'The power must be zero or more watts.' };
    if (!fin(hours) || hours < 0) return { ok: false, reason: 'The time must be zero or more hours.' };
    var kwh = powerW * hours / 1000;
    return { ok: true, kwh: kwh, joules: powerW * hours * 3600, wh: powerW * hours };
  }

  function cost(powerW, hoursPerDay, days, pricePerKwh) {
    var e = energy(powerW, hoursPerDay * days);
    if (!e.ok) return e;
    if (!fin(pricePerKwh) || pricePerKwh < 0) return { ok: false, reason: 'The price per kWh must be zero or more.' };
    if (!fin(days) || days < 0) return { ok: false, reason: 'The number of days must be zero or more.' };
    return {
      ok: true, kwh: e.kwh, perDay: energy(powerW, hoursPerDay).kwh, cost: e.kwh * pricePerKwh,
      costPerDay: energy(powerW, hoursPerDay).kwh * pricePerKwh, joules: e.joules,
      pricePerKwh: pricePerKwh, days: days, hoursPerDay: hoursPerDay, powerW: powerW
    };
  }

  // Add up several appliances at once.
  function total(list, pricePerKwh, days) {
    if (!fin(pricePerKwh) || pricePerKwh < 0) return { ok: false, reason: 'The price per kWh must be zero or more.' };
    if (!fin(days) || days <= 0) return { ok: false, reason: 'The number of days must be more than zero.' };
    var rows = [], sumKwh = 0, i;
    for (i = 0; i < list.length; i++) {
      var item = list[i];
      if (!fin(item.powerW) || item.powerW < 0) return { ok: false, reason: 'Appliance ' + (i + 1) + ': the power must be zero or more watts.' };
      if (!fin(item.hoursPerDay) || item.hoursPerDay < 0) return { ok: false, reason: 'Appliance ' + (i + 1) + ': the hours per day must be zero or more.' };
      var e = energy(item.powerW, item.hoursPerDay * days);
      sumKwh += e.kwh;
      rows.push({ name: item.name || ('Appliance ' + (i + 1)), powerW: item.powerW, hoursPerDay: item.hoursPerDay, kwh: e.kwh, cost: e.kwh * pricePerKwh });
    }
    return { ok: true, rows: rows, kwh: sumKwh, cost: sumKwh * pricePerKwh, days: days, pricePerKwh: pricePerKwh, count: rows.length };
  }

  // Which fuse or breaker a device needs, from its power at a given mains voltage.
  function current(powerW, volts) {
    if (!fin(powerW) || powerW < 0) return { ok: false, reason: 'The power must be zero or more watts.' };
    if (!fin(volts) || volts <= 0) return { ok: false, reason: 'The voltage must be more than zero.' };
    var amps = powerW / volts;
    var sizes = [1, 2, 3, 5, 6, 10, 13, 16, 20, 25, 32];
    var pick = null, i;
    for (i = 0; i < sizes.length; i++) if (sizes[i] >= amps) { pick = sizes[i]; break; }
    return { ok: true, amps: amps, fuse: pick, resistance: volts * volts / powerW };
  }

  return { energy: energy, cost: cost, total: total, current: current };
});
