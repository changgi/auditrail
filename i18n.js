/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 기록": "01 — Log",
"02 — 점수": "02 — Score",
"03 — 하루": "03 — Days",
"04 — 사람": "04 — People",
"05 — 할 일": "05 — To check",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"11": "11",
"11-02~11-30": "02–30 Nov",
"310건 · 발견 9": "310 events · 9 findings",
"325건 · 발견 8": "325 events · 8 findings",
"3건": "3",
"50건·20건·5일·5회 같은 값은 법령이 정한 값이 아니라 이 도구가 정한 실무 기준입니다. 기관의 기준이 다르면 화면에 적힌 값을 근거로 담당자가 조정해 판단합니다. 접속기록 보관·점검 의무(개인정보보호법 제29조, 같은 법 시행령 제30조)를 대신하지 않습니다.": "Values such as 50 events, 20 denials, 5 days or 5 attempts are not statutory limits but this tool's own working lines. If your institution differs, adjust them and judge on what the screen shows. It does not replace your duty to keep and review access logs (Personal Information Protection Act Article 29, Enforcement Decree Article 30).",
"61건": "61",
"72건": "72",
"7건": "7",
"8": "8",
"Auditrail 홈": "Auditrail home",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"RULE 1": "RULE 1",
"RULE 2": "RULE 2",
"RULE 3": "RULE 3",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Changgi Song · MIT License · no server, no personal data",
"· 외부 CDN 0 · 정적 페이지": "· 0 external CDN · static page",
"—": "—",
"— 붙여넣은 기록은 보내지 않고 이 화면에서만 셉니다. 퇴사·휴직 계정은 쉼표로 나눠 적으면 그 계정의 접속을 따로 표시합니다.": "— pasted logs are counted here and sent nowhere. List left or on-leave accounts separated by commas to mark their access separately.",
"값": "Value",
"거부": "Denied",
"공백": "Gaps",
"규칙": "Rules",
"기간": "Period",
"기록": "Log",
"기록 넣기로 바로 가기": "Skip to the log",
"기록 없음": "No log",
"기록 있는 날": "Days with log",
"기록 파일 고르기": "Choose a log file",
"기록은 남지 않는다": "The log does not stay",
"기록이 5건보다 적으면 점수를 40 이하로 제한합니다. 읽지 못한 행은 따로 표시하며, 시각 형식이 다르면 먼저 형식을 맞춰 주세요. 표본은 가상이며, 붙여넣은 기록은 전송되지 않습니다.": "With fewer than five events the score is capped at 40. Rows that could not be read are listed separately; if your time format differs, align it first. Samples are fictional and pasted logs are never sent.",
"기준값은 이 도구의 것": "The thresholds belong to this tool",
"남은 확인 목록": "Remaining list",
"낮음": "Low",
"내 기록 넣기": "Add my log",
"내려받기": "Downloads",
"높음": "High",
"대량": "Bulk",
"마지막": "Last",
"만든 사람": "Made by",
"많이 접속한 사람이 문제인 것은 아닙니다. 내려받기와 거부, 야간·주말 비율을 나란히 놓고 업무와 맞는지 사람이 판단합니다.": "Someone who logs in often is not a problem in itself. Downloads, denials and the night-weekend share sit side by side so a person can judge whether they fit the work.",
"머리글": "Header",
"무엇을 먼저 볼까": "What to look at first",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(기간·기록 수·판정 규칙)을 함께 적습니다. 이 보고서는 위법 여부를 판정하지 않고, 확인할 자리와 근거만 남깁니다.": "Every sentence carries the condition the number came from — period, event count, rule version. This report does not rule on legality; it leaves the places to check and the evidence.",
"바닥글 링크": "Footer links",
"바로 점검하기": "Review a sample",
"발견한 것": "What it found",
"버전": "version",
"보고서": "Report",
"보통": "Medium",
"비우기": "Clear",
"사람": "People",
"사람마다 남긴 자국": "The marks each person left",
"사용 안내": "How to use",
"사용자": "User",
"삭제": "Delete",
"상태": "Status",
"설치": "install",
"숫자에 조건을 붙여": "Every number with its condition",
"시각, 사용자, 행위": "time, user, action",
"시각,사용자,행위,대상,결과,IP": "time,user,action,target,result,ip",
"시각·사용자·행위 세 열이 있으면 됩니다. 결과·대상·IP가 있으면 함께 읽습니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 기록은 저장되지도 전송되지도 않습니다.": "Three columns — time, user, action — are enough. Result, target and IP are read when present. Commas and tabs both work, and a table copied from a spreadsheet pastes straight in. Nothing is stored or sent.",
"시각·사용자·행위를 읽어 대량 내려받기(한 사람 50건 초과), 심야 관리자 작업(22시~06시), 반복 접근 거부(한 사람 20건 초과), 퇴사·휴직 계정, 야간·주말 편중(10건 이상 중 50% 이상), 기록 공백(5일 이상), 삭제·파기, 연속 실패 뒤 성공(5회 이상)을 셉니다. 누가 본인인지, 목적이 정당한지는 판정하지 않습니다.": "From time, user and action it counts bulk downloads (over 50 events for one person), night admin actions (22:00–06:00), repeated denials (over 20 for one person), left or on-leave accounts, a night-weekend share (50% or more of at least 10 events), missing days (5 or more), deletions, and runs of failures followed by success (5 or more). It does not judge who was at the keyboard or whether the purpose was legitimate.",
"신호": "signals",
"심각도 필터": "Severity filter",
"심야": "Night",
"심야 관리자 작업": "Night admin actions",
"야간": "Off-hrs",
"야간·주말": "Night/weekend",
"여덟 신호": "Eight signals",
"연속": "Retry",
"예:": "e.g.",
"예: jihun.han, sera.oh": "e.g. jihun.han, sera.oh",
"오늘 확인할 세 가지": "Three things to check today",
"이 도구는 브라우저에서 기록을 셉니다. JavaScript를 켜 주세요.": "This tool counts the log in your browser. Please turn JavaScript on.",
"이상한 하루만 남긴다": "only the odd days left",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점검 점수": "Review score",
"점검하기": "Review",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 확인하지 못한 것(접속한 사람이 본인인지, 내려받은 목적이 정당한지)을 항상 함께 적습니다.": "The score sums eight signals. Separately from the score, it always states what this tool cannot see: whether the person at the keyboard was the account holder, and whether the download was for a legitimate purpose.",
"점수를 가장 많이 잃은 신호부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "It starts with the signal that lost the most points. Each card also says what to write down once the check is done.",
"접속기록": "Access log",
"접속기록 월 점검": "Monthly access-log review",
"접속기록은 브라우저 안에서만 읽고, 점검이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 인물·가상 기관입니다.": "The log is read inside the browser and nothing is stored when the review ends. Reports and CSVs exist only when you choose to save them. Every sample uses fictional people and a fictional institution.",
"접속기록을 그대로 넣으면 한 사람이 너무 많이 내려받은 날, 새벽에 관리자 화면을 만진 시각, 같은 자리에서 반복해 거부당한 흔적, 퇴사한 계정의 접속, 기록이 비어 있는 날을 찾습니다. 점수보다 먼저, 확인할 자리를 행 번호와 함께 남깁니다.": "Paste an access log as it is and Auditrail finds the days one person downloaded too much, the hour someone touched the admin screen before dawn, repeated denials from one address, accounts of people who have left, and days with no log at all. Before any score, it leaves the places to check with their row numbers.",
"접속기록을 그대로 넣으세요": "Paste the access log as it is",
"주간": "Day",
"주말": "Weekend",
"주요 섹션": "Main sections",
"칸 하나가 하루입니다. 막대 높이는 그날의 기록 수, 진한 부분은 야간(22시~06시) 기록입니다. 비어 있는 칸이 길게 이어지면 기록이 남지 않은 날입니다.": "One cell is one day. Bar height is that day's event count; the darker part is the night share (22:00–06:00). A long run of empty cells means days with no log.",
"퇴사": "Left",
"퇴사 계정 접속": "Leaver account access",
"퇴사·휴직 계정": "Left or on-leave accounts",
"판정 규칙": "How it judges",
"표본 · 한빛시 기록원 2026-11": "Sample · Hanbit City Archives, Nov 2026",
"표본 — 손볼 곳이 많은 달": "Sample — a month to fix",
"표본 — 조용한 달": "Sample — a quiet month",
"표본 접속기록 점검 요약": "Sample access-log review summary",
"표에 적힌 것만 셈": "Only what the table says",
"하루": "Days",
"하루 띠": "Day strip",
"한 달 접속기록,": "One month of access,",
"한 달 접속기록, 이상한 하루만 남긴다": "One month of access, only the odd days left",
"한 달 접속기록에서 확인할 자리를 찾아 행 번호와 함께 정리하고 월 점검 조서를 만드는 정적 페이지입니다. 기록을 고치거나 어디로 보내지 않습니다.": "A static page that finds the places to check in one month of access logs, keeps their row numbers, and writes the monthly review note. It does not edit or send your log.",
"한 달을 하루 단위로 늘어놓으면": "Lay the month out day by day",
"한 달의 하루별 기록 수": "Event count per day across the month",
"한 사람의 내려받기": "One person's downloads",
"할 일": "To check",
"확인할 자리": "Place to check",
"확인할 자리 8곳": "8 places to check",
"확인할 자리 9곳": "9 places to check"
};
  var RULES = [];
  var TITLE_EN = "Auditrail — One month of access, only the odd days left";
  var META_EN = {"description": "Paste an access log and Auditrail counts bulk downloads, night admin actions, repeated denials, leavers still logging in and missing days, then writes the monthly review note. The log never leaves the browser.", "og:locale": "en_US", "og:title": "One month of access, only the odd days left", "og:description": "Bulk downloads, night admin actions, repeated denials, leaver accounts, missing days — counted into a monthly review. Nothing is sent.", "twitter:title": "Auditrail — One month of access, only the odd days left", "twitter:description": "Find the places to check in one month of access logs, in order. Inside your browser.", "og:image:alt": "Auditrail screen — a day-by-day strip of one month of access with a review score"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
