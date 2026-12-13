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
      if (iCity < 0 || iState < 0 || iPrice < 0 || iSale < 0 || iUni < 0) throw new Error('missing columns');

      var allPrices = {};   // every row, for Question 2 and Question 3
      var validPrices = {}; // valid prices only, for Questions 1, 3 and 4
      var campusYear = {};  // campus area -> year -> valid prices, for Question 4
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
          var year = row[iSale].slice(0, 4);
          if (year === '2024' || year === '2025') {
            var campus = row[iUni].trim();
            campusYear[campus] = campusYear[campus] || {};
            (campusYear[campus][year] = campusYear[campus][year] || []).push(price);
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
    })
    .catch(function () {
      showError('The page could not load the data file. Try reloading the page.');
    });
})();
