// Insights section: each insight's numbers are computed in the browser from the dataset file.
// To add an insight, add a function like insight1 below, return its table rows and fill values,
// and add its section to index.html with the same ids.
(function () {
  'use strict';

  var DATA_URL = 'data/college_town_home_sales.csv';
  var MIN_PRICE = 10000;     // valid price: $10,000 to $5,000,000 inclusive
  var MAX_PRICE = 5000000;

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

  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function number(n) { return Math.round(n).toLocaleString('en-US'); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // Keeps the first record for each key, in file order.
  function firstPerKey(list, keyOf) {
    var seen = {}, kept = [];
    list.forEach(function (r) {
      var k = keyOf(r);
      if (seen[k]) return;
      seen[k] = true;
      kept.push(r);
    });
    return kept;
  }

  // Groups prices by "City, ST" and returns { place: [prices] }.
  function pricesByPlace(list) {
    var groups = {};
    list.forEach(function (r) {
      var k = r.city + ', ' + r.state;
      (groups[k] = groups[k] || []).push(r.price);
    });
    return groups;
  }

  // Insight #1: the street address is not unique.
  // Three rules are compared on valid-price sales:
  //   now:   every valid row (what Questions 1 to 10 use)
  //   ours:  each sale kept, except a later row with the same parcel_number, sale_date and sale_price
  //   naive: one row per street address (same street, city and state), first row in the file kept
  function insight1(records) {
    var addressKey = function (r) { return r.street + '|' + r.city + '|' + r.state; };

    // Repeated addresses across all rows.
    var addressRows = {}, zips = {};
    records.forEach(function (r) {
      var k = addressKey(r);
      addressRows[k] = (addressRows[k] || 0) + 1;
      (zips[k] = zips[k] || {})[r.zip] = true;
    });
    var repeatedKeys = Object.keys(addressRows).filter(function (k) { return addressRows[k] > 1; });
    var repeatRows = 0, zipOnly = 0, scRepeatRows = 0, scRepeatKeys = {};
    repeatedKeys.forEach(function (k) {
      repeatRows += addressRows[k];
      if (Object.keys(zips[k]).length > 1) zipOnly++;
    });
    records.forEach(function (r) {
      if (r.city === 'State College' && addressRows[addressKey(r)] > 1) {
        scRepeatRows++;
        scRepeatKeys[addressKey(r)] = true;
      }
    });

    var valid = records.filter(function (r) { return r.price >= MIN_PRICE && r.price <= MAX_PRICE; });

    // Our rule: copies of the same sale (same parcel, sale date and price) are dropped.
    var seen = {}, ours = [], copies = 0;
    valid.forEach(function (r) {
      if (r.parcel !== '') {
        var k = r.parcel + '|' + r.saleDate + '|' + r.priceText;
        if (seen[k]) { copies++; return; }
        seen[k] = true;
      }
      ours.push(r);
    });

    var naive = firstPerKey(valid, addressKey);

    var now = pricesByPlace(valid), mine = pricesByPlace(ours), simple = pricesByPlace(naive);
    var places = Object.keys(now);

    // Ranks by median, under each rule.
    var rankOf = function (groups) {
      var order = Object.keys(groups).sort(function (a, b) { return median(groups[b]) - median(groups[a]); });
      var ranks = {};
      order.forEach(function (p, i) { ranks[p] = i + 1; });
      return ranks;
    };
    var rankNow = rankOf(now), rankMine = rankOf(mine), rankSimple = rankOf(simple);
    var rankChanges = places.filter(function (p) {
      return rankNow[p] !== rankMine[p] || rankNow[p] !== rankSimple[p];
    }).length;

    var maxShift = 0;
    places.forEach(function (p) {
      var shift = Math.abs(median(now[p]) - median(mine[p]));
      if (shift > maxShift) maxShift = shift;
    });

    // Table: overall, then each place whose sales change under either rule, most sales removed first.
    var cell = function (groups, p) { return groups[p] || []; };
    var changed = places.filter(function (p) {
      return cell(now, p).length !== cell(mine, p).length || cell(now, p).length !== cell(simple, p).length;
    }).sort(function (a, b) {
      var ra = now[a].length - Math.min(cell(mine, a).length, cell(simple, a).length);
      var rb = now[b].length - Math.min(cell(mine, b).length, cell(simple, b).length);
      return rb - ra;
    });

    var allNow = valid.map(function (r) { return r.price; });
    var tableRows = [{
      place: 'All places',
      nowN: allNow.length, mineN: ours.length,
      nowMed: median(allNow), mineMed: median(ours.map(function (r) { return r.price; })),
      simpleMed: median(naive.map(function (r) { return r.price; }))
    }];
    changed.forEach(function (p) {
      tableRows.push({
        place: p,
        nowN: now[p].length, mineN: cell(mine, p).length,
        nowMed: median(now[p]),
        mineMed: cell(mine, p).length ? median(mine[p]) : null,
        simpleMed: cell(simple, p).length ? median(simple[p]) : null,
        simpleN: cell(simple, p).length
      });
    });

    var sc = places.indexOf('State College, PA') >= 0 ? 'State College, PA' : null;
    var scFill = {};
    if (sc) {
      scFill = {
        'sc-n-now': number(now[sc].length),
        'sc-n-simple': number(simple[sc].length),
        'sc-med-now': money(median(now[sc])),
        'sc-med-simple': money(median(simple[sc])),
        'sc-mean-now': money(mean(now[sc])),
        'sc-mean-simple': money(mean(simple[sc]))
      };
    }

    var fill = {
      'all-rows': number(records.length),
      'addr-groups': number(repeatedKeys.length),
      'addr-rows': number(repeatRows),
      'zip-only': number(zipOnly),
      'sc-repeat-rows': number(scRepeatRows),
      'sc-repeat-addr': number(Object.keys(scRepeatKeys).length),
      'copies': number(copies),
      'simple-removed': number(valid.length - naive.length),
      'overall-med': money(median(allNow)),
      'max-shift': money(maxShift),
      'rank-changes': number(rankChanges)
    };
    Object.keys(scFill).forEach(function (k) { fill[k] = scFill[k]; });

    return { table: tableRows, fill: fill };
  }

  function renderInsight1(result) {
    var wrap = document.getElementById('insight-1-table');
    if (!wrap) return;
    wrap.textContent = '';

    var table = el('table', 'results');
    table.id = 'insight-1-results';
    var thead = el('thead');
    var headRow = el('tr');
    ['Place', 'Sales now', 'Sales, our rule', 'Median now', 'Median, our rule', 'Median, one row per address'].forEach(function (text, i) {
      var th = el('th', i === 0 ? '' : null, text);
      th.setAttribute('scope', 'col');
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = el('tbody');
    result.table.forEach(function (row) {
      var tr = el('tr');
      if (row.place === 'All places') tr.className = 'selected';
      var th = el('th', null, row.place);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', null, number(row.nowN)));
      tr.appendChild(el('td', null, number(row.mineN)));
      tr.appendChild(el('td', null, money(row.nowMed)));
      tr.appendChild(el('td', null, row.mineMed === null ? 'No sales' : money(row.mineMed)));
      tr.appendChild(el('td', null, row.simpleMed === null ? 'No sales' : money(row.simpleMed)));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
  }

  function fillText(fill) {
    Object.keys(fill).forEach(function (key) {
      document.querySelectorAll('[data-fill="' + key + '"]').forEach(function (node) {
        node.textContent = fill[key];
      });
    });
  }

  function showError(message) {
    var note = document.getElementById('insight-1-status');
    if (note) note.textContent = message;
  }

  fetch(DATA_URL)
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.text();
    })
    .then(function (text) {
      var rows = parseCsv(text);
      var header = rows[0];
      var idx = function (name) { return header.indexOf(name); };
      var cols = {
        street: idx('address_street'), city: idx('city'), state: idx('state'), zip: idx('zipcode'),
        parcel: idx('parcel_number'), saleDate: idx('sale_date'), price: idx('sale_price')
      };
      Object.keys(cols).forEach(function (k) {
        if (cols[k] < 0) throw new Error('missing column ' + k);
      });

      var records = [];
      for (var r = 1; r < rows.length; r++) {
        var row = rows[r];
        if (row.length < header.length) continue; // blank line at the end of the file
        records.push({
          street: row[cols.street], city: row[cols.city], state: row[cols.state], zip: row[cols.zip],
          parcel: row[cols.parcel].trim(), saleDate: row[cols.saleDate], priceText: row[cols.price],
          price: Number(row[cols.price])
        });
      }

      var result1 = insight1(records);
      renderInsight1(result1);
      fillText(result1.fill);
      var status = document.getElementById('insight-1-status');
      if (status) status.textContent = '';
    })
    .catch(function () {
      showError('The insight could not load the data file. Refresh the page to try again.');
    });
})();
