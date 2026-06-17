"use client";

import { useEffect, useState } from "react";

const ATPT = "M10";
const SCHUL = "8000037";
const DAYS = ["월", "화", "수", "목", "금"];
const PERIODS = [1, 2, 3, 4, 5, 6, 7];
const PERIOD_TIMES = ["08:30", "09:20", "10:10", "11:00", "13:00", "13:50", "14:40"];

const SUBJECT_COLORS: Record<string, string> = {
  국어: "bg-red-50 text-red-700 border-red-200",
  수학: "bg-blue-50 text-blue-700 border-blue-200",
  영어: "bg-green-50 text-green-700 border-green-200",
  과학: "bg-cyan-50 text-cyan-700 border-cyan-200",
  사회: "bg-yellow-50 text-yellow-700 border-yellow-200",
  역사: "bg-amber-50 text-amber-700 border-amber-200",
  물리학: "bg-violet-50 text-violet-700 border-violet-200",
  화학: "bg-purple-50 text-purple-700 border-purple-200",
  생명과학: "bg-emerald-50 text-emerald-700 border-emerald-200",
  지구과학: "bg-teal-50 text-teal-700 border-teal-200",
  체육: "bg-orange-50 text-orange-700 border-orange-200",
  음악: "bg-pink-50 text-pink-700 border-pink-200",
  미술: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
  기술: "bg-slate-100 text-slate-700 border-slate-300",
  가정: "bg-rose-50 text-rose-700 border-rose-200",
  정보: "bg-indigo-50 text-indigo-700 border-indigo-200",
  한국사: "bg-amber-50 text-amber-700 border-amber-200",
  도덕: "bg-lime-50 text-lime-700 border-lime-200",
  창체: "bg-slate-50 text-slate-600 border-slate-200",
  자율: "bg-slate-50 text-slate-600 border-slate-200",
};

const DEFAULT_COLOR = "bg-slate-50 text-slate-700 border-slate-200";

function subjectColor(subject: string) {
  for (const key of Object.keys(SUBJECT_COLORS)) {
    if (subject.includes(key)) return SUBJECT_COLORS[key];
  }
  return DEFAULT_COLOR;
}

type Cell = string | null;
type Grid = Cell[][];

function toYYYYMMDD(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function getMonday(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function fetchTimetable(grade: number, cls: number): Promise<Grid> {
  const monday = getMonday(new Date());
  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return toYYYYMMDD(d);
  });

  const grid: Grid = Array.from({ length: 7 }, () => Array(5).fill(null));

  try {
    const from = dates[0];
    const to = dates[4];
    const url = `https://open.neis.go.kr/hub/hisTimetable?Type=json&ATPT_OFCDC_SC_CODE=${ATPT}&SD_SCHUL_CODE=${SCHUL}&AY=2026&SEM=1&TI_FROM_YMD=${from}&TI_TO_YMD=${to}&GRADE=${grade}&CLASS_NM=${cls}`;
    const res = await fetch(url);
    const data = await res.json();

    if (data.hisTimetable?.[1]) {
      for (const row of data.hisTimetable[1].row) {
        const dayIndex = dates.indexOf(row.ALL_TI_YMD);
        const periodIndex = parseInt(row.PERIO) - 1;
        if (dayIndex >= 0 && periodIndex >= 0 && periodIndex < 7) {
          grid[periodIndex][dayIndex] = row.ITRT_CNTNT;
        }
      }
    }
  } catch {
    // API 실패 시 빈 그리드 반환
  }

  return grid;
}

export default function TimetablePage() {
  const [grade, setGrade] = useState(1);
  const [cls, setCls] = useState(1);
  const [grid, setGrid] = useState<Grid>(Array.from({ length: 7 }, () => Array(5).fill(null)));
  const [hasData, setHasData] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== `${grade}-${cls}`;

  useEffect(() => {
    let active = true;
    fetchTimetable(grade, cls).then((g) => {
      if (active) {
        setGrid(g);
        setHasData(g.some((row) => row.some((cell) => cell !== null)));
        setLoadedKey(`${grade}-${cls}`);
      }
    });
    return () => {
      active = false;
    };
  }, [grade, cls]);

  const today = new Date().getDay();

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">시간표</h1>
        <p className="text-slate-500 text-sm mt-1">학년·반을 선택하면 이번 주 시간표를 불러옵니다.</p>
      </div>

      {/* 학년/반 선택 */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">학년</label>
            <div className="flex gap-2">
              {[1, 2, 3].map((g) => (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${
                    grade === g
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wide">반</label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
                <button
                  key={c}
                  onClick={() => setCls(c)}
                  className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${
                    cls === c
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="ml-auto">
            <span className="text-sm font-semibold text-slate-700 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
              {grade}학년 {cls}반
            </span>
          </div>
        </div>
      </div>

      {/* 시간표 테이블 */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {!hasData && (
              <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 text-amber-700 text-sm text-center">
                이번 주 시간표 데이터가 없습니다. 학기 초이거나 방학일 수 있습니다.
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="w-20 px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      교시
                    </th>
                    {DAYS.map((day, di) => (
                      <th
                        key={day}
                        className={`px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide ${
                          today === di + 1 ? "text-blue-700" : "text-slate-500"
                        }`}
                      >
                        <div className={today === di + 1 ? "text-blue-600 font-bold" : ""}>
                          {day}요일
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PERIODS.map((period, pi) => (
                    <tr key={period} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700 text-sm">{period}교시</span>
                          <span className="text-xs text-slate-400">{PERIOD_TIMES[pi]}</span>
                        </div>
                      </td>
                      {DAYS.map((_, di) => {
                        const subject = grid[pi][di];
                        return (
                          <td key={di} className={`px-3 py-3 text-center ${today === di + 1 ? "bg-blue-50/30" : ""}`}>
                            {subject ? (
                              <span
                                className={`inline-block px-2.5 py-1 rounded-lg border text-xs font-semibold ${subjectColor(subject)}`}
                              >
                                {subject}
                              </span>
                            ) : (
                              <span className="text-slate-300 text-xs">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <p className="text-xs text-slate-400 text-center">
        데이터 출처: 나이스 교육정보 개방 포털 (open.neis.go.kr)
      </p>
    </div>
  );
}
