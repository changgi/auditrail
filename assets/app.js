/*!
 * app.js — Auditrail 화면. 셈은 auditrail.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, toCsv, VERSION, RULE_DATE } from "./auditrail.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const T = {
  ko: {
    ready: (s) => `기록 ${NF.format(s.events)}건 · 사람 ${NF.format(s.users)}명 · ${s.from}~${s.to}`,
    empty: "기록을 기다리는 중입니다.",
    noDoc: "점검할 기록이 없습니다.",
    badHeader: (h) => `머리글에서 시각·사용자·행위 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    emptyTable: "표에 읽을 행이 없습니다.",
    band: { ready: "확인할 자리 적음 — 표시된 곳만 보면 됩니다", partial: "확인할 자리 있음 — 순서대로 보세요", poor: "먼저 볼 자리 많음 — 높은 등급부터" },
    scoreNote: (v) => `규칙 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "확인할 자리를 찾지 못했습니다. 남은 것은 사람이 확인할 몫입니다.",
    names: {
      bulk: "대량 내려받기", nightAdmin: "심야 관리자 작업", denied: "반복 접근 거부", inactive: "퇴사·휴직 계정",
      offHours: "야간·주말 편중", gap: "기록 공백", delete: "삭제·파기", failSuccess: "연속 실패 뒤 성공",
    },
    short: { bulk: "대량", nightAdmin: "심야", denied: "거부", inactive: "퇴사", offHours: "야간", gap: "공백", delete: "삭제", failSuccess: "연속" },
    ev: {
      bulk: (v) => `${v.count}명이 기준(50건)을 넘겼습니다`,
      nightAdmin: (v) => `${v.count}건이 22시~06시에 있었습니다`,
      denied: (v) => `${v.count}명이 기준(20건)을 넘겼습니다`,
      inactive: (v) => `퇴사·휴직 계정의 기록 ${v.count}건`,
      offHours: (v) => `${v.count}명이 10건 중 절반 이상을 야간·주말에 남겼습니다`,
      gap: (v) => (v.count ? `확인할 공백 ${v.count}곳` : "공백 없음"),
      delete: (v) => `삭제·파기 ${v.count}건`,
      failSuccess: (v) => `연속 실패 뒤 성공 ${v.count}건`,
    },
    next: {
      bulk: "그 사람의 업무에 대량 내려받기가 포함되는지, 묶음 내려받기 도구를 썼는지 확인하고 필요하면 비밀번호를 바꿉니다.",
      nightAdmin: "당직·정기 작업으로 미리 정해 둔 시간인지 확인하고, 아니면 승인 기록과 단말을 남깁니다.",
      denied: "권한이 없어 반복해 거부된 것인지, 문서 식별자를 잘못 넣은 것인지 확인합니다. 반복되면 권한 신청 절차로 안내합니다.",
      inactive: "퇴사·휴직 처리일과 마지막 접속일을 맞춰 보고, 계정이 열려 있었다면 즉시 잠급니다.",
      offHours: "교대 근무·재택 등 업무 형태로 설명되는지 확인합니다. 설명되지 않으면 본인 접속인지 확인합니다.",
      gap: "기록이 남지 않은 이유(서버 점검·수집 실패·보관 기간)를 확인하고, 수집이 끊겼다면 다시 받습니다.",
      delete: "삭제가 정해진 절차(승인·기록)를 거쳤는지 확인합니다. 승인 없는 삭제는 파기 대장과 대조합니다.",
      failSuccess: "같은 자리에서 반복 실패 뒤 성공한 기록은 비밀번호 추측 가능성이 있으므로 본인 확인과 비밀번호 변경을 권합니다.",
    },
    code: {
      bulk: { title: "대량 내려받기", fix: (d) => `${d.users.map((u) => `${u[0]} ${NF.format(u[1])}건`).join(" · ")} — 기준 ${d.limit}건` },
      nightAdmin: { title: "심야 관리자 작업", fix: (d) => `${d.users.join(" · ")} — 22시~06시` },
      denied: { title: "반복 접근 거부", fix: (d) => `${d.users.map((u) => `${u[0]} ${NF.format(u[1])}건`).join(" · ")} — 기준 ${d.limit}건` },
      inactive: { title: "퇴사·휴직 계정 접속", fix: (d) => d.users.join(" · ") },
      offHours: { title: "야간·주말 편중", fix: (d) => `${d.users.map((u) => `${u[0]} ${u[1]}%`).join(" · ")} — 기준 ${d.share}%` },
      gap: { title: "기록 공백", fix: (d) => (d.gaps ? d.gaps.map((g) => `${g.from}~${g.to} (${g.days}일)`).join(" · ") : `${d.span}일 — 기준 ${d.need}일`) },
      span: { title: "기간이 짧음", fix: (d) => `${d.span}일 — 한 달을 덮는지 확인` },
      delete: { title: "삭제·파기", fix: (d) => d.users.join(" · ") },
      failSuccess: { title: "연속 실패 뒤 성공", fix: (d) => d.pairs.map((p) => `${p[0]} ${p[1]}회`).join(" · ") },
      unreadable: { title: "읽지 못한 행", fix: (d) => `행 ${d.rows.join(", ")} — 시각 형식·사용자 확인` },
    },
    findNote: (n) => `${n}건`,
    chartNote: (d) => `${d}일`,
    tableEmpty: "표시할 사람이 없습니다.",
    status: { inactive: "퇴사·휴직", many: "내려받기 많음", normal: "—" },
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "확인할 자리가 없습니다. 다음 달에 같은 방식으로 다시 점검하세요.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`${s.from}~${s.to} 기록 ${NF.format(s.events)}건(사람 ${NF.format(s.users)}명, 읽지 못한 행 ${NF.format(s.unreadable)}건)을 규칙 ${r.ruleDate} 기준 여덟 신호로 점검했습니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 확인할 자리의 수준별 감점 합이며, 위법 여부의 판정이 아닙니다.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.ko.names[x.key]);
      if (failed.length) lines.push(`기준을 넘긴 신호는 ${failed.join(", ")}입니다.`);
      else lines.push("여덟 신호 모두 기준 안에 있습니다.");
      for (const f of r.findings.slice(0, 3)) {
        const c = T.ko.code[f.code];
        lines.push(`${c.title} — ${c.fix(f.data)}. 해당 행: ${f.rows.length ? f.rows.join(", ") : "표 밖(기간)"}.`);
      }
      lines.push(`같은 자리에서 반복된 거부 ${NF.format(s.denies)}건, 야간 기록 ${NF.format(s.night)}건, 내려받기 ${NF.format(s.downloads)}건은 조건과 함께 위에 적었습니다.`);
      lines.push("이 도구는 접속한 사람이 본인인지, 내려받은 목적이 정당한지 판정하지 않습니다. 확인 결과는 접속기록 점검 대장에 적어 남기세요.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. CSV·TSV·TXT 파일인지 확인해 주세요.",
    fileBig: "파일이 5MB를 넘습니다. 한 달치로 나눠 주세요.",
    fileOk: (n) => `${n}개 파일을 읽었습니다.`,
    picker: "고른 파일",
    headers: "시각, 사용자, 행위",
    tableHead: ["사용자", "기록", "내려받기", "거부", "야간·주말", "마지막", "상태"],
  },
  en: {
    ready: (s) => `${NF.format(s.events)} events · ${NF.format(s.users)} people · ${s.from} to ${s.to}`,
    empty: "Waiting for a log.",
    noDoc: "No log to review.",
    badHeader: (h) => `Could not find time, user and action columns. Header found: ${h || "none"}`,
    emptyTable: "The table has no readable rows.",
    band: { ready: "Few places to check — read the marked ones", partial: "Some places to check — go in order", poor: "Many places to check — start with high" },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing to flag. What remains is for a person to check.",
    names: {
      bulk: "Bulk downloads", nightAdmin: "Night admin actions", denied: "Repeated denials", inactive: "Left or on-leave accounts",
      offHours: "Night and weekend share", gap: "Missing days", delete: "Deletions", failSuccess: "Failures then success",
    },
    short: { bulk: "Bulk", nightAdmin: "Night", denied: "Denied", inactive: "Left", offHours: "Off-hrs", gap: "Gaps", delete: "Delete", failSuccess: "Retry" },
    ev: {
      bulk: (v) => `${v.count} people above the 50-event line`,
      nightAdmin: (v) => `${v.count} events between 22:00 and 06:00`,
      denied: (v) => `${v.count} people above the 20-denial line`,
      inactive: (v) => `${v.count} events from left or on-leave accounts`,
      offHours: (v) => `${v.count} people with half or more outside office hours`,
      gap: (v) => (v.count ? `${v.count} gaps to check` : "No gap"),
      delete: (v) => `${v.count} deletions`,
      failSuccess: (v) => `${v.count} runs of failures then success`,
    },
    next: {
      bulk: "Check whether bulk download is part of that person's work and whether a batch tool was used; rotate the password if not.",
      nightAdmin: "Check whether the hour is an approved on-call or scheduled job; if not, record the approval and the device.",
      denied: "Check whether the denials came from missing rights or mistyped identifiers. Repeated denials belong in the access-request process.",
      inactive: "Compare the leaving date with the last access; if the account was still open, lock it now.",
      offHours: "Check whether shift work or remote work explains it. If not, confirm that the person was the one at the keyboard.",
      gap: "Find out why no log exists (maintenance, collection failure, retention). If collection stopped, collect the period again.",
      delete: "Check that the deletion followed the approved procedure. Unexplained deletions go against the destruction register.",
      failSuccess: "Repeated failures followed by success at one address may mean password guessing; verify the person and rotate the password.",
    },
    code: {
      bulk: { title: "Bulk downloads", fix: (d) => `${d.users.map((u) => `${u[0]} ${NF.format(u[1])}`).join(" · ")} — line ${d.limit}` },
      nightAdmin: { title: "Night admin actions", fix: (d) => `${d.users.join(" · ")} — 22:00–06:00` },
      denied: { title: "Repeated denials", fix: (d) => `${d.users.map((u) => `${u[0]} ${NF.format(u[1])}`).join(" · ")} — line ${d.limit}` },
      inactive: { title: "Left or on-leave account", fix: (d) => d.users.join(" · ") },
      offHours: { title: "Night and weekend share", fix: (d) => `${d.users.map((u) => `${u[0]} ${u[1]}%`).join(" · ")} — line ${d.share}%` },
      gap: { title: "Missing days", fix: (d) => (d.gaps ? d.gaps.map((g) => `${g.from}–${g.to} (${g.days}d)`).join(" · ") : `${d.span} days — needs ${d.need}`) },
      span: { title: "Short period", fix: (d) => `${d.span} days — check it covers the month` },
      delete: { title: "Deletions", fix: (d) => d.users.join(" · ") },
      failSuccess: { title: "Failures then success", fix: (d) => d.pairs.map((p) => `${p[0]} ${p[1]}×`).join(" · ") },
      unreadable: { title: "Rows not read", fix: (d) => `rows ${d.rows.join(", ")} — check the time format and user` },
    },
    findNote: (n) => `${n}`,
    chartNote: (d) => `${d} days`,
    tableEmpty: "No people to show.",
    status: { inactive: "Left / leave", many: "Heavy download", normal: "—" },
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to check. Run the same review next month.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Reviewed ${NF.format(s.events)} events from ${s.from} to ${s.to} (${NF.format(s.users)} people, ${NF.format(s.unreadable)} unreadable rows) against eight signals, rules ${r.ruleDate}.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). The score sums deductions per finding; it is not a legal verdict.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.en.names[x.key]);
      if (failed.length) lines.push(`Signals above the line: ${failed.join(", ")}.`);
      else lines.push("All eight signals are within their lines.");
      for (const f of r.findings.slice(0, 3)) {
        const c = T.en.code[f.code];
        lines.push(`${c.title} — ${c.fix(f.data)}. Rows: ${f.rows.length ? f.rows.join(", ") : "outside the table (period)"}.`);
      }
      lines.push(`Repeated denials ${NF.format(s.denies)}, night events ${NF.format(s.night)} and downloads ${NF.format(s.downloads)} are listed above with their conditions.`);
      lines.push("This tool cannot tell whether the person at the keyboard was the account holder, or whether the purpose was legitimate. Record what you find in the access-log review register.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Choose a CSV, TSV or TXT file.",
    fileBig: "The file is over 5 MB. Split it by month.",
    fileOk: (n) => `Read ${n} files.`,
    picker: "Chosen file",
    headers: "time, user, action",
    tableHead: ["User", "Events", "Downloads", "Denied", "Night/weekend", "Last", "Status"],
  },
};

const t = T[EN ? "en" : "ko"];

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function useSample(kind) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    return;
  }
  const inactiveUsers = $("#inactive-input").value.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  state = analyze(text, { inactiveUsers });
  render();
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function fmtDate(d) {
  return EN ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
    : `${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#input-status").textContent = t.empty;
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#chart-body").innerHTML = "";
  $("#people-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#month-note").textContent = "—";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader(r.header ? r.header.join(", ") : "");
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  $("#signals-note").textContent = t.signalsNote(pass);
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  renderBars(r);
  renderFindings(r);
  renderChart(r);
  renderPeople(r);
  renderFixes(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.names[s.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / s.max) * 100))}%`;
    row.dataset.on = v.score >= s.max * 0.9 ? "1" : "0";
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.score.toFixed(1)}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.className = "finding";
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = c.title;
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = f.rows.length ? (EN ? `rows ${f.rows.join(", ")}` : `행 ${f.rows.join(", ")}`) : (EN ? "period" : "기간");
    head.append(h, where);
    const text = document.createElement("p");
    text.textContent = c.fix(f.data);
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChart(r) {
  const box = $("#chart-body");
  box.innerHTML = "";
  const days = r.days;
  if (!days.length) return;
  const W = 1000;
  const H = 210;
  const padL = 8;
  const padB = 26;
  const n = days.length;
  const gap = 3;
  const bw = (W - padL * 2 - gap * (n - 1)) / n;
  const max = Math.max(1, ...days.map((d) => d.n));
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Events per day across the month" : "한 달의 하루별 기록 수");
  days.forEach((d, i) => {
    const x = padL + i * (bw + gap);
    const h = ((H - padB - 10) * d.n) / max;
    if (d.weekend) {
      const bg = document.createElementNS(NS, "rect");
      bg.setAttribute("x", String(x - gap / 2));
      bg.setAttribute("y", "4");
      bg.setAttribute("width", String(bw + gap));
      bg.setAttribute("height", String(H - padB - 4));
      bg.setAttribute("fill", "rgba(34,48,77,0.06)");
      svg.appendChild(bg);
    }
    const bar = document.createElementNS(NS, "rect");
    bar.setAttribute("x", String(x));
    bar.setAttribute("y", String(H - padB - h));
    bar.setAttribute("width", String(bw));
    bar.setAttribute("height", String(h));
    bar.setAttribute("rx", "2");
    bar.setAttribute("class", "vs-bar");
    svg.appendChild(bar);
    if (d.night) {
      const nh = (h * d.night) / d.n;
      const nb = document.createElementNS(NS, "rect");
      nb.setAttribute("x", String(x));
      nb.setAttribute("y", String(H - padB - nh));
      nb.setAttribute("width", String(bw));
      nb.setAttribute("height", String(nh));
      nb.setAttribute("rx", "2");
      nb.setAttribute("class", "vs-night");
      svg.appendChild(nb);
    }
    if (n <= 32) {
      const label = document.createElementNS(NS, "text");
      label.setAttribute("x", String(x + bw / 2));
      label.setAttribute("y", String(H - 8));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "vs-day");
      label.textContent = String(Number(d.date.slice(8)));
      svg.appendChild(label);
    }
  });
  box.appendChild(svg);
  $("#month-note").textContent = t.chartNote(n);
  $("#k-events").textContent = NF.format(r.stats.events);
  $("#k-days").textContent = NF.format(r.stats.days);
  $("#k-night").textContent = NF.format(r.stats.night);
  $("#k-denies").textContent = NF.format(r.stats.denies);
}

function renderPeople(r) {
  const tb = $("#people-table tbody");
  tb.innerHTML = "";
  if (!r.users.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 7;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const u of r.users) {
    const tr = document.createElement("tr");
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = u.user;
    const cells = [u.n, u.dl, u.deny, `${Math.round((u.off / u.n) * 100)}%`, fmtDate(u.last)];
    tr.appendChild(name);
    for (const v of cells) {
      const td = document.createElement("td");
      td.textContent = typeof v === "number" ? NF.format(v) : v;
      tr.appendChild(td);
    }
    const st = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    if (u.inactive) {
      chip.dataset.k = "inactive";
      chip.textContent = t.status.inactive;
    } else if (u.dl > 50) {
      chip.dataset.k = "many";
      chip.textContent = t.status.many;
    } else {
      chip.textContent = t.status.normal;
    }
    st.appendChild(chip);
    tr.appendChild(st);
    tb.appendChild(tr);
  }
}

function lost(score, max) {
  return Math.round((max - score) * 10) / 10;
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: lost(r.signals[s.key].score, s.max) })).sort((a, b) => b.lost - a.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost: v }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.names[s.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(v);
    const ev = document.createElement("p");
    ev.className = "fixcard__ev";
    ev.textContent = t.ev[s.key](r.signals[s.key]);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, ev, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const c = t.code[f.code] || { title: f.code, fix: () => "" };
    const li = document.createElement("li");
    li.textContent = `${c.title} — ${c.fix(f.data)}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#doc-text").focus();
  });
  $("#sample-busy").addEventListener("click", () => useSample("busy"));
  $("#sample-busy-2").addEventListener("click", () => useSample("busy"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#inactive-input").addEventListener("change", run);

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      $("#doc-text").value = await file.text();
      $("#input-status").textContent = t.fileOk(1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Access log review" : "접속기록 월 점검"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("auditrail-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("auditrail-findings.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("busy");
