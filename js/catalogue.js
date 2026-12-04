/* Product catalogue: catalogue.html (categories), products.html (listing/search), product.html?id=... (detail).
   Data: data/categories.json + data/products.json (extracted from the Arraystorm 2024 catalogues). Edit the JSON to add/change products. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var KEEP = "LED SMD COB UFO IOT PIR IR AC BOCR TOCR SS PC DL GL HB RGB SQ DR LR WW CM UD SF CT PN IP CL TL SL BT TK WG FL ST BO PT BL WL SP SE CR BK RL AR GM BLE DALI LM CRI".split(" ");
  var LOW = { of: 1, to: 1, on: 1, up: 1, in: 1, a: 1, with: 1, for: 1 };
  // Catalogue titles are ALL CAPS; show them in readable title case (the raw text stays in the JSON).
  function pretty(s) {
    return String(s || "").replace(/[A-Za-z0-9]+/g, function (w, i) {
      var u = w.toUpperCase();
      if (/\d/.test(w) || KEEP.indexOf(u) > -1 || w.length <= 1) return u;
      if (LOW[w.toLowerCase()] && i > 0) return w.toLowerCase();
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    });
  }
  var spec = function (p, k) { var r = p.specs.filter(function (s) { return s[0] === k; })[0]; return r ? r[1] : ""; };
  function watts(p) {
    var w = p.codes.map(function (c) { return String(c.wattage || "").trim(); }).filter(Boolean);
    w = w.filter(function (x, i) { return w.indexOf(x) === i; });
    if (!w.length) return "";
    if (w.every(function (x) { return /^\d+(\.\d+)?$/.test(x); })) {
      var n = w.map(Number); var a = Math.min.apply(0, n), b = Math.max.apply(0, n);
      return (a === b ? a : a + "–" + b) + " W";
    }
    return w.slice(0, 3).join(" / ") + " W";
  }
  function series(p) { var s = []; p.codes.forEach(function (c) { var x = c.code.slice(0, 6); if (s.indexOf(x) < 0 && /^[A-Z]/.test(x)) s.push(x); }); return s.slice(0, 2).join(" / "); }
  var img = function (p) { return p.image ? '<img loading="lazy" src="' + esc(p.image) + '" alt="' + esc(pretty(p.name)) + '">' : ""; };
  var q = new URLSearchParams(location.search);
  var CAPTION = { indoor: "Gridlights, downlights, channels, spotlights, track lights, sensors and more.", industry: "Highbays, floodlights, battens, well glass, cleanroom and flameproof lighting.", outdoor: "Streetlights, bollards, postops, wall lights, step lights and wallwashers." };

  Promise.all([fetch("data/categories.json").then(function (r) { return r.json(); }), fetch("data/products.json").then(function (r) { return r.json(); })])
    .then(function (d) { var D = { groups: d[0].groups, cats: d[0].categories, products: d[1].products }; if ($("kgroups")) landing(D); if ($("kgrid")) listing(D); if ($("kdetail")) detail(D); window.revealAll && window.revealAll(); })
    .catch(function (e) {
      var b = $("kgroups") || $("kgrid") || $("kdetail");
      if (b) b.innerHTML = '<p class="empty">Could not load the product data. Open the site through Live Server (http://), not by double-clicking the file.</p>';
      console.error("[catalogue]", e);
    });

  function landing(D) {
    $("kgroups").innerHTML = D.groups.map(function (g) {
      var cs = D.cats.filter(function (c) { return c.group === g.id; }), n = cs.reduce(function (a, c) { return a + c.count; }, 0);
      return '<section class="kgroup" id="' + g.id + '"><h2>' + esc(g.name) + '</h2><p>' + n + " products · " + esc(CAPTION[g.id] || "") + '</p><div class="kcats">' +
        cs.map(function (c) {
          return '<a class="kcat rv" href="products.html?group=' + g.id + "&cat=" + encodeURIComponent(c.id) + '"><div class="im light">' + (c.image ? '<img loading="lazy" src="' + esc(c.image) + '" alt="' + esc(c.name) + '">' : "") + '</div><div class="bd"><h3>' + esc(c.name) + "</h3><small>" + c.count + (c.count === 1 ? " model" : " models") + '</small><span class="go">View products →</span></div></a>';
        }).join("") + "</div></section>";
    }).join("");
    $("ks").addEventListener("submit", function (e) { e.preventDefault(); location.href = "products.html?q=" + encodeURIComponent($("kq").value.trim()); });
  }

  function listing(D) {
    var st = { group: q.get("group") || "all", cat: q.get("cat") || "", q: q.get("q") || "" };
    $("kq").value = st.q;
    function sync() { var u = new URLSearchParams(); if (st.group !== "all") u.set("group", st.group); if (st.cat) u.set("cat", st.cat); if (st.q) u.set("q", st.q); history.replaceState(null, "", "products.html" + (u.toString() ? "?" + u : "")); }
    function tabs() {
      $("gtabs").innerHTML = [{ id: "all", name: "All" }].concat(D.groups).map(function (g) {
        var n = g.id === "all" ? D.products.length : D.products.filter(function (p) { return p.group === g.id; }).length;
        return '<button type="button" data-g="' + g.id + '" class="' + (st.group === g.id ? "on" : "") + '">' + esc(g.name) + "<small>" + n + "</small></button>";
      }).join("");
      var cs = D.cats.filter(function (c) { return st.group !== "all" && c.group === st.group; });
      $("cchips").innerHTML = cs.length ? '<button type="button" data-c="" class="' + (st.cat ? "" : "on") + '">All categories</button>' + cs.map(function (c) { return '<button type="button" data-c="' + c.id + '" class="' + (st.cat === c.id ? "on" : "") + '">' + esc(c.name) + "</button>"; }).join("") : "";
    }
    function draw() {
      var t = st.q.toLowerCase().trim();
      var rows = D.products.filter(function (p) {
        if (st.group !== "all" && p.group !== st.group) return false;
        if (st.cat && p.categoryId !== st.cat) return false;
        if (!t) return true;
        var hay = (p.title + " " + p.category + " " + p.description + " " + p.codes.map(function (c) { return c.code; }).join(" ")).toLowerCase();
        return t.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
      });
      $("kcount").textContent = rows.length + " product" + (rows.length === 1 ? "" : "s");
      $("kgrid").innerHTML = rows.length ? rows.map(function (p) {
        var meta = [series(p), watts(p), spec(p, "IP RATING")].filter(Boolean).map(function (m) { return "<span>" + esc(m) + "</span>"; }).join("");
        return '<a class="kcard rv" href="product.html?id=' + encodeURIComponent(p.id) + '"><div class="im light">' + img(p) + '</div><div class="bd"><small>' + esc(p.category) + "</small><h3>" + esc(pretty(p.name)) + "</h3>" + (p.type ? "<p>" + esc(pretty(p.type)) + "</p>" : "") + '<div class="meta">' + meta + '</div><span class="go">View details →</span></div></a>';
      }).join("") : '<p class="empty">No products match your search.</p>';
      window.revealAll && window.revealAll();
    }
    function all() { tabs(); draw(); sync(); }
    $("gtabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; st.group = b.dataset.g; st.cat = ""; all(); });
    $("cchips").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; st.cat = b.dataset.c; all(); });
    $("kq").addEventListener("input", function () { st.q = this.value; draw(); sync(); });
    all();
  }

  function detail(D) {
    var id = q.get("id"), i = D.products.findIndex(function (p) { return p.id === id; }), box = $("kdetail");
    if (i < 0) { box.innerHTML = '<p class="empty">Product not found. <a class="lnk" href="products.html">Back to all products</a></p>'; return; }
    var p = D.products[i], name = pretty(p.name), g = D.groups.filter(function (x) { return x.id === p.group; })[0];
    document.title = name + " – " + p.category + " – LifeFlo Technologies";
    var HL = [["IP RATING", "IP rating"], ["COLOR TEMPERATURE", "Colour temp."], ["CRI", "CRI"], ["INPUT VOLTAGE", "Input"], ["BEAM ANGLE", "Beam angle"], ["CEILING MOUNTING", "Mounting"]];
    var badges = (watts(p) ? [["Wattage", watts(p)]] : []).concat(HL.map(function (h) { var v = spec(p, h[0]); return v ? [h[1], v] : null; }).filter(Boolean));
    var LBL = { "dimension": "Dimensions", "dimensions": "Dimensions", "dia | h": "Dia | H", "dia": "Dia", "height": "Height", "cut out": "Cut out", "cutout": "Cut out", "description": "Description" };
    var keys = []; p.codes.forEach(function (c) { Object.keys(c).forEach(function (k) { if (k !== "code" && k !== "wattage" && keys.indexOf(k) < 0) keys.push(k); }); });
    var hasW = p.codes.some(function (c) { return c.wattage; });
    var table = p.codes.length ? '<div class="tbl"><table><thead><tr><th>Product code</th>' + (hasW ? "<th>Wattage (W)</th>" : "") + keys.map(function (k) { return "<th>" + esc(LBL[k] || pretty(k)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      p.codes.map(function (c) { return "<tr><td>" + esc(c.code) + "</td>" + (hasW ? "<td>" + esc(c.wattage || "") + "</td>" : "") + keys.map(function (k) { return "<td>" + esc(c[k] || "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" : "";
    var pg = p.source.pdfPages;
    var sib = D.products.filter(function (x) { return x.categoryId === p.categoryId && x.id !== p.id; }).slice(0, 4);
    box.innerHTML =
      '<div class="crumbs"><a href="index.html">Home</a> / <a href="catalogue.html">Catalogue</a> / <a href="products.html?group=' + p.group + '">' + esc(g.name) + '</a> / <a href="products.html?group=' + p.group + "&cat=" + p.categoryId + '">' + esc(p.category) + "</a></div>" +
      '<div class="kd"><div class="im light">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(name) + '">' : "") + '</div><div><span class="tag">' + esc(p.category) + "</span><h1>" + esc(name) + "</h1>" + (p.type ? '<p class="sub">' + esc(pretty(p.type)) + "</p>" : "") +
      (badges.length ? '<div class="badges">' + badges.map(function (b) { return "<div><b>" + esc(b[0]) + "</b><span>" + esc(b[1]) + "</span></div>"; }).join("") + "</div>" : "") +
      (p.description ? "<p>" + esc(p.description) + "</p>" : '<p><em class="pend">Description pending</em></p>') + '<a class="btn" href="index.html#contact">Enquire about this product</a></div></div>' +
      (table ? '<section class="ksec"><h2>Product codes</h2>' + table + "</section>" : "") +
      (p.specs.length ? '<section class="ksec"><h2>Technical specifications</h2><dl class="specs">' + p.specs.map(function (s) { return "<div><dt>" + esc(pretty(s[0])) + "</dt><dd>" + esc(s[1]) + "</dd></div>"; }).join("") + "</dl></section>" : "") +
      '<div class="refbox"><b>Catalogue reference:</b> ' + esc(p.source.catalogue) + " · Product No. " + p.source.productNo + " · catalogue PDF pages " + pg[0] + "–" + pg[1] + ' · listed as “' + esc(p.title) + "”</div>" +
      (sib.length ? '<section class="ksec"><h2>More in ' + esc(p.category) + '</h2><div class="kgrid" style="padding-bottom:0">' + sib.map(function (s) { return '<a class="kcard" href="product.html?id=' + encodeURIComponent(s.id) + '"><div class="im light">' + img(s) + '</div><div class="bd"><h3>' + esc(pretty(s.name)) + '</h3><span class="go">View details →</span></div></a>'; }).join("") + "</div></section>" : "");
  }
})();
