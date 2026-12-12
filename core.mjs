function energy(watts, hours) {
  const wattHours = watts * hours;
  return [wattHours / 1000, wattHours * 3600, wattHours];
}

export function calculate(mode, values) {
  if (values.some(value => !Number.isFinite(value) || value < 0)) throw new RangeError('INVALID_INPUT');
  const need = valid => { if (!valid) throw new RangeError('INVALID_INPUT'); };
  const [a,b,c,d] = values;
  let result;
  switch (mode) {
    case 'energy':
      need(values.length === 2);
      result = energy(a,b);
      break;
    case 'cost': {
      need(values.length === 4 && b <= 24);
      const [daily] = energy(a,b);
      const [kwh,joules] = energy(a,b*c);
      result = [kwh,daily,kwh*d,daily*d,joules];
      break;
    }
    case 'total': {
      need(values.length >= 4 && values.length <= 202 && values.length % 2 === 0 && b > 0);
      const rows = [];
      let sum = 0;
      for (let i=2; i<values.length; i+=2) {
        need(values[i+1] <= 24);
        const [kwh] = energy(values[i],values[i+1]*b);
        rows.push(kwh,kwh*a);
        sum += kwh;
      }
      result = [sum,sum*a,...rows];
      break;
    }
    case 'current':
      need(values.length === 2 && b > 0);
      result = a === 0 ? [0] : [a/b,b/(a/b)];
      break;
    default: throw new RangeError('UNKNOWN_MODE');
  }
  if (!result.every(Number.isFinite)) throw new RangeError('OUT_OF_RANGE');
  return result;
}
