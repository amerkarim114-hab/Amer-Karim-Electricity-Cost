import { calculate } from './core.mjs';

const element = id => document.getElementById(id);
const read = id => element(id).valueAsNumber;
const format = new Intl.NumberFormat('en', {maximumSignificantDigits: 6});
const scientific = new Intl.NumberFormat('en', {notation:'scientific',maximumSignificantDigits:5});
const number = value => (Math.abs(value) >= 1e6 || (value !== 0 && Math.abs(value) < .001) ? scientific : format).format(value);
const messages = {
  INVALID_INPUT: 'Enter a nonnegative number in each numeric field. A day has at most 24 hours. Voltage and the aggregate day count must be positive.',
  OUT_OF_RANGE: 'The numbers are outside the calculation range. Try typical appliance values.',
};

function make(tag,text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function list(entries) {
  const dl = make('dl');
  for (const [label,value] of entries) dl.append(make('dt',label),make('dd',value));
  return dl;
}

function mount(id, calculateView) {
  const region = element(id);
  const update = () => {
    try { region.replaceChildren(calculateView()); }
    catch (cause) {
      if (!Object.hasOwn(messages,cause.message)) throw cause;
      const error = make('p',messages[cause.message]);
      error.className = 'err';
      region.replaceChildren(error);
    }
  };
  region.closest('form').addEventListener('submit',event => { event.preventDefault(); update(); });
  update();
}

mount('outOne',() => {
  const input = ['pw','ph','pd','pp'].map(read);
  const [kwh,daily,cost,dailyCost,joules] = calculate('cost',input);
  const [watts,,days,price] = input;
  return list([
    ['Power',`${number(watts)} W`],['Energy per day',`${number(daily)} kWh`],
    [`Energy over ${number(days)} days`,`${number(kwh)} kWh`],['Energy in joules',`${number(joules)} J`],
    ['Price per kWh',number(price)],['Cost per day',number(dailyCost)],[`Cost over ${number(days)} days`,number(cost)],
  ]);
});

mount('outMulti',() => {
  const price = read('pp2'), days = read('pd2');
  const appliances = [1,2,3].map(index => ({
    name:element(`n${index}`).value.trim() || `Appliance ${index}`,
    watts:read(`a${index}`),hours:read(`h${index}`),
  }));
  const [energy,cost,...rows] = calculate('total',[price,days,...appliances.flatMap(row => [row.watts,row.hours])]);
  const table = make('table');
  const caption = make('caption',`Energy and cost over ${number(days)} days`);
  const head = make('thead'), headings = make('tr');
  for (const label of ['Appliance','W','Hours/day','kWh','Cost']) {
    const column = make('th',label); column.scope = 'col'; headings.append(column);
  }
  head.append(headings);
  const body = make('tbody');
  for (const [index,item] of appliances.entries()) {
    const row = make('tr');
    const label = make('th',item.name); label.scope='row'; row.append(label);
    for (const value of [item.watts,item.hours,rows[index*2],rows[index*2+1]]) row.append(make('td',number(value)));
    body.append(row);
  }
  const foot = make('tfoot'), summary = make('tr'), label = make('th','Total');
  label.scope='row'; label.colSpan=3;
  summary.append(label,make('td',number(energy)),make('td',number(cost))); foot.append(summary);
  table.append(caption,head,body,foot);
  return table;
});

mount('outFuse',() => {
  const [amps,resistance] = calculate('current',['fp','fv'].map(read));
  return list([['Ideal current',`${number(amps)} A`],['Equivalent resistance',resistance === undefined ? 'Not defined at zero power' : `${number(resistance)} Ω`]]);
});
