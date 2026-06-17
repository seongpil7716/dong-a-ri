"use client";

import { useEffect, useState } from "react";

const ATPT = "M10";
const SCHUL = "8000037";

const DAYS_KO = ["월", "화", "수", "목", "금"];

interface DayMeal {
  date: string;
  dateLabel: string;
  dayKo: string;
  items: string[];
  calInfo?: string;
  isToday: boolean;
}

function getMonday(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function toYYYYMMDD(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

function formatDateLabel(date: Date) {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

async function fetchWeekMeals(monday: Date): Promise<DayMeal[]> {
  const today = toYYYYMMDD(new Date());
  const results: DayMeal[] = [];

  const dates = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });

  const from = toYYYYMMDD(dates[0]);
  const to = toYYYYMMDD(dates[4]);

  try {
    const res = await fetch(
      `https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${ATPT}&SD_SCHUL_CODE=${SCHUL}&MLSV_FROM_YMD=${from}&MLSV_TO_YMD=${to}&MMEAL_SC_CODE=2`
    );
    const data = await res.json();

    const rows: Record<string, { items: string[]; calInfo: string }> = {};
    if (data.mealServiceDietInfo?.[1]) {
      for (const row of data.mealServiceDietInfo[1].row) {
        const ymd = row.MLSV_YMD;
        rows[ymd] = {
          items: row.DDISH_NM.split("<br/>")
            .map((s: string) => s.replace(/\([^)]*\)/g, "").trim())
            .filter(Boolean),
          calInfo: row.CAL_INFO ?? "",
        };
      }
    }

    for (let i = 0; i < 5; i++) {
      const d = dates[i];
      const ymd = toYYYYMMDD(d);
      results.push({
        date: ymd,
        dateLabel: formatDateLabel(d),
        dayKo: DAYS_KO[i],
        items: rows[ymd]?.items ?? ["급식 없음"],
        calInfo: rows[ymd]?.calInfo,
        isToday: ymd === today,
      });
    }
  } catch {
    for (let i = 0; i < 5; i++) {
      const d = dates[i];
      results.push({
        date: toYYYYMMDD(d),
        dateLabel: formatDateLabel(d),
        dayKo: DAYS_KO[i],
        items: ["데이터 로드 실패"],
        isToday: toYYYYMMDD(d) === today,
      });
    }
  }

  return results;
}

export default function MealPage() {
  const [monday, setMonday] = useState(() => getMonday(new Date()));
  const [meals, setMeals] = useState<DayMeal[]>([]);
  const [loadedWeek, setLoadedWeek] = useState<string | null>(null);
  const loading = loadedWeek !== toYYYYMMDD(monday);

  useEffect(() => {
    let active = true;
    fetchWeekMeals(monday).then((data) => {
      if (active) {
        setMeals(data);
        setLoadedWeek(toYYYYMMDD(monday));
      }
    });
    return () => {
      active = false;
    };
  }, [monday]);

  function prevWeek() {
    setMonday((m) => {
      const d = new Date(m);
      d.setDate(d.getDate() - 7);
      return d;
    });
  }

  function nextWeek() {
    setMonday((m) => {
      const d = new Date(m);
      d.setDate(d.getDate() + 7);
      return d;
    });
  }

  function thisWeek() {
    setMonday(getMonday(new Date()));
  }

  const weekLabel = `${monday.getFullYear()}년 ${monday.getMonth() + 1}월 ${monday.getDate()}일 주`;

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">급식표</h1>
        <p className="text-slate-500 text-sm mt-1">충주고등학교 · 중식 기준</p>
      </div>

      {/* 주간 네비게이션 */}
      <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3">
        <button
          onClick={prevWeek}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-800 text-sm">{weekLabel}</span>
          <button
            onClick={thisWeek}
            className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-medium hover:bg-blue-200 transition-colors"
          >
            이번 주
          </button>
        </div>
        <button
          onClick={nextWeek}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* 급식 그리드 */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
              <div className="h-6 bg-slate-100 rounded animate-pulse" />
              {[...Array(6)].map((_, j) => (
                <div key={j} className="h-5 bg-slate-50 rounded animate-pulse" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {meals.map((day) => (
            <div
              key={day.date}
              className={`bg-white rounded-xl border shadow-sm overflow-hidden flex flex-col ${
                day.isToday ? "border-blue-400 ring-2 ring-blue-100" : "border-slate-200"
              }`}
            >
              <div
                className={`px-4 py-3 flex items-center justify-between ${
                  day.isToday ? "bg-blue-600" : "bg-slate-50 border-b border-slate-100"
                }`}
              >
                <span className={`font-bold text-sm ${day.isToday ? "text-white" : "text-slate-700"}`}>
                  {day.dayKo}요일
                </span>
                <span className={`text-xs font-medium ${day.isToday ? "text-blue-200" : "text-slate-400"}`}>
                  {day.dateLabel}
                  {day.isToday && <span className="ml-1 bg-white text-blue-700 px-1.5 py-0.5 rounded text-xs font-bold">오늘</span>}
                </span>
              </div>

              <div className="p-4 flex-1">
                {day.items[0] === "급식 없음" || day.items[0] === "데이터 로드 실패" ? (
                  <p className="text-slate-400 text-sm text-center py-4">{day.items[0]}</p>
                ) : (
                  <ul className="space-y-1.5">
                    {day.items.map((item, i) => (
                      <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-orange-400 mt-2 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {day.calInfo && (
                <div className="px-4 pb-3">
                  <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded">
                    {day.calInfo}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-slate-400 text-center">
        데이터 출처: 나이스 교육정보 개방 포털 (open.neis.go.kr)
      </p>
    </div>
  );
}
