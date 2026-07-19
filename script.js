(function () {
  "use strict";

  var yen = function (n) { return n.toLocaleString("ja-JP") + "円"; };

  /* ===== 和暦データ ===== */
  var ERAS = [
    { name: "令和", start: new Date(2019, 4, 1),  startYear: 2019 },
    { name: "平成", start: new Date(1989, 0, 8),  startYear: 1989 },
    { name: "昭和", start: new Date(1926, 11, 25), startYear: 1926 },
    { name: "大正", start: new Date(1912, 6, 30), startYear: 1912 },
    { name: "明治", start: new Date(1868, 9, 23), startYear: 1868 }
  ];
  var ETO = ["子（ね）", "丑（うし）", "寅（とら）", "卯（う）", "辰（たつ）", "巳（み）",
             "午（うま）", "未（ひつじ）", "申（さる）", "酉（とり）", "戌（いぬ）", "亥（い）"];
  var WEEK = ["日", "月", "火", "水", "木", "金", "土"];

  function toWareki(date) {
    for (var i = 0; i < ERAS.length; i++) {
      if (date >= ERAS[i].start) {
        var y = date.getFullYear() - ERAS[i].startYear + 1;
        return ERAS[i].name + (y === 1 ? "元" : y) + "年";
      }
    }
    return null;
  }

  /* ===== 今日の日付バナー ===== */
  var today = new Date();
  document.getElementById("today-banner").textContent =
    "今日は " + today.getFullYear() + "年（" + toWareki(today) + "）" +
    (today.getMonth() + 1) + "月" + today.getDate() + "日（" + WEEK[today.getDay()] + "）";
  document.getElementById("ex-reiwa").textContent =
    toWareki(today) + " → " + today.getFullYear() + "年";

  /* ===== タブ切り替え ===== */
  var tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
        document.getElementById(t.getAttribute("aria-controls"))
          .classList.toggle("active", t === tab);
      });
    });
  });

  /* ===== ツール1: 年齢・年号 ===== */
  var monthSel = document.getElementById("birth-month");
  var daySel = document.getElementById("birth-day");
  for (var m = 1; m <= 12; m++) monthSel.add(new Option(m + "月", m));
  for (var d = 1; d <= 31; d++) daySel.add(new Option(d + "日", d));

  function showResult(el, html, isError) {
    el.innerHTML = html;
    el.classList.add("show");
    el.classList.toggle("error", !!isError);
  }

  document.getElementById("calc-age-btn").addEventListener("click", function () {
    var box = document.getElementById("age-result");
    var era = document.getElementById("era-select").value;
    var yRaw = parseInt(document.getElementById("birth-year").value, 10);
    var mo = parseInt(monthSel.value, 10);
    var dy = parseInt(daySel.value, 10);

    if (!yRaw || yRaw < 1) {
      showResult(box, '<p class="big">年を入力してください</p>', true);
      return;
    }

    var westernYear = yRaw;
    if (era !== "西暦") {
      var eraInfo = ERAS.filter(function (e) { return e.name === era; })[0];
      westernYear = eraInfo.startYear + yRaw - 1;
    }

    var birth = new Date(westernYear, mo - 1, dy);
    if (birth.getMonth() !== mo - 1 || birth.getDate() !== dy) {
      showResult(box, '<p class="big">その月に ' + dy + "日 はありません</p>", true);
      return;
    }
    if (birth > today) {
      showResult(box, '<p class="big">未来の日付になっています。年をご確認ください</p>', true);
      return;
    }
    var wareki = toWareki(birth);
    if (!wareki) {
      showResult(box, '<p class="big">明治より前の日付には対応していません</p>', true);
      return;
    }

    var age = today.getFullYear() - birth.getFullYear();
    var hadBirthday = (today.getMonth() > birth.getMonth()) ||
      (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
    if (!hadBirthday) age--;

    var note = "";
    if (era !== "西暦" && wareki.indexOf(era) !== 0) {
      note = '<p class="sub-line">※ この日付は「' + era + '」ではなく「' + wareki + '」にあたります。</p>';
    }
    var nextNote = hadBirthday
      ? "今年の誕生日を迎えて " + age + "歳です。"
      : "今年の誕生日で " + (age + 1) + "歳になります。";

    showResult(box,
      '<p class="big">満 ' + age + "歳</p>" +
      '<p class="sub-line"><strong>西暦：</strong>' + birth.getFullYear() + "年" + (mo) + "月" + dy + "日（" + WEEK[birth.getDay()] + "曜日）</p>" +
      '<p class="sub-line"><strong>和暦：</strong>' + wareki + (mo) + "月" + dy + "日</p>" +
      '<p class="sub-line"><strong>干支：</strong>' + ETO[((birth.getFullYear() - 4) % 12 + 12) % 12] + "</p>" +
      '<p class="sub-line">' + nextNote + "</p>" + note);
  });

  /* ===== ツール2: でか文字ボード ===== */
  var boardInput = document.getElementById("board-input");
  var overlay = document.getElementById("board-overlay");
  var boardText = document.getElementById("board-text");

  document.getElementById("preset-chips").addEventListener("click", function (e) {
    if (e.target.classList.contains("chip")) {
      boardInput.value = e.target.textContent;
    }
  });

  function fitBoardText() {
    var lo = 10, hi = 600, best = 10;
    while (lo <= hi) {
      var mid = Math.floor((lo + hi) / 2);
      boardText.style.fontSize = mid + "px";
      if (boardText.scrollHeight <= overlay.clientHeight * 0.9 &&
          boardText.scrollWidth <= overlay.clientWidth) {
        best = mid; lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    boardText.style.fontSize = best + "px";
  }

  document.getElementById("show-board-btn").addEventListener("click", function () {
    var text = boardInput.value.trim();
    if (!text) text = "文字を入力してください";
    boardText.textContent = text;
    var invert = document.querySelector('input[name="board-color"]:checked').value === "invert";
    overlay.classList.toggle("invert", invert);
    overlay.classList.add("show");
    fitBoardText();
  });
  overlay.addEventListener("click", function () { overlay.classList.remove("show"); });
  window.addEventListener("resize", function () {
    if (overlay.classList.contains("show")) fitBoardText();
  });

  /* ===== ツール3: 割り勘 ===== */
  document.getElementById("warikan-btn").addEventListener("click", function () {
    var box = document.getElementById("warikan-result");
    var total = parseInt(document.getElementById("warikan-total").value, 10);
    var people = parseInt(document.getElementById("warikan-people").value, 10);
    var unit = parseInt(document.querySelector('input[name="warikan-unit"]:checked').value, 10);

    if (!total || total < 1) { showResult(box, '<p class="big">会計金額を入力してください</p>', true); return; }
    if (!people || people < 1) { showResult(box, '<p class="big">人数を入力してください</p>', true); return; }

    var per = Math.ceil(total / people / unit) * unit;
    var collected = per * people;
    var extra = collected - total;
    var extraNote = extra === 0
      ? "ちょうど集まります。"
      : "合計 " + yen(collected) + " 集まり、" + yen(extra) + " 余ります（幹事さんの調整分に）。";

    showResult(box,
      '<p class="big">一人 ' + yen(per) + "</p>" +
      '<p class="sub-line">' + yen(total) + " ÷ " + people + "人（" + unit + "円単位で切り上げ）</p>" +
      '<p class="sub-line">' + extraNote + "</p>");
  });

  /* ===== ツール3: 消費税 ===== */
  document.getElementById("tax-btn").addEventListener("click", function () {
    var box = document.getElementById("tax-result");
    var amount = parseInt(document.getElementById("tax-amount").value, 10);
    var dir = document.querySelector('input[name="tax-dir"]:checked').value;
    var rate = parseInt(document.querySelector('input[name="tax-rate"]:checked').value, 10);

    if (!amount || amount < 1) { showResult(box, '<p class="big">金額を入力してください</p>', true); return; }

    if (dir === "add") {
      var tax = Math.floor(amount * rate / 100);
      showResult(box,
        '<p class="big">税込 ' + yen(amount + tax) + "</p>" +
        '<p class="sub-line">本体 ' + yen(amount) + " ＋ 消費税（" + rate + "%）" + yen(tax) + "</p>" +
        '<p class="sub-line">※ 端数は切り捨てで計算しています。</p>');
    } else {
      var base = Math.round(amount / (1 + rate / 100));
      showResult(box,
        '<p class="big">税抜 ' + yen(base) + "</p>" +
        '<p class="sub-line">税込 ' + yen(amount) + " − 消費税（" + rate + "%）分 " + yen(amount - base) + "</p>" +
        '<p class="sub-line">※ 四捨五入のため 1円前後ずれる場合があります。</p>');
    }
  });
})();
