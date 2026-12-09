import { describe, it, expect } from "vitest";
import { analyze, parseTable, parseTime, normalizeAction, gradeOf, toCsv, SIGNALS, LIMITS } from "../assets/auditrail.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);

describe("표 읽기", () => {
  it("쉼표 머리글을 읽는다", () => {
    const t = "시각,사용자,행위,대상,결과,IP\n2026-11-02 09:00:00,김,열람,문서1,성공,10.0.0.1";
    const p = parseTable(t);
    expect(p.ok).toBe(true);
    expect(p.cols).toEqual({ time: 0, user: 1, action: 2, target: 3, result: 4, ip: 5 });
    expect(p.rows.length).toBe(1);
  });
  it("탭 머리글을 읽는다", () => {
    const p = parseTable("time\tuser\taction\n2026-11-02 09:00:00\tkim\tview");
    expect(p.ok).toBe(true);
    expect(p.rows.length).toBe(1);
  });
  it("영문 머리글을 읽는다", () => {
    const p = parseTable("time,user,action,target,result,ip\n2026-11-02 09:00:00,kim,view,d1,ok,10.0.0.1");
    expect(p.ok).toBe(true);
    expect(p.cols.user).toBe(1);
  });
  it("머리글이 없으면 header 오류", () => {
    const p = parseTable("a,b,c\n1,2,3");
    expect(p.ok).toBe(false);
    expect(p.error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("").error).toBe("empty");
  });
  it("따옴표 안의 쉼표를 지킨다", () => {
    const p = parseTable('시각,사용자,행위\n2026-11-02 09:00:00,"김, 서연",열람');
    expect(p.rows[0][1]).toBe("김, 서연");
  });
});

describe("시각 읽기", () => {
  it("연-월-일 시:분:초", () => {
    const d = parseTime("2026-11-20 13:05:00");
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(10);
    expect(d.getDate()).toBe(20);
    expect(d.getHours()).toBe(13);
  });
  it("T 구분자", () => {
    expect(parseTime("2026-11-20T23:40").getHours()).toBe(23);
  });
  it("불가능한 값은 null", () => {
    expect(parseTime("2026-13-40 99:99")).toBe(null);
    expect(parseTime("2026-02-31 10:00:00")).toBe(null);
    expect(parseTime("언제")).toBe(null);
  });
  it("빈 값은 null", () => {
    expect(parseTime("")).toBe(null);
  });
});

describe("행위 정규화", () => {
  it("한국어 행위", () => {
    expect(normalizeAction("내려받기")).toBe("download");
    expect(normalizeAction("내보내기")).toBe("export");
    expect(normalizeAction("열람")).toBe("view");
    expect(normalizeAction("접근 거부")).toBe("deny");
    expect(normalizeAction("삭제")).toBe("delete");
    expect(normalizeAction("관리자 설정")).toBe("admin");
    expect(normalizeAction("로그인")).toBe("login");
  });
  it("영어 행위", () => {
    expect(normalizeAction("download")).toBe("download");
    expect(normalizeAction("access denied", "denied")).toBe("deny");
    expect(normalizeAction("view")).toBe("view");
    expect(normalizeAction("admin change")).toBe("admin");
  });
  it("모르는 행위는 other", () => {
    expect(normalizeAction("인쇄")).toBe("other");
  });
});

describe("점수와 등급", () => {
  it("등급 경계", () => {
    expect(gradeOf(100)).toBe("A+");
    expect(gradeOf(97)).toBe("A+");
    expect(gradeOf(90)).toBe("A");
    expect(gradeOf(80)).toBe("B");
    expect(gradeOf(60)).toBe("D");
    expect(gradeOf(59.9)).toBe("F");
  });
  it("신호는 여덟 개, 합이 100", () => {
    expect(SIGNALS.length).toBe(8);
    expect(SIGNALS.reduce((a, s) => a + s.max, 0)).toBe(100);
  });
});

describe("조용한 달 표본", () => {
  const r = analyze(SAMPLE_CLEAN_KO);
  it("100.0 A+", () => {
    expect(r.ok).toBe(true);
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
  });
  it("발견 0건", () => {
    expect(r.findings.length).toBe(0);
  });
  it("사람 다섯, 야간 0, 거부 0", () => {
    expect(r.stats.users).toBe(5);
    expect(r.stats.night).toBe(0);
    expect(r.stats.denies).toBe(0);
  });
  it("영문 표본도 같다", () => {
    expect(analyze(SAMPLE_CLEAN_EN).score).toBe(100);
  });
});

