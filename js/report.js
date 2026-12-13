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
      if (iCity < 0 || iState < 0 || iPrice < 0) throw new Error('missing columns');

      var allPrices = {};   // every row, for Question 2
      var validPrices = {}; // valid prices only, for Question 1
      var totals = { rows: 0, under: 0, zero: 0, over: 0 };

      for (var r = 1; r < rows.length; r++) {
        var row = rows[r];
        if (row.length < header.length) continue; // blank line at the end of the file
        var price = parseFloat(row[iPrice]);
        if (isNaN(price)) continue;
        var name = row[iCity].trim() + ', ' + row[iState].trim();
        totals.rows++;
        if (price < MIN_PRICE) totals.under++;
        if (price === 0) totals.zero++;
        if (price > HUGE_SALE) totals.over++;
        (allPrices[name] = allPrices[name] || []).push(price);
        if (price >= MIN_PRICE && price <= MAX_PRICE) {
          (validPrices[name] = validPrices[name] || []).push(price);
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
    })
    .catch(function () {
      showError('The page could not load the data file. Try reloading the page.');
    });
})();
