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
  function drawQ3(items) {
    var list = document.getElementById('q3-list');
    items.forEach(function (c) {
      var li = el('li');
      var change = c.allRank - c.validRank; // positive means the city moved up
      if (change !== 0) li.className = 'moved';
      li.appendChild(el('span', 'label', c.name));

      var detail = el('span', 'detail');
      detail.appendChild(el('span', null, 'All rows: rank ' + c.allRank + ', mean ' + money(c.allMean)));
      detail.appendChild(el('span', null, 'Valid prices: rank ' + c.validRank + ', mean ' + money(c.validMean)));
      li.appendChild(detail);

      var text = change === 0 ? 'No change' :
        (change > 0 ? 'Up ' : 'Down ') + Math.abs(change) + (Math.abs(change) === 1 ? ' place' : ' places');
      li.appendChild(el('span', 'change', text));
      list.appendChild(li);
    });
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
  var SETTING_PARAMS = {
    'q7-beds': 'beds', 'q8-min': 'min', 'q8-max': 'max',
    'q9-city': 'city', 'q9-year': 'year',
    'q10-campus': 'campus', 'q10-budget': 'budget', 'q10-beds': 'minbeds'
  };

  // Copies the input values into the address, leaving any other parameters as they are.
  function saveSettingsToUrl() {
    var params = new URLSearchParams(window.location.search);
    Object.keys(SETTING_PARAMS).forEach(function (id) {
      params.set(SETTING_PARAMS[id], document.getElementById(id).value.trim());
    });
    var query = params.toString();
    window.history.replaceState(null, '', window.location.pathname + '?' + query + window.location.hash);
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
      if (iCity < 0 || iState < 0 || iPrice < 0 || iSale < 0 || iUni < 0 ||
          iList < 0 || iContract < 0 || iTax < 0 || iBeds < 0 || iMiles < 0) throw new Error('missing columns');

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

      loadSettingsFromUrl();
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
