// Report page: computes every number on the page from the dataset file.
(function () {
  'use strict';

  var DATA_URL = 'data/college_town_home_sales.csv';
  var MIN_PRICE = 10000;     // valid price: $10,000 to $5,000,000 inclusive
  var MAX_PRICE = 5000000;
  var BIG_SALE = 1000000;    // used to explain Question 2
  var HUGE_SALE = 5000000;

  // Splits CSV text into rows of fields. Handles quoted fields with commas and "" escapes.
  function parseCsv(text) {
    var rows = [], row = [], field = '', inQuotes = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQuotes) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
        } else {
          field += c;
        }
      } else if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field); field = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field); rows.push(row); row = []; field = '';
      } else {
        field += c;
      }
    }
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  }

  function median(values) {
    var s = values.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function mean(values) {
    var total = 0;
    for (var i = 0; i < values.length; i++) total += values[i];
    return total / values.length;
  }

  function sum(values) { return mean(values) * values.length; }

  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function number(n) { return Math.round(n).toLocaleString('en-US'); }
  function percent(n) { return n.toFixed(1) + '%'; }

  // Joins names as "A", "A and B", or "A, B, and C".
  function joinNames(names) {
    if (names.length === 1) return names[0];
    if (names.length === 2) return names[0] + ' and ' + names[1];
    return names.slice(0, -1).join(', ') + ', and ' + names[names.length - 1];
  }

  // Every item tied for the largest value of `key`.
  function topItems(items, key) {
    var best = -Infinity;
    items.forEach(function (item) { if (item[key] > best) best = item[key]; });
    return items.filter(function (item) { return Math.abs(item[key] - best) < 1e-9; });
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function showError(message) {
    document.getElementById('q1-answer').textContent = message;
    document.getElementById('q2-answer').textContent = message;
    document.getElementById('q3-answer').textContent = message;
    document.getElementById('q4-answer').textContent = message;
    document.getElementById('q5-answer').textContent = message;
    document.getElementById('q6-answer').textContent = message;
    document.getElementById('q7-answer').textContent = message;
    document.getElementById('q8-answer').textContent = message;
    document.getElementById('q9-answer').textContent = message;
    document.getElementById('q10-answer').textContent = message;
    document.getElementById('explore-answer').textContent = message;
    document.getElementById('compare-answer').textContent = message;
  }

  // Returns every item tied for the highest (or lowest) value of `key`.
  function extremeItems(items, key, highest) {
    var best = highest ? -Infinity : Infinity;
    items.forEach(function (item) {
      if (highest ? item[key] > best : item[key] < best) best = item[key];
    });
    return items.filter(function (item) { return Math.abs(item[key] - best) < 1e-9; });
  }

  // Linear-interpolation percentile of an already sorted array, p between 0 and 1.
  function percentile(sorted, p) {
    var idx = (sorted.length - 1) * p;
    var lo = Math.floor(idx), hi = Math.ceil(idx);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
  }

  // Days, as a whole number when it is one, otherwise to one decimal place.
  function days(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1); }

  // Question 5: box plot of days on market per campus area.
  function drawQ5(items, axisMax) {
    var list = document.getElementById('q5-bars');
    items.forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name + ' ');
      label.appendChild(el('small', null, '(' + number(c.n) + ' sales)'));

      var track = el('span', 'track');
      var pct = function (v) { return (v / axisMax * 100).toFixed(2) + '%'; };
      var whisker = el('span', 'whisker');
      whisker.style.left = pct(c.p5);
      whisker.style.width = ((c.p95 - c.p5) / axisMax * 100).toFixed(2) + '%';
      var box = el('span', 'box');
      box.style.left = pct(c.p25);
      box.style.width = ((c.p75 - c.p25) / axisMax * 100).toFixed(2) + '%';
      var mark = el('span', 'median-mark');
      mark.style.left = pct(c.median);
      track.appendChild(whisker);
      track.appendChild(box);
      track.appendChild(mark);

      var value = el('span', 'value', 'Median ' + days(c.median) + ' days');
      value.appendChild(el('small', null, 'middle half ' + days(c.p25) + ' to ' + days(c.p75) + ' days'));

      li.appendChild(label);
      li.appendChild(track);
      li.appendChild(value);
      list.appendChild(li);
    });
  }

  function answerQ5(items) {
    var slow = extremeItems(items, 'median', true);
    var fast = extremeItems(items, 'median', false);
    var slowText = slow.length === 1
      ? slow[0].name + ' has the slowest median days on market: ' + days(slow[0].median) +
        ' days, based on ' + number(slow[0].n) + ' sales.'
      : joinNames(slow.map(function (c) { return c.name; })) + ' tie for the slowest median days on market: ' +
        days(slow[0].median) + ' days each.';
    var fastText = fast.length === 1
      ? fast[0].name + ' has the fastest median days on market: ' + days(fast[0].median) +
        ' days, based on ' + number(fast[0].n) + ' sales.'
      : joinNames(fast.map(function (c) { return c.name; })) + ' tie for the fastest median days on market: ' +
        days(fast[0].median) + ' days each.';
    document.getElementById('q5-answer').textContent = slowText + ' ' + fastText;
  }

  // Question 6: tax burden per campus area, as a dot on a shared scale.
  function drawQ6(items, axisMax) {
    var list = document.getElementById('q6-bars');
    items.forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name + ' ');
      label.appendChild(el('small', null, '(' + number(c.n) + ' sales)'));

      var track = el('span', 'track');
      track.appendChild(el('span', 'baseline'));
      var dot = el('span', 'dot');
      dot.style.left = (c.rate / axisMax * 100).toFixed(2) + '%';
      track.appendChild(dot);

      var value = el('span', 'value', c.rate.toFixed(2) + '%');
      value.appendChild(el('small', null, 'tax ' + money(c.tax) + ' on ' + money(c.price) + ' sold'));

      li.appendChild(label);
      li.appendChild(track);
      li.appendChild(value);
      list.appendChild(li);
    });
  }

  function answerQ6(items) {
    var high = extremeItems(items, 'rate', true);
    var low = extremeItems(items, 'rate', false);
    var highText = high.length === 1
      ? high[0].name + ' has the highest tax burden: ' + high[0].rate.toFixed(2) +
        '% of its total sale price.'
      : joinNames(high.map(function (c) { return c.name; })) + ' tie for the highest tax burden: ' +
        high[0].rate.toFixed(2) + '% each.';
    var lowText = low.length === 1
      ? low[0].name + ' has the lowest, at ' + low[0].rate.toFixed(2) + '%.'
      : joinNames(low.map(function (c) { return c.name; })) + ' tie for the lowest, at ' +
        low[0].rate.toFixed(2) + '% each.';
    document.getElementById('q6-answer').textContent = highText + ' ' + lowText;
  }

  // Question 1: median of valid-price sales, one bar per city.
  function drawQ1(cities) {
    var list = document.getElementById('q1-bars');
    var max = cities[0].median;
    cities.forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name + ' ');
      label.appendChild(el('small', null, '(' + number(c.count) + ')'));
      var track = el('span', 'track');
      var fill = el('span', 'fill');
      fill.style.width = (c.median / max * 100).toFixed(2) + '%';
      track.appendChild(fill);
      li.appendChild(label);
      li.appendChild(track);
      li.appendChild(el('span', 'value', money(c.median)));
      list.appendChild(li);
    });
  }

  function answerQ1(cities) {
    var top = topItems(cities, 'median');
    var text;
    if (top.length === 1) {
      text = top[0].name + ' has the highest median sale price: ' + money(top[0].median) +
        ', based on ' + number(top[0].count) + ' valid sales.';
    } else {
      text = joinNames(top.map(function (c) { return c.name; })) +
        ' tie for the highest median sale price: ' + money(top[0].median) + ' each.';
    }
    document.getElementById('q1-answer').textContent = text;
  }

  // Question 2: mean and median of all rows, gap = (mean - median) / median.
  function drawQ2(cities) {
    var list = document.getElementById('q2-bars');
    var maxMean = 0;
    cities.forEach(function (c) { if (c.mean > maxMean) maxMean = c.mean; });
    cities.forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name + ' ');
      label.appendChild(el('small', null, '(' + number(c.count) + ')'));

      var pair = el('span', 'pair');
      var medianTrack = el('span', 'track');
      var medianFill = el('span', 'fill fill-median');
      medianFill.style.width = (c.median / maxMean * 100).toFixed(2) + '%';
      medianTrack.appendChild(medianFill);
      var meanTrack = el('span', 'track');
      var meanFill = el('span', 'fill fill-mean');
      meanFill.style.width = (c.mean / maxMean * 100).toFixed(2) + '%';
      meanTrack.appendChild(meanFill);
      pair.appendChild(medianTrack);
      pair.appendChild(meanTrack);

      var value = el('span', 'value', 'Gap ' + percent(c.gap));
      value.appendChild(el('small', null, 'mean ' + money(c.mean) + ' · median ' + money(c.median)));

      li.appendChild(label);
      li.appendChild(pair);
      li.appendChild(value);
      list.appendChild(li);
    });
  }

  function answerQ2(cities, totals) {
    var top = topItems(cities, 'gap');
    var text;
    if (top.length === 1) {
      text = top[0].name + ' has the largest gap: its mean sale price is ' + percent(top[0].gap) +
        ' above its median (mean ' + money(top[0].mean) + ', median ' + money(top[0].median) + ').';
    } else {
      text = joinNames(top.map(function (c) { return c.name; })) +
        ' tie for the largest gap: ' + percent(top[0].gap) + ' each.';
    }
    document.getElementById('q2-answer').textContent = text;

    var explain = [];
    explain.push('All ' + number(totals.rows) + ' rows are included, with no price rule. ' +
      number(totals.under) + ' sales are under $10,000 (' + number(totals.zero) +
      ' of them $0) and ' + number(totals.over) + ' are over $5,000,000.');
    top.forEach(function (c) {
      var big = c.prices.filter(function (p) { return p >= BIG_SALE; });
      var huge = c.prices.filter(function (p) { return p > HUGE_SALE; });
      var bigDollarShare = sum(big) / sum(c.prices) * 100;
      var highest = Math.max.apply(null, c.prices);
      explain.push(c.name + ': ' + number(big.length) + ' sales (' +
        percent(big.length / c.count * 100) + ' of its sales) are $1,000,000 or more, and they make up ' +
        percent(bigDollarShare) + ' of its total sale dollars. ' + number(huge.length) +
        ' sales are over $5,000,000, the highest at ' + money(highest) + '. A few very expensive sales like these ' +
        'pull the mean up, while the median, set by the middle sale, changes much less.');
    });
    document.getElementById('q2-explain').textContent = explain.join(' ');
  }

  function ordinal(n) {
    var lastTwo = n % 100;
    if (lastTwo >= 11 && lastTwo <= 13) return n + 'th';
    var suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th';
    return n + suffix;
  }

  function signedPercent(n) {
    return (n >= 0 ? '+' : '−') + Math.abs(n).toFixed(1) + '%';
  }

  // Small counts as words at the start of a sentence, larger counts as digits.
  function countWord(n) {
    var words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
    return n < words.length ? words[n] : String(n);
  }

  // Rank 1 is the largest value. Items tied on the value share a rank.
  function rankBy(items, valueKey, rankKey) {
    items.forEach(function (a) {
      a[rankKey] = 1 + items.filter(function (b) { return b[valueKey] > a[valueKey] + 1e-9; }).length;
    });
  }

  // Question 3: rank cities by mean with all rows, then by mean with valid prices.
  // Question 3 as a slope chart. Each line runs from a city's rank with all rows (left) to its rank
  // with valid prices (right). Lines that moved up are blue, lines that moved down are red, and
  // lines that stayed put are grey. Each row is one rank place, so the chart reads top to bottom.
  function drawQ3(items) {
    var box = document.getElementById('q3-list');
    clearList(box);
    var ns = 'http://www.w3.org/2000/svg';
    var W = 360, rowH = 24, top = 34, n = items.length;
    var H = top + n * rowH + 8;
    var xL = 150, xR = 210;
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Slope chart of each city\'s rank by mean sale price, with all rows on the left ' +
      'and valid prices only on the right. The table below gives each rank and mean.');
    svg.setAttribute('class', 'slope-svg');

    var svgText = function (x, y, content, anchor, className) {
      var t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x);
      t.setAttribute('y', y);
      t.setAttribute('text-anchor', anchor);
      if (className) t.setAttribute('class', className);
      t.textContent = content;
      return t;
    };
    svg.appendChild(svgText(xL, 16, 'All rows', 'end', 'slope-head'));
    svg.appendChild(svgText(xR, 16, 'Valid prices', 'start', 'slope-head'));
    svg.appendChild(svgText(xL, 28, 'rank and city', 'end', 'slope-sub'));
    svg.appendChild(svgText(xR, 28, 'rank and city', 'start', 'slope-sub'));

    // Ties share a rank, so tied cities are spread a little apart to keep their labels readable.
    var rowY = function (rank, index, total) {
      var base = top + (rank - 1) * rowH + rowH / 2;
      return base + (index - (total - 1) / 2) * 11;
    };
    var countAt = function (key, rank) {
      return items.filter(function (c) { return c[key] === rank; }).length;
    };
    var seenAll = {}, seenValid = {};
    var placed = items.map(function (c) {
      var ia = seenAll[c.allRank] || 0, iv = seenValid[c.validRank] || 0;
      seenAll[c.allRank] = ia + 1;
      seenValid[c.validRank] = iv + 1;
      return {
        c: c,
        yL: rowY(c.allRank, ia, countAt('allRank', c.allRank)),
        yR: rowY(c.validRank, iv, countAt('validRank', c.validRank))
      };
    });
    // Moved lines are drawn last, so they sit on top of the grey ones.
    placed.sort(function (a, b) { return (b.c.allRank === b.c.validRank) - (a.c.allRank === a.c.validRank); });
    placed.forEach(function (p) {
      var c = p.c;
      var change = c.allRank - c.validRank; // positive means the city moved up
      var kind = change > 0 ? 'up' : change < 0 ? 'down' : 'same';
      var g = document.createElementNS(ns, 'g');
      var title = document.createElementNS(ns, 'title');
      title.textContent = c.name + ': all rows rank ' + c.allRank + ' (mean ' + money(c.allMean) + '); valid prices rank ' +
        c.validRank + ' (mean ' + money(c.validMean) + ').';
      g.appendChild(title);
      var line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', xL + 4);
      line.setAttribute('y1', p.yL.toFixed(1));
      line.setAttribute('x2', xR - 4);
      line.setAttribute('y2', p.yR.toFixed(1));
      line.setAttribute('class', 'slope-line ' + kind);
      g.appendChild(line);
      [[xL + 4, p.yL], [xR - 4, p.yR]].forEach(function (pt) {
        var dot = document.createElementNS(ns, 'circle');
        dot.setAttribute('cx', pt[0]);
        dot.setAttribute('cy', pt[1].toFixed(1));
        dot.setAttribute('r', 3);
        dot.setAttribute('class', 'slope-dot ' + kind);
        g.appendChild(dot);
      });
      g.appendChild(svgText(xL - 10, (p.yL + 4).toFixed(1), c.allRank + '  ' + c.name, 'end', 'slope-label ' + kind));
      g.appendChild(svgText(xR + 10, (p.yR + 4).toFixed(1), c.validRank + '  ' + c.name, 'start', 'slope-label ' + kind));
      svg.appendChild(g);
    });
    box.appendChild(svg);

    // The same numbers as text, in the order of the all-rows rank.
    var table = el('table', 'results q3-table');
    var head = el('thead');
    var headRow = el('tr');
    ['City', 'Rank, all rows to valid prices', 'Mean, all rows', 'Mean, valid prices'].forEach(function (label) {
      var th = el('th', null, label);
      th.setAttribute('scope', 'col');
      headRow.appendChild(th);
    });
    head.appendChild(headRow);
    table.appendChild(head);
    var tbody = el('tbody');
    items.forEach(function (c) {
      var tr = el('tr');
      var th = el('th', null, c.name);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', null, c.allRank + ' to ' + c.validRank));
      tr.appendChild(el('td', null, money(c.allMean)));
      tr.appendChild(el('td', null, money(c.validMean)));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    box.appendChild(table);
  }

  function answerQ3(items) {
    var changed = items.filter(function (c) { return c.allRank !== c.validRank; });
    var text;
    if (changed.length === 0) {
      text = 'No city changes rank when the price rule is applied.';
    } else {
      text = countWord(changed.length) + (changed.length === 1 ? ' city changes' : ' cities change') +
        ' rank when the price rule is applied. ' + changed.map(function (c) {
          var places = Math.abs(c.allRank - c.validRank);
          return c.name + (c.validRank > c.allRank ? ' falls ' : ' rises ') + places +
            (places === 1 ? ' place' : ' places') + ', from ' + ordinal(c.allRank) +
            ' with all rows to ' + ordinal(c.validRank) + ' with valid prices.';
        }).join(' ') + ' The other cities keep their rank.';
    }
    document.getElementById('q3-answer').textContent = text;
  }

  // Question 4: percent change in the median valid price, 2024 to 2025, by campus area.
  function drawQ4(items) {
    var list = document.getElementById('q4-bars');
    var maxAbs = 0;
    items.forEach(function (c) { maxAbs = Math.max(maxAbs, Math.abs(c.change)); });
    items.forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name);
      label.appendChild(el('small', null, '2024: ' + number(c.n24) + ' sales · 2025: ' + number(c.n25) + ' sales'));

      var track = el('span', 'track');
      track.appendChild(el('span', 'zero'));
      var bar = el('span', 'bar ' + (c.change >= 0 ? 'up' : 'down'));
      var half = Math.abs(c.change) / maxAbs * 50;
      bar.style.left = (c.change >= 0 ? 50 : 50 - half).toFixed(2) + '%';
      bar.style.width = half.toFixed(2) + '%';
      track.appendChild(bar);

      var value = el('span', 'value', signedPercent(c.change));
      value.appendChild(el('small', null, money(c.median2024) + ' to ' + money(c.median2025)));

      li.appendChild(label);
      li.appendChild(track);
      li.appendChild(value);
      list.appendChild(li);
    });
  }

  function answerQ4(items) {
    var top = topItems(items, 'change');
    var decreases = items.filter(function (c) { return c.change < 0; });
    var minSales = Math.min.apply(null, items.map(function (c) { return Math.min(c.n24, c.n25); }));

    var text;
    if (top.length === 1) {
      text = top[0].name + ' had the largest increase: its median valid sale price rose ' +
        signedPercent(top[0].change).replace('+', '') + ', from ' + money(top[0].median2024) +
        ' in 2024 to ' + money(top[0].median2025) + ' in 2025.';
    } else {
      text = joinNames(top.map(function (c) { return c.name; })) + ' tie for the largest increase, ' +
        signedPercent(top[0].change) + ' each.';
    }
    if (decreases.length === 0) {
      text += ' No campus area had a decrease.';
    } else {
      text += ' ' + countWord(decreases.length) + (decreases.length === 1 ? ' campus area had' : ' campus areas had') +
        ' a decrease: ' + joinNames(decreases.map(function (c) {
          return c.name + ' (' + signedPercent(c.change) + ')';
        })) + '.';
    }
    text += ' Every campus area has at least ' + number(minSales) + ' valid sales in each year.';
    document.getElementById('q4-answer').textContent = text;
  }

  // Questions 7 and 8 use these: every valid-price sale, with its city, bedrooms and days on market.
  var q78 = { records: [], cities: [] };

  // Shareable settings: the Question 7 and 8 inputs are kept in the page address, for example
  // ?beds=3&min=10000&max=400000, so a copied link opens with the same settings.
  // Questions 9 and 10 add city, year, campus, budget and minbeds, for example ?city=Gainesville%2C+FL&year=2025.
  // Explore filters use the f prefix, and the comparison uses ca and cb. Table sort uses tsort and tdir.
  var SETTING_PARAMS = {
    'q7-beds': 'beds', 'q8-min': 'min', 'q8-max': 'max',
    'q9-city': 'city', 'q9-year': 'year',
    'q10-campus': 'campus', 'q10-budget': 'budget', 'q10-beds': 'minbeds',
    'f-level': 'flevel', 'f-loc': 'floc', 'f-year': 'fyear', 'f-beds': 'fbeds',
    'f-pmin': 'fpmin', 'f-pmax': 'fpmax', 'f-amin': 'famin', 'f-amax': 'famax',
    'f-garage': 'fgarage', 'f-basement': 'fbasement', 'f-fireplace': 'ffireplace',
    'c-a': 'ca', 'c-b': 'cb'
  };

  // Copies the input values into the address, leaving any other parameters as they are.
  // An empty input removes its parameter.
  function saveSettingsToUrl() {
    var params = new URLSearchParams(window.location.search);
    Object.keys(SETTING_PARAMS).forEach(function (id) {
      var value = document.getElementById(id).value.trim();
      if (value === '') params.delete(SETTING_PARAMS[id]); else params.set(SETTING_PARAMS[id], value);
    });
    params.set('tsort', ex.sortKey);
    params.set('tdir', ex.sortDir);
    var query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + (query ? '?' + query : '') + window.location.hash);
  }

  // Fills the inputs from the address. A number input ignores a value that is not a number. A dropdown
  // ignores a value that is not one of its choices.
  function loadSettingsFromUrl() {
    var params = new URLSearchParams(window.location.search);
    Object.keys(SETTING_PARAMS).forEach(function (id) {
      var raw = params.get(SETTING_PARAMS[id]);
      if (raw === null) return;
      raw = raw.trim();
      var node = document.getElementById(id);
      if (node.tagName === 'SELECT') {
        if (Array.prototype.some.call(node.options, function (o) { return o.value === raw; })) node.value = raw;
      } else if (raw === '' || !isNaN(Number(raw))) {
        node.value = raw;
      }
    });
  }

  function clearList(list) {
    while (list.firstChild) list.removeChild(list.firstChild);
  }

  function bedroomsText(n) { return n + (n === 1 ? ' bedroom' : ' bedrooms'); }

  // Question 7: median valid sale price per city, for homes with exactly the chosen number of bedrooms.
  function drawQ7() {
    var answer = document.getElementById('q7-answer');
    var list = document.getElementById('q7-bars');
    var raw = document.getElementById('q7-beds').value.trim();
    var beds = Number(raw);
    clearList(list);
    if (raw === '' || !Number.isInteger(beds) || beds < 0) {
      answer.textContent = 'Enter a whole number of bedrooms, such as 3, to see the answer.';
      return;
    }

    var cities = q78.cities.map(function (name) {
      var prices = [];
      q78.records.forEach(function (r) {
        if (r.city === name && r.beds === beds) prices.push(r.price);
      });
      return { name: name, n: prices.length, median: prices.length ? median(prices) : null };
    });
    var byName = function (a, b) { return a.name.localeCompare(b.name); };
    var withSales = cities.filter(function (c) { return c.n > 0; })
      .sort(function (a, b) { return a.median - b.median || byName(a, b); });
    var noSales = cities.filter(function (c) { return c.n === 0; }).sort(byName);
    var max = withSales.length ? withSales[withSales.length - 1].median : 0;

    withSales.concat(noSales).forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name + ' ');
      label.appendChild(el('small', null, '(' + number(c.n) + ' sales)'));
      var track = el('span', 'track');
      if (c.n > 0) {
        var fill = el('span', 'fill');
        fill.style.width = (c.median / max * 100).toFixed(2) + '%';
        track.appendChild(fill);
      }
      li.appendChild(label);
      li.appendChild(track);
      li.appendChild(el('span', 'value', c.n > 0 ? money(c.median) : 'No sales'));
      list.appendChild(li);
    });

    if (withSales.length === 0) {
      answer.textContent = 'No sale in these cities has ' + bedroomsText(beds) +
        ' and a valid price ($10,000 to $5,000,000).';
      return;
    }
    var low = extremeItems(withSales, 'median', false);
    answer.textContent = low.length === 1
      ? low[0].name + ' has the lowest median sale price for ' + bedroomsText(beds) + ': ' +
        money(low[0].median) + ', based on ' + number(low[0].n) + ' valid sales.'
      : joinNames(low.map(function (c) { return c.name; })) + ' tie for the lowest median sale price for ' +
        bedroomsText(beds) + ': ' + money(low[0].median) + ' each.';
  }

  // Question 8: median days on market per city, for sales with a price in the chosen range.
  function drawQ8() {
    var answer = document.getElementById('q8-answer');
    var list = document.getElementById('q8-bars');
    var minRaw = document.getElementById('q8-min').value.trim();
    var maxRaw = document.getElementById('q8-max').value.trim();
    clearList(list);
    var lo = MIN_PRICE, hi = MAX_PRICE;
    if (minRaw !== '') lo = Math.max(MIN_PRICE, Number(minRaw));
    if (maxRaw !== '') hi = Math.min(MAX_PRICE, Number(maxRaw));
    if (isNaN(lo) || isNaN(hi)) {
      answer.textContent = 'Enter a price in dollars for the minimum and for the maximum.';
      return;
    }

    var cities = q78.cities.map(function (name) {
      var days = [];
      q78.records.forEach(function (r) {
        if (r.city === name && r.dom !== null && r.price >= lo && r.price <= hi) days.push(r.dom);
      });
      return { name: name, n: days.length, median: days.length ? median(days) : null };
    });
    var byName = function (a, b) { return a.name.localeCompare(b.name); };
    var withSales = cities.filter(function (c) { return c.n > 0; })
      .sort(function (a, b) { return a.median - b.median || byName(a, b); });
    var noSales = cities.filter(function (c) { return c.n === 0; }).sort(byName);
    var top = withSales.length ? withSales[withSales.length - 1].median : 10;
    var axisMax = Math.max(10, Math.ceil(top / 10) * 10);
    var pct = function (v) { return (v / axisMax * 100).toFixed(2) + '%'; };

    withSales.concat(noSales).forEach(function (c) {
      var li = el('li');
      var label = el('span', 'label', c.name + ' ');
      label.appendChild(el('small', null, c.n > 0 ? '(' + number(c.n) + ' sales)' : '(no sales)'));
      var track = el('span', 'track');
      track.appendChild(el('span', 'baseline'));
      if (c.n > 0) {
        var dot = el('span', 'dot');
        dot.style.left = pct(c.median);
        track.appendChild(dot);
      }
      var value = c.n > 0 ? el('span', 'value', days(c.median) + ' days') : el('span', 'value', 'No sales');
      if (c.n > 0) value.appendChild(el('small', null, 'based on ' + number(c.n) + ' sales'));
      li.appendChild(label);
      li.appendChild(track);
      li.appendChild(value);
      list.appendChild(li);
    });

    var range = 'sales priced from ' + money(lo) + ' to ' + money(hi);
    if (lo > hi) {
      answer.textContent = 'No sale fits this range, because the minimum is above the maximum, ' +
        'or the maximum is below $10,000.';
      return;
    }
    if (withSales.length === 0) {
      answer.textContent = 'No ' + range + ' has both a list date and a contract date.';
      return;
    }
    var fast = extremeItems(withSales, 'median', false);
    answer.textContent = fast.length === 1
      ? fast[0].name + ' has the shortest median days on market: ' + days(fast[0].median) +
        ' days, based on ' + number(fast[0].n) + ' ' + range + '.'
      : joinNames(fast.map(function (c) { return c.name; })) + ' tie for the shortest median days on market: ' +
        days(fast[0].median) + ' days each, for ' + range + '.';
  }

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  // Question 9 uses every row with a sale_date: city, year and month (0 to 11) of the sale.
  var q9 = { records: [], cities: [] };
  // Question 10 uses every valid-price sale: campus area, miles to campus, price and bedrooms.
  var q10 = { records: [], campuses: [] };

  // Question 9: sales per month for one city and year, every row with a sale date.
  function drawQ9() {
    var answer = document.getElementById('q9-answer');
    var list = document.getElementById('q9-bars');
    var city = document.getElementById('q9-city').value;
    var raw = document.getElementById('q9-year').value.trim();
    clearList(list);
    var year = Number(raw);
    if (raw === '' || !Number.isInteger(year)) {
      answer.textContent = 'Enter a whole year, such as 2025, to see the answer.';
      return;
    }

    var counts = MONTHS.map(function () { return 0; });
    q9.records.forEach(function (r) {
      if (r.city === city && r.year === year) counts[r.month]++;
    });
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    var max = Math.max.apply(null, counts);

    MONTHS.forEach(function (month, i) {
      var li = el('li');
      li.appendChild(el('span', 'label', month));
      var track = el('span', 'track');
      var fill = el('span', 'fill');
      fill.style.width = (max > 0 ? counts[i] / max * 100 : 0).toFixed(2) + '%';
      track.appendChild(fill);
      li.appendChild(track);
      li.appendChild(el('span', 'value', number(counts[i])));
      list.appendChild(li);
    });

    if (total === 0) {
      answer.textContent = 'No sales in ' + city + ' have a sale date in ' + year + '.';
      return;
    }
    var top = [];
    MONTHS.forEach(function (month, i) { if (counts[i] === max) top.push(month); });
    var prefix = 'In ' + city + ' in ' + year + ', ';
    answer.textContent = top.length === 1
      ? prefix + top[0] + ' has the most sales: ' + number(max) + ' of the ' + number(total) + ' sales with a sale date that year.'
      : prefix + joinNames(top) + ' tie for the most sales: ' + number(max) + ' each, out of ' +
        number(total) + ' sales with a sale date that year.';
  }

  // Question 10: median miles to campus for one campus area, a maximum budget and a minimum bedroom count.
  function drawQ10() {
    var answer = document.getElementById('q10-answer');
    var list = document.getElementById('q10-bars');
    var campus = document.getElementById('q10-campus').value;
    var budgetRaw = document.getElementById('q10-budget').value.trim();
    var bedsRaw = document.getElementById('q10-beds').value.trim();
    clearList(list);
    var budget = Number(budgetRaw);
    var minBeds = Number(bedsRaw);
    if (budgetRaw === '' || isNaN(budget)) {
      answer.textContent = 'Enter a maximum budget in dollars, such as 400000, to see the answer.';
      return;
    }
    if (bedsRaw === '' || !Number.isInteger(minBeds) || minBeds < 0) {
      answer.textContent = 'Enter a whole number of bedrooms, such as 3, to see the answer.';
      return;
    }

    // The price scope always applies, so a budget above $5,000,000 is capped there.
    var hi = Math.min(budget, MAX_PRICE);
    var miles = [];
    var bands = [];
    for (var b = 0; b < 16; b++) bands.push(0);
    q10.records.forEach(function (r) {
      if (r.campus === campus && r.price >= MIN_PRICE && r.price <= hi && r.beds >= minBeds) {
        miles.push(r.miles);
        bands[Math.min(15, Math.floor(r.miles))]++;
      }
    });
    var maxBand = Math.max.apply(null, bands);

    bands.forEach(function (count, b) {
      var li = el('li');
      li.appendChild(el('span', 'label', b + ' to ' + (b + 1) + ' miles'));
      var track = el('span', 'track');
      var fill = el('span', 'fill');
      fill.style.width = (maxBand > 0 ? count / maxBand * 100 : 0).toFixed(2) + '%';
      track.appendChild(fill);
      li.appendChild(track);
      li.appendChild(el('span', 'value', number(count)));
      list.appendChild(li);
    });

    var capNote = budget > MAX_PRICE
      ? ' The budget is capped at $5,000,000, so no sale above that is counted.' : '';
    var conditions = 'sales at ' + campus + ' priced from $10,000 to ' + money(hi) +
      ' with at least ' + bedroomsText(minBeds);
    if (miles.length === 0) {
      answer.textContent = 'No ' + conditions + '.' + capNote;
      return;
    }
    answer.textContent = 'The median distance to campus is ' + median(miles).toFixed(2) +
      ' miles, based on ' + number(miles.length) + ' ' + conditions + '.' + capNote;
  }

  // ---- Explore: site-wide filters, key numbers, map, sales per year, sortable table ----
  // Every sale here has a valid price (the price rule), so each filter only narrows that set.
  var ex = {
    records: [], places: { campus: [], city: [] }, years: [],
    areaMax: 0, sortKey: 'count', sortDir: 'desc'
  };
  var FEATURES = ['garage', 'basement', 'fireplace'];
  var FEATURE_IDS = { garage: 'f-garage', basement: 'f-basement', fireplace: 'f-fireplace' };
  var PLACE_TYPES = { campus: 'campus areas', city: 'cities' };
  var SORT_KEYS = ['name', 'count', 'median', 'mean', 'dom'];
  // The map box: img/us-outline.svg is drawn over exactly this longitude and latitude range
  // (see scripts/make_us_outline.mjs). Keep the two in step.
  var MAP = { lonMin: -126, lonMax: -66, latMin: 24, latMax: 50 };

  function placeOf(level, r) { return level === 'campus' ? r.campus : r.city; }

  function numInput(id, fallback) {
    var raw = document.getElementById(id).value.trim();
    var v = Number(raw);
    return raw === '' || isNaN(v) ? fallback : v;
  }

  function clampTo(v, lo, hi) { return Math.min(Math.max(v, lo), hi); }

  // Reads every Explore filter from the page.
  function readFilters() {
    var yearRaw = document.getElementById('f-year').value;
    var bedsRaw = document.getElementById('f-beds').value;
    var amin = numInput('f-amin', 0), amax = numInput('f-amax', ex.areaMax);
    var f = {
      level: document.getElementById('f-level').value,
      loc: document.getElementById('f-loc').value,
      year: yearRaw === '' ? null : Number(yearRaw),
      beds: bedsRaw === '' ? null : Number(bedsRaw),
      lo: Math.max(MIN_PRICE, numInput('f-pmin', MIN_PRICE)),
      hi: Math.min(MAX_PRICE, numInput('f-pmax', MAX_PRICE)),
      amin: amin,
      amax: amax,
      // The living area range only filters once it is narrowed from its full range.
      areaActive: amin > 0 || amax < ex.areaMax
    };
    FEATURES.forEach(function (k) { f[k] = document.getElementById(FEATURE_IDS[k]).value; });
    return f;
  }

  // Does one sale pass the filters? skipPlace and skipYear leave out that filter.
  function matches(r, f, skipPlace, skipYear) {
    if (!skipPlace && f.loc && placeOf(f.level, r) !== f.loc) return false;
    if (!skipYear && f.year !== null && r.year !== f.year) return false;
    if (f.beds !== null && (r.beds === null || r.beds < f.beds)) return false;
    if (r.price < f.lo || r.price > f.hi) return false;
    if (f.areaActive && (r.area === null || r.area < f.amin || r.area > f.amax)) return false;
    for (var i = 0; i < FEATURES.length; i++) {
      var want = f[FEATURES[i]];
      if (want === 'any') continue;
      var v = r[FEATURES[i]];
      // "unknown" keeps only blank rows. A blank is never treated as "no".
      if (want === 'unknown' ? v !== null : want === 'yes' ? v !== 1 : v !== 0) return false;
    }
    return true;
  }

  function filtered(f, skipPlace, skipYear) {
    return ex.records.filter(function (r) { return matches(r, f, skipPlace, skipYear); });
  }

  function groupByPlace(list, level) {
    var groups = {};
    list.forEach(function (r) {
      var k = placeOf(level, r);
      (groups[k] = groups[k] || []).push(r);
    });
    return groups;
  }

  function summarize(list) {
    var prices = [], doms = [];
    list.forEach(function (r) {
      prices.push(r.price);
      if (r.dom !== null) doms.push(r.dom);
    });
    return {
      n: list.length,
      median: prices.length ? median(prices) : null,
      mean: prices.length ? mean(prices) : null,
      dom: doms.length ? median(doms) : null,
      domN: doms.length
    };
  }

  function cell(text, muted, className) {
    var td = el('td', className || null, text);
    if (muted) td.className = (className ? className + ' ' : '') + 'muted';
    return td;
  }

  // Short names keep the map readable. The table and the answers always use the full name.
  var CAMPUS_SHORT = {
    'Purdue University': 'Purdue',
    'The Pennsylvania State University': 'Penn State',
    'The University of Iowa': 'Iowa',
    'The University of North Carolina at Chapel Hill': 'UNC',
    'University of California, Davis': 'UC Davis',
    'University of Florida': 'Florida',
    'University of Georgia': 'Georgia',
    'University of Illinois Urbana-Champaign': 'Illinois',
    'University of Michigan': 'Michigan',
    'University of Virginia': 'Virginia',
    'University of Wisconsin-Madison': 'Wisconsin'
  };

  function shortName(level, name) {
    if (level === 'city') return name.replace(/, [A-Z]{2}$/, '');
    return CAMPUS_SHORT[name] || name;
  }

  // Map: one button per place, placed by its median coordinates. Clicking a place filters to it.
  function drawMap(f, grouped) {
    var map = document.getElementById('map');
    clearList(map);
    map.appendChild(el('div', 'map-land'));
    ex.places[f.level].forEach(function (p) {
      var count = (grouped[p.name] || []).length;
      var x = (p.lon - MAP.lonMin) / (MAP.lonMax - MAP.lonMin) * 100;
      var y = (MAP.latMax - p.lat) / (MAP.latMax - MAP.latMin) * 100;
      var pressed = f.loc === p.name;
      var btn = el('button', 'map-point');
      btn.type = 'button';
      btn.style.left = x.toFixed(2) + '%';
      btn.style.top = y.toFixed(2) + '%';
      if (x > 60) btn.classList.add('label-left');
      if (count === 0) btn.classList.add('none');
      btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      var text = p.name + ': ' + number(count) + ' sales with these filters';
      btn.title = text;
      btn.setAttribute('aria-label', text);
      btn.appendChild(el('span', 'dot'));
      btn.appendChild(el('span', 'name', shortName(f.level, p.name)));
      btn.addEventListener('click', function () {
        document.getElementById('f-loc').value = pressed ? '' : p.name;
        saveSettingsToUrl();
        drawExplore();
      });
      map.appendChild(btn);
    });
  }

  // Sales per year: every year in the data, so the trend is visible. The year filter is not applied here.
  function drawYears(f) {
    var list = document.getElementById('year-chart');
    clearList(list);
    var counts = {};
    ex.years.forEach(function (y) { counts[y] = 0; });
    filtered(f, false, true).forEach(function (r) { if (r.year !== null) counts[r.year]++; });
    var top = Math.max.apply(null, ex.years.map(function (y) { return counts[y]; }).concat([1]));
    ex.years.forEach(function (y) {
      var li = el('li');
      if (f.year === y) li.className = 'selected';
      li.appendChild(el('span', 'col-value', number(counts[y])));
      var area = el('span', 'bar-area');
      var col = el('span', 'col');
      col.style.height = (counts[y] / top * 100).toFixed(2) + '%';
      area.appendChild(col);
      li.appendChild(area);
      li.appendChild(el('span', 'col-label', String(y)));
      list.appendChild(li);
    });
  }

  // Places table: one row per place of the chosen type. The place filter does not hide rows.
  function drawTable(f, grouped) {
    var body = document.getElementById('results-body');
    clearList(body);
    var key = ex.sortKey, dir = ex.sortDir === 'asc' ? 1 : -1;
    var rows = ex.places[f.level].map(function (p) {
      var s = summarize(grouped[p.name] || []);
      return { name: p.name, count: s.n, median: s.median, mean: s.mean, dom: s.dom };
    });
    rows.sort(function (a, b) {
      var av = a[key], bv = b[key];
      if (av === null || bv === null) {
        if (av === bv) return a.name.localeCompare(b.name);
        return av === null ? 1 : -1; // empty values always go last
      }
      var c = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
      return dir * c || a.name.localeCompare(b.name);
    });
    rows.forEach(function (row) {
      var tr = el('tr');
      if (row.name === f.loc) tr.className = 'selected';
      var th = el('th', null, row.name);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(cell(number(row.count)));
      tr.appendChild(row.count === 0 ? cell('No sales', true) : cell(money(row.median)));
      tr.appendChild(row.count === 0 ? cell('No sales', true, 'wide-only') : cell(money(row.mean), false, 'wide-only'));
      tr.appendChild(row.dom === null ? cell('No data', true) : cell(days(row.dom)));
      body.appendChild(tr);
    });
    document.querySelectorAll('#results-table thead th').forEach(function (th) {
      var btn = th.querySelector('button.sort');
      if (!btn) return;
      th.setAttribute('aria-sort', btn.getAttribute('data-sort') === key
        ? (ex.sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
    });
  }

  // Key numbers, answer, map, chart and table, for the current filters.
  function drawExplore() {
    var f = readFilters();
    var inRange = f.lo <= f.hi && (!f.areaActive || f.amin <= f.amax);
    var list = inRange ? filtered(f, false, false) : [];
    var s = summarize(list);
    var grouped = groupByPlace(inRange ? filtered(f, true, false) : [], f.level);

    document.getElementById('kpi-median').textContent = s.median === null ? 'No sales' : money(s.median);
    document.getElementById('kpi-count').textContent = number(s.n);
    document.getElementById('kpi-dom').textContent = s.dom === null ? 'No data' : days(s.dom) + ' days';

    var scope = f.loc ? f.loc : 'all ' + PLACE_TYPES[f.level];
    var when = f.year === null ? 'in every year' : 'in ' + f.year;
    var text;
    if (!inRange) {
      text = 'The minimum is above the maximum for price or living area, so no sale fits. Change one of them.';
    } else if (s.n === 0) {
      text = 'No sales match these filters for ' + scope + ' ' + when + '. Try a wider price or living area range, or fewer conditions.';
    } else {
      text = number(s.n) + ' sales match these filters for ' + scope + ' ' + when + '. Their median sale price is ' +
        money(s.median) + (s.dom === null
          ? ', and no sale in this set has both dates, so there is no median days on market.'
          : ', and their median days on market is ' + days(s.dom) + ', based on ' + number(s.domN) + ' sales.');
    }
    document.getElementById('explore-answer').textContent = text;

    drawMap(f, grouped);
    drawYears(f);
    drawTable(f, grouped);
  }

  function parsePlace(value) {
    var i = value.indexOf(':');
    return { level: value.slice(0, i), name: value.slice(i + 1) };
  }

  // Compare two places with the Explore filters, except the place filter, so each place counts on its own.
  function drawCompare() {
    var f = readFilters();
    var a = parsePlace(document.getElementById('c-a').value);
    var b = parsePlace(document.getElementById('c-b').value);
    var pool = filtered(f, true, false);
    var sa = summarize(pool.filter(function (r) { return placeOf(a.level, r) === a.name; }));
    var sb = summarize(pool.filter(function (r) { return placeOf(b.level, r) === b.name; }));

    document.getElementById('compare-head-a').textContent = a.name;
    document.getElementById('compare-head-b').textContent = b.name;
    [['a', sa], ['b', sb]].forEach(function (pair) {
      var s = pair[1], side = pair[0];
      document.getElementById('compare-count-' + side).textContent = number(s.n);
      document.getElementById('compare-median-' + side).textContent = s.median === null ? 'No sales' : money(s.median);
      document.getElementById('compare-mean-' + side).textContent = s.mean === null ? 'No sales' : money(s.mean);
      document.getElementById('compare-dom-' + side).textContent = s.dom === null ? 'No data' : days(s.dom) + ' days';
    });

    var text;
    if (sa.n === 0 || sb.n === 0) {
      var empty = sa.n === 0 ? a.name : b.name;
      text = empty + ' has no sales with these filters, so the two places cannot be compared. Change the filters or pick another place.';
    } else {
      text = a.name + ' has ' + number(sa.n) + ' sales and a median sale price of ' + money(sa.median) + '. ' +
        b.name + ' has ' + number(sb.n) + ' sales and a median of ' + money(sb.median) + '. ';
      var diff = sa.median - sb.median;
      if (diff === 0) {
        text += 'The two medians are the same.';
      } else {
        var higher = diff > 0 ? a : b, lower = diff > 0 ? b : a;
        var lowerMedian = diff > 0 ? sb.median : sa.median;
        text += higher.name + ' has the higher median, by ' + money(Math.abs(diff)) + ' (' +
          percent(Math.abs(diff) / lowerMedian * 100) + ' above ' + lower.name + ').';
      }
    }
    document.getElementById('compare-answer').textContent = text;
  }

  function populatePlaces() {
    var level = document.getElementById('f-level').value;
    var select = document.getElementById('f-loc');
    clearList(select);
    var all = el('option', null, 'All ' + PLACE_TYPES[level]);
    all.value = '';
    select.appendChild(all);
    ex.places[level].forEach(function (p) {
      var o = el('option', null, p.name);
      o.value = p.name;
      select.appendChild(o);
    });
    select.value = '';
  }

  function populateYears() {
    var select = document.getElementById('f-year');
    clearList(select);
    var all = el('option', null, 'All years');
    all.value = '';
    select.appendChild(all);
    ex.years.forEach(function (y) {
      var o = el('option', null, String(y));
      o.value = String(y);
      select.appendChild(o);
    });
    select.value = '';
  }

  function populateCompare() {
    ['c-a', 'c-b'].forEach(function (id) {
      var select = document.getElementById(id);
      clearList(select);
      [['campus', 'Campus areas'], ['city', 'Cities']].forEach(function (g) {
        var group = el('optgroup');
        group.label = g[1];
        ex.places[g[0]].forEach(function (p) {
          var o = el('option', null, p.name);
          o.value = g[0] + ':' + p.name;
          group.appendChild(o);
        });
        select.appendChild(group);
      });
    });
    document.getElementById('c-a').value = 'campus:University of Florida';
    document.getElementById('c-b').value = 'campus:University of Michigan';
  }

  // Sets the living area sliders from the number inputs.
  function syncSlidersFromNumbers() {
    document.getElementById('f-amin-range').value = String(clampTo(numInput('f-amin', 0), 0, ex.areaMax));
    document.getElementById('f-amax-range').value = String(clampTo(numInput('f-amax', ex.areaMax), 0, ex.areaMax));
  }

  function setupExplore(records, coordsCampus, coordsCity) {
    ex.records = records;
    ex.areaMax = records.reduce(function (m, r) { return r.area !== null && r.area > m ? r.area : m; }, 0);
    var yearSet = {};
    records.forEach(function (r) { if (r.year !== null) yearSet[r.year] = true; });
    ex.years = Object.keys(yearSet).map(Number).sort(function (a, b) { return a - b; });

    // Each place sits at the median latitude and longitude of all its rows.
    var toPlaces = function (coords) {
      return Object.keys(coords).sort().map(function (name) {
        return {
          name: name,
          lat: median(coords[name].map(function (p) { return p[0]; })),
          lon: median(coords[name].map(function (p) { return p[1]; }))
        };
      });
    };
    ex.places.campus = toPlaces(coordsCampus);
    ex.places.city = toPlaces(coordsCity);

    // Table sort and place type can come from the address, so read them before the places are filled.
    var sp = new URLSearchParams(window.location.search);
    if (SORT_KEYS.indexOf(sp.get('tsort')) >= 0) ex.sortKey = sp.get('tsort');
    if (sp.get('tdir') === 'asc' || sp.get('tdir') === 'desc') ex.sortDir = sp.get('tdir');
    var level = sp.get('flevel');
    if (level === 'campus' || level === 'city') document.getElementById('f-level').value = level;

    populatePlaces();
    populateYears();
    populateCompare();

    // Living area range: full range by default, then the sliders follow the number inputs.
    document.getElementById('f-amin-range').max = String(ex.areaMax);
    document.getElementById('f-amax-range').max = String(ex.areaMax);
    document.getElementById('f-amax').value = String(ex.areaMax);
    document.getElementById('f-amin').value = '0';
    document.getElementById('f-pmin').value = String(MIN_PRICE);
    document.getElementById('f-pmax').value = String(MAX_PRICE);
    document.getElementById('f-amax-range').value = String(ex.areaMax);
    document.getElementById('f-amin-range').value = '0';

    // Table headers sort the table.
    document.querySelectorAll('#results-table button.sort').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-sort');
        if (ex.sortKey === key) {
          ex.sortDir = ex.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          ex.sortKey = key;
          ex.sortDir = key === 'name' ? 'asc' : 'desc';
        }
        saveSettingsToUrl();
        drawExplore();
      });
    });

    document.getElementById('f-level').addEventListener('change', function () {
      populatePlaces();
      saveSettingsToUrl();
      drawExplore();
    });
    ['f-loc', 'f-year', 'f-beds', 'f-garage', 'f-basement', 'f-fireplace'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', function () { saveSettingsToUrl(); drawExplore(); });
    });
    ['f-pmin', 'f-pmax'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () { saveSettingsToUrl(); drawExplore(); });
    });
    ['f-amin', 'f-amax'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () {
        syncSlidersFromNumbers();
        saveSettingsToUrl();
        drawExplore();
      });
    });
    var minSlider = document.getElementById('f-amin-range');
    var maxSlider = document.getElementById('f-amax-range');
    minSlider.addEventListener('input', function () {
      var v = Math.min(Number(minSlider.value), Number(maxSlider.value));
      minSlider.value = String(v);
      document.getElementById('f-amin').value = String(v);
      saveSettingsToUrl();
      drawExplore();
    });
    maxSlider.addEventListener('input', function () {
      var v = Math.max(Number(maxSlider.value), Number(minSlider.value));
      maxSlider.value = String(v);
      document.getElementById('f-amax').value = String(v);
      saveSettingsToUrl();
      drawExplore();
    });
    document.getElementById('f-reset').addEventListener('click', function () {
      document.getElementById('f-loc').value = '';
      document.getElementById('f-year').value = '';
      document.getElementById('f-beds').value = '';
      document.getElementById('f-pmin').value = String(MIN_PRICE);
      document.getElementById('f-pmax').value = String(MAX_PRICE);
      document.getElementById('f-amin').value = '0';
      document.getElementById('f-amax').value = String(ex.areaMax);
      FEATURES.forEach(function (k) { document.getElementById(FEATURE_IDS[k]).value = 'any'; });
      syncSlidersFromNumbers();
      saveSettingsToUrl();
      drawExplore();
    });
    ['c-a', 'c-b'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', function () { saveSettingsToUrl(); drawCompare(); });
    });
  }

  // Light and dark modes: follows the system setting until the reader picks one with the button.
  function isDark() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;
  }

  function setupTheme() {
    var btn = document.getElementById('theme-toggle');
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) { saved = null; }
    if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);
    var refresh = function () { btn.setAttribute('aria-pressed', isDark() ? 'true' : 'false'); };
    btn.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) { /* the choice lasts for this visit only */ }
      refresh();
    });
    refresh();
  }

  setupTheme();

  fetch(DATA_URL)
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.text();
    })
    .then(function (text) {
      var rows = parseCsv(text);
      var header = rows[0];
      var iCity = header.indexOf('city');
      var iState = header.indexOf('state');
      var iPrice = header.indexOf('sale_price');
      var iSale = header.indexOf('sale_date');
      var iUni = header.indexOf('university');
      var iList = header.indexOf('list_date');
      var iContract = header.indexOf('contract_date');
      var iTax = header.indexOf('tax_annual_amount');
      var iBeds = header.indexOf('beds');
      var iMiles = header.indexOf('miles_to_campus');
      var iLat = header.indexOf('latitude'), iLon = header.indexOf('longitude');
      var iLiving = header.indexOf('living_area_sqft');
      var iGarage = header.indexOf('has_garage'), iBasement = header.indexOf('has_basement');
      var iFireplace = header.indexOf('has_fireplace');
      if (iCity < 0 || iState < 0 || iPrice < 0 || iSale < 0 || iUni < 0 ||
          iList < 0 || iContract < 0 || iTax < 0 || iBeds < 0 || iMiles < 0 ||
          iLat < 0 || iLon < 0 || iLiving < 0 || iGarage < 0 || iBasement < 0 || iFireplace < 0) {
        throw new Error('missing columns');
      }
      // Explore: 1 = yes, 0 = no, null = blank (unknown). Used for the feature filters.
      var flag = function (v) { var t = v.trim(); return t === '1' ? 1 : t === '0' ? 0 : null; };
      var exRecords = [];   // valid-price sales, for Explore
      var coordsCampus = {}, coordsCity = {}; // every row's latitude and longitude, for the map positions

      var allPrices = {};   // every row, for Question 2 and Question 3
      var validPrices = {}; // valid prices only, for Questions 1, 3 and 4
      var campusYear = {};  // campus area -> year -> valid prices, for Question 4
      var campusDays = {}; // campus area -> days on market (list to contract), for Question 5
      var taxSum = {}, priceSum = {}, taxCount = {}; // campus area -> sums for Question 6
      var taxBlank = 0, taxFailed = 0;                // valid-price rows left out of Question 6
      var totals = { rows: 0, under: 0, zero: 0, over: 0 };
      var q78Records = []; // valid-price sales, for Questions 7 and 8: city, beds, price, days on market
      var q9Records = [];  // every row with a sale date, for Question 9: city, year, month
      var q10Records = []; // valid-price sales, for Question 10: campus area, miles, price, beds

      for (var r = 1; r < rows.length; r++) {
        var row = rows[r];
        if (row.length < header.length) continue; // blank line at the end of the file
        var campus = row[iUni].trim();
        // Questions 5 and 8: days on market is contract_date minus list_date, on rows with both dates.
        var dom = null;
        if (row[iList] && row[iContract]) {
          var days = Math.round((Date.parse(row[iContract]) - Date.parse(row[iList])) / 86400000);
          if (!isNaN(days)) {
            dom = days;
            (campusDays[campus] = campusDays[campus] || []).push(days);
          }
        }
        var name = row[iCity].trim() + ', ' + row[iState].trim();
        var rowLat = parseFloat(row[iLat]), rowLon = parseFloat(row[iLon]);
        if (!isNaN(rowLat) && !isNaN(rowLon)) {
          (coordsCampus[campus] = coordsCampus[campus] || []).push([rowLat, rowLon]);
          (coordsCity[name] = coordsCity[name] || []).push([rowLat, rowLon]);
        }
        // Question 9: every row with a sale date, whatever its price.
        if (row[iSale]) {
          var saleYear = parseInt(row[iSale].slice(0, 4), 10);
          var saleMonth = parseInt(row[iSale].slice(5, 7), 10);
          if (!isNaN(saleYear) && saleMonth >= 1 && saleMonth <= 12) {
            q9Records.push({ city: name, year: saleYear, month: saleMonth - 1 });
          }
        }
        var price = parseFloat(row[iPrice]);
        if (isNaN(price)) continue;
        totals.rows++;
        if (price < MIN_PRICE) totals.under++;
        if (price === 0) totals.zero++;
        if (price > HUGE_SALE) totals.over++;
        (allPrices[name] = allPrices[name] || []).push(price);
        if (price >= MIN_PRICE && price <= MAX_PRICE) {
          (validPrices[name] = validPrices[name] || []).push(price);
          q78Records.push({ city: name, beds: parseFloat(row[iBeds]), price: price, dom: dom });
          q10Records.push({
            campus: campus, miles: parseFloat(row[iMiles]), price: price, beds: parseFloat(row[iBeds])
          });
          var exSaleYear = row[iSale] ? parseInt(row[iSale].slice(0, 4), 10) : NaN;
          var exBeds = parseFloat(row[iBeds]);
          var exArea = parseFloat(row[iLiving]);
          exRecords.push({
            campus: campus, city: name, price: price, dom: dom,
            year: isNaN(exSaleYear) ? null : exSaleYear,
            beds: isNaN(exBeds) ? null : exBeds,
            area: isNaN(exArea) || exArea <= 0 ? null : exArea, // 0 means unknown
            garage: flag(row[iGarage]), basement: flag(row[iBasement]), fireplace: flag(row[iFireplace])
          });
          var year = row[iSale].slice(0, 4);
          if (year === '2024' || year === '2025') {
            campusYear[campus] = campusYear[campus] || {};
            (campusYear[campus][year] = campusYear[campus][year] || []).push(price);
          }
          // Question 6: keep a tax amount only if it is above $0 and below 10% of the sale price.
          var tax = parseFloat(row[iTax]);
          if (isNaN(tax)) {
            taxBlank++;
          } else if (tax > 0 && tax < 0.1 * price) {
            taxSum[campus] = (taxSum[campus] || 0) + tax;
            priceSum[campus] = (priceSum[campus] || 0) + price;
            taxCount[campus] = (taxCount[campus] || 0) + 1;
          } else {
            taxFailed++;
          }
        }
      }

      var q1Cities = Object.keys(validPrices).map(function (name) {
        return { name: name, median: median(validPrices[name]), count: validPrices[name].length };
      });
      q1Cities.sort(function (a, b) { return b.median - a.median; });
      drawQ1(q1Cities);
      answerQ1(q1Cities);

      var q2Cities = Object.keys(allPrices).map(function (name) {
        var prices = allPrices[name];
        var m = mean(prices), med = median(prices);
        return {
          name: name, prices: prices, count: prices.length,
          mean: m, median: med, gap: (m - med) / med * 100
        };
      });
      q2Cities.sort(function (a, b) { return b.gap - a.gap; });
      drawQ2(q2Cities);
      answerQ2(q2Cities, totals);

      var q3Items = [];
      q2Cities.forEach(function (c) {
        var valid = validPrices[c.name];
        if (!valid) return;
        q3Items.push({ name: c.name, allMean: c.mean, validMean: mean(valid) });
      });
      rankBy(q3Items, 'allMean', 'allRank');
      rankBy(q3Items, 'validMean', 'validRank');
      q3Items.sort(function (a, b) { return a.allRank - b.allRank || a.name.localeCompare(b.name); });
      drawQ3(q3Items);
      answerQ3(q3Items);

      var q4Items = [];
      Object.keys(campusYear).forEach(function (campus) {
        var years = campusYear[campus];
        if (!years['2024'] || !years['2025']) return;
        var m24 = median(years['2024']);
        var m25 = median(years['2025']);
        q4Items.push({
          name: campus, n24: years['2024'].length, n25: years['2025'].length,
          median2024: m24, median2025: m25, change: (m25 - m24) / m24 * 100
        });
      });
      q4Items.sort(function (a, b) { return b.change - a.change; });
      drawQ4(q4Items);
      answerQ4(q4Items);

      // Question 5: percentiles of days on market, one box per campus area.
      var q5Items = Object.keys(campusDays).map(function (campus) {
        var sorted = campusDays[campus].slice().sort(function (a, b) { return a - b; });
        return {
          name: campus, n: sorted.length, median: median(sorted),
          p5: percentile(sorted, 0.05), p25: percentile(sorted, 0.25),
          p75: percentile(sorted, 0.75), p95: percentile(sorted, 0.95)
        };
      });
      q5Items.sort(function (a, b) { return b.median - a.median || a.name.localeCompare(b.name); });
      var q5Max = Math.ceil(Math.max.apply(null, q5Items.map(function (c) { return c.p95; })) / 10) * 10;
      drawQ5(q5Items, q5Max);
      answerQ5(q5Items);

      // Question 6: total tax divided by total sale price, per campus area.
      var q6Items = Object.keys(taxSum).map(function (campus) {
        return {
          name: campus, n: taxCount[campus], tax: taxSum[campus], price: priceSum[campus],
          rate: taxSum[campus] / priceSum[campus] * 100
        };
      });
      q6Items.sort(function (a, b) { return b.rate - a.rate || a.name.localeCompare(b.name); });
      var q6Max = Math.ceil(Math.max.apply(null, q6Items.map(function (c) { return c.rate; })) * 2) / 2;
      drawQ6(q6Items, q6Max);
      answerQ6(q6Items);
      document.getElementById('q6-explain').textContent =
        number(taxBlank) + ' valid-price sales have no tax amount, and ' + number(taxFailed) +
        ' have a tax amount of $0 or at least 10% of the sale price. Those rows are left out of Question 6.';

      // Questions 7 and 8: answered on load, and again whenever an input changes.
      q78 = { records: q78Records, cities: Object.keys(allPrices).sort() };
      q9.records = q9Records;
      q9.cities = Object.keys(q9Records.reduce(function (set, r) { set[r.city] = true; return set; }, {})).sort();
      q10.records = q10Records;
      q10.campuses = Object.keys(q10Records.reduce(function (set, r) { set[r.campus] = true; return set; }, {})).sort();

      // Fill the Question 9 and 10 dropdowns, then set the defaults. The address can change them below.
      var citySelect = document.getElementById('q9-city');
      q9.cities.forEach(function (name) { citySelect.appendChild(el('option', null, name)); });
      citySelect.value = 'Gainesville, FL';
      var campusSelect = document.getElementById('q10-campus');
      q10.campuses.forEach(function (name) { campusSelect.appendChild(el('option', null, name)); });
      campusSelect.value = 'University of Florida';

      setupExplore(exRecords, coordsCampus, coordsCity);
      loadSettingsFromUrl();
      syncSlidersFromNumbers();
      drawExplore();
      drawCompare();
      drawQ7();
      drawQ8();
      drawQ9();
      drawQ10();
      document.getElementById('q7-beds').addEventListener('input', function () { saveSettingsToUrl(); drawQ7(); });
      document.getElementById('q8-min').addEventListener('input', function () { saveSettingsToUrl(); drawQ8(); });
      document.getElementById('q8-max').addEventListener('input', function () { saveSettingsToUrl(); drawQ8(); });
      document.getElementById('q9-city').addEventListener('change', function () { saveSettingsToUrl(); drawQ9(); });
      document.getElementById('q9-year').addEventListener('input', function () { saveSettingsToUrl(); drawQ9(); });
      document.getElementById('q10-campus').addEventListener('change', function () { saveSettingsToUrl(); drawQ10(); });
      document.getElementById('q10-budget').addEventListener('input', function () { saveSettingsToUrl(); drawQ10(); });
      document.getElementById('q10-beds').addEventListener('input', function () { saveSettingsToUrl(); drawQ10(); });
    })
    .catch(function () {
      showError('The page could not load the data file. Try reloading the page.');
    });
})();