describe("손볼 곳이 많은 달 표본", () => {
  const r = analyze(SAMPLE_BUSY_KO);
  it("50.2 F", () => {
    expect(r.ok).toBe(true);
    expect(r.score).toBe(50.2);
    expect(r.grade).toBe("F");
  });
  it("여덟 종류의 자리를 찾는다", () => {
    const c = new Set(codes(r));
    for (const code of ["bulk", "nightAdmin", "denied", "inactive", "offHours", "gap", "delete", "failSuccess", "unreadable"]) {
      expect(c.has(code)).toBe(true);
    }
  });
  it("대량 내려받기는 한 사람, 기준 50건", () => {
    const f = r.findings.find((x) => x.code === "bulk");
    expect(f.count).toBe(1);
    expect(f.data.limit).toBe(LIMITS.bulk);
    expect(f.data.users[0][1]).toBeGreaterThan(50);
  });
  it("심야 관리자 작업은 3건", () => {
    expect(r.findings.find((x) => x.code === "nightAdmin").count).toBe(3);
  });
  it("퇴사 계정 7건", () => {
    const f = r.findings.find((x) => x.code === "inactive");
    expect(f.count).toBe(7);
    expect(f.data.users[0]).toContain("퇴사");
  });
  it("기록 공백을 찾는다", () => {
    const f = r.findings.find((x) => x.code === "gap" && x.data.gaps);
    expect(f.data.gaps[0].days).toBeGreaterThanOrEqual(LIMITS.gapDays);
  });
  it("읽지 못한 행 1건", () => {
    expect(r.stats.unreadable).toBe(1);
    expect(r.findings.find((x) => x.code === "unreadable").rows).toContain(312);
  });
  it("행 번호를 남긴다", () => {
    const f = r.findings.find((x) => x.code === "failSuccess");
    expect(f.rows.length).toBeGreaterThan(0);
    expect(f.rows.every((n) => Number.isInteger(n) && n >= 2)).toBe(true);
  });
  it("영문 표본과 같은 점수", () => {
    const en = analyze(SAMPLE_BUSY_EN);
    expect(en.score).toBe(r.score);
    expect(en.findings.length).toBe(r.findings.length);
  });
  it("하루 띠는 날짜마다 하나", () => {
    expect(r.days.length).toBe(r.stats.days);
    expect(r.days[0].date < r.days[r.days.length - 1].date).toBe(true);
  });
});

describe("옵션 — 퇴사 계정 목록", () => {
  it("이름을 직접 주면 그 계정을 잡는다", () => {
    const t = "시각,사용자,행위\n2026-11-02 09:00:00,kim,열람\n2026-11-02 10:00:00,lee,열람\n2026-11-02 11:00:00,park,열람\n2026-11-02 12:00:00,choi,열람\n2026-11-02 13:00:00,nam,열람";
    const r = analyze(t, { inactiveUsers: ["lee"] });
    const f = r.findings.find((x) => x.code === "inactive");
    expect(f).toBeTruthy();
    expect(f.data.users).toContain("lee");
  });
});

describe("경계", () => {
  it("5건 미만이면 40 이하", () => {
    const t = "시각,사용자,행위\n2026-11-02 09:00:00,a,열람\n2026-11-03 09:00:00,b,열람";
    expect(analyze(t).score).toBeLessThanOrEqual(40);
  });
  it("읽을 행이 없으면 0건", () => {
    const r = analyze("시각,사용자,행위\n잘못,,-");
    expect(r.stats.events).toBe(0);
    expect(r.findings.some((f) => f.code === "unreadable")).toBe(true);
  });
  it("표본 선택 함수", () => {
    expect(sample("clean", "ko")).toBe(SAMPLE_CLEAN_KO);
    expect(sample("busy", "en")).toBe(SAMPLE_BUSY_EN);
  });
});

describe("CSV 내보내기", () => {
  it("머리글과 발견 수가 맞는다", () => {
    const csv = toCsv(analyze(SAMPLE_BUSY_KO), "ko");
    expect(csv.startsWith("\uFEFF")).toBe(true);
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toContain("심각도");
    expect(lines.length).toBe(analyze(SAMPLE_BUSY_KO).findings.length + 1);
  });
  it("영문 머리글", () => {
    expect(toCsv(analyze(SAMPLE_BUSY_KO), "en")).toContain("severity");
  });
});
