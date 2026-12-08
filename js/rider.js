(() => {
  const section = document.getElementById('rider');
  if (!section) return;
  const source = section.dataset.rider || 'data/rider.json';

  function localized(value, format = text => text) {
    if (typeof value !== 'object') return [format(String(value))];
    return Object.entries(value).map(([lang, text]) => {
      const span = document.createElement('span');
      span.lang = lang;
      span.textContent = format(text);
      return span;
    });
  }

  const firstText = value => typeof value === 'object' ? Object.values(value)[0] : value;
  const countOf = value => firstText(value).match(/^(\d+) × /)?.[1];
  const withoutCount = text => text.replace(/^\d+ × /, '');

  function group({ title, items }) {
    const div = document.createElement('div');
    div.className = 'rider-group';
    const heading = document.createElement('h4');
    heading.append(...localized(title));
    div.append(heading, groupItems(items));
    return div;
  }

  function groupItems(items) {
    const ul = document.createElement('ul');
    ul.className = 'rider-items';
    items.forEach(item => {
      const li = document.createElement('li');
      const count = countOf(item);
      if (count) {
        const qty = document.createElement('span');
        qty.className = 'rider-qty';
        qty.textContent = `${count}×`;
        li.append(qty);
      }
      li.append(...localized(item, withoutCount));
      ul.append(li);
    });
    return ul;
  }

  function list(items) {
    const ul = document.createElement('ul');
    ul.className = 'rider-list';
    items.forEach(item => {
      const li = document.createElement('li');
      li.append(...localized(item));
      ul.append(li);
    });
    return ul;
  }

  function inputRow(input) {
    const tr = document.createElement('tr');
    const cells = [input.ch, input.instrument, input.source, input.stand || '–'];
    if ('effects' in input) cells.push(input.effects || '–');
    if ('plot' in input) cells.push(input.plot);
    cells.forEach(value => {
      const td = document.createElement('td');
      td.append(...localized(value));
      tr.append(td);
    });
    return tr;
  }

  function plotLabels({ width, height, labels }) {
    const layer = document.querySelector('#rider-plot .rider-plot-labels');
    if (!layer) return;
    layer.append(...labels.map(({ type, text, x, y, align }) => {
      const span = document.createElement('span');
      span.className = `rider-plot-label rider-plot-${type}`;
      if (align) span.classList.add(`rider-plot-${align}`);
      span.append(...localized(text));
      span.style.left = `${(x / width) * 100}%`;
      span.style.top = `${(y / height) * 100}%`;
      return span;
    }));
  }

  fetch(source)
    .then(response => {
      if (!response.ok) throw new Error(`${source}: ${response.status}`);
      return response.json();
    })
    .then(rider => {
      document.getElementById('rider-show').append(...rider.showInfo.map(group));
      document.getElementById('rider-equipment').append(...rider.equipment.map(group));
      document.getElementById('rider-comments').append(list(rider.comments));
      document.getElementById('rider-inputs').append(...rider.inputs.map(inputRow));
      if (rider.stagePlot) plotLabels(rider.stagePlot);
      section.classList.add('is-filled');
    })
    .catch(error => console.error(error));
})();
