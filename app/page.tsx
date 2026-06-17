import Link from "next/link";
import Clock from "./components/Clock";

const ATPT = "M10";
const SCHUL = "8000037";

function getTodayStr() {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Seoul",
  })
    .format(new Date())
    .replace(/\. /g, "")
    .replace(/\./g, "");
}

async function fetchTodayMeal(): Promise<string[]> {
  try {
    const res = await fetch(
      `https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=${ATPT}&SD_SCHUL_CODE=${SCHUL}&MLSV_YMD=${getTodayStr()}`,
      { next: { revalidate: 3600 } }
    );
    const data = await res.json();
    if (data.mealServiceDietInfo?.[1]) {
      return data.mealServiceDietInfo[1].row[0].DDISH_NM.split("<br/>")
        .map((s: string) => s.replace(/\([^)]*\)/g, "").trim())
        .filter(Boolean);
    }
    return ["오늘 급식 정보가 없습니다."];
  } catch {
    return ["급식 정보를 불러올 수 없습니다."];
  }
}

const MOCK_NOTICES = [
  { title: "2026학년도 1학기 지필평가 시간표 안내", date: "2026.06.05", category: "시험" },
  { title: "방과후학교 2학기 신청 안내", date: "2026.06.03", category: "방과후" },
  { title: "현장체험학습 신청서 제출 안내", date: "2026.05.30", category: "행사" },
  { title: "학교폭력 예방교육 실시 안내", date: "2026.05.28", category: "교육" },
];

const QUICK_LINKS = [
  { href: "/meal", label: "급식표", desc: "오늘·이번 주 식단", icon: "🍱", color: "bg-orange-50 border-orange-200 text-orange-700" },
  { href: "/timetable", label: "시간표", desc: "학년·반별 시간표", icon: "📋", color: "bg-blue-50 border-blue-200 text-blue-700" },
  { href: "/research", label: "논문 검색", desc: "학술 자료 탐색", icon: "📚", color: "bg-purple-50 border-purple-200 text-purple-700" },
];

export default async function Home() {
  const meals = await fetchTodayMeal();

  return (
    <div className="space-y-8">
      {/* 헤더 */}
      <section className="rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-blue-200 text-sm font-medium mb-1">충주고등학교</p>
            <h1 className="text-3xl font-bold tracking-tight">안녕하세요!</h1>
            <p className="text-blue-100 mt-2 text-sm">오늘도 충실한 하루 되세요.</p>
          </div>
          <Clock />
        </div>
      </section>

      {/* 바로가기 */}
      <section>
        <h2 className="text-lg font-semibold text-slate-800 mb-4">바로가기</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-4 p-5 rounded-xl border-2 transition-all hover:shadow-md hover:-translate-y-0.5 ${link.color}`}
            >
              <span className="text-3xl">{link.icon}</span>
              <div>
                <p className="font-semibold text-base">{link.label}</p>
                <p className="text-xs opacity-75 mt-0.5">{link.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 오늘의 급식 + 공지사항 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 오늘의 급식 */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <span>🍱</span> 오늘의 급식
            </h2>
            <Link href="/meal" className="text-xs text-blue-600 hover:underline font-medium">
              전체 보기 →
            </Link>
          </div>
          <div className="px-6 py-4">
            <ul className="space-y-2">
              {meals.slice(0, 8).map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-700">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 공지사항 */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <span>📢</span> 공지사항
            </h2>
            <span className="text-xs text-slate-400 font-medium">최근 공지</span>
          </div>
          <div className="divide-y divide-slate-100">
            {MOCK_NOTICES.map((notice, i) => (
              <div key={i} className="px-6 py-4 hover:bg-slate-50 cursor-pointer transition-colors">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <span className="inline-block text-xs font-medium px-2 py-0.5 rounded bg-blue-100 text-blue-700 mb-1.5">
                      {notice.category}
                    </span>
                    <p className="text-sm text-slate-800 font-medium leading-snug truncate">{notice.title}</p>
                  </div>
                  <span className="text-xs text-slate-400 shrink-0 mt-1">{notice.date}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 학교 링크 */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="font-semibold text-slate-800 mb-4">학교 관련 사이트</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "충주고 공식 홈페이지", href: "https://chungjuhs.cbe.kr" },
            { label: "나이스 학부모서비스", href: "https://www.neis.go.kr" },
            { label: "EBS", href: "https://www.ebs.co.kr" },
            { label: "수능특강", href: "https://www.ebsi.co.kr" },
          ].map((site) => (
            <a
              key={site.label}
              href={site.href}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-600 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50 transition-colors"
            >
              {site.label} ↗
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
