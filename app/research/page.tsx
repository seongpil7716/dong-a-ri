"use client";

import { useState, useMemo } from "react";

interface Paper {
  id: number;
  title: string;
  authors: string;
  journal: string;
  year: number;
  category: string;
  abstract: string;
  dbpiaId: string;
  citations: number;
}

const MOCK_PAPERS: Paper[] = [
  {
    id: 1,
    title: "딥러닝 기반 자연어 처리 모델의 교육적 활용 방안 연구",
    authors: "김민준, 이서연, 박지우",
    journal: "교육공학연구",
    year: 2025,
    category: "교육",
    abstract: "본 연구는 GPT 계열 대형 언어 모델을 고등학교 작문 교육에 적용하는 가능성을 탐색하였다. 실험 집단과 통제 집단의 비교 분석을 통해 AI 보조 작문 학습이 학생들의 쓰기 능력 향상에 유의미한 영향을 미침을 확인하였다.",
    dbpiaId: "3025001",
    citations: 42,
  },
  {
    id: 2,
    title: "청소년의 수면 패턴이 학업 성취도에 미치는 영향",
    authors: "이지현, 최동훈",
    journal: "청소년학연구",
    year: 2025,
    category: "심리",
    abstract: "고등학생 527명을 대상으로 수면 시간, 수면의 질, 학업 스트레스 지표를 수집하여 학업 성취도와의 상관관계를 분석하였다. 하루 7시간 이상 수면 그룹이 그렇지 않은 그룹에 비해 평균 성적이 유의미하게 높았다.",
    dbpiaId: "3025002",
    citations: 28,
  },
  {
    id: 3,
    title: "기후변화에 따른 한반도 식물계절 변화 분석",
    authors: "박수민, 정하늘, 김태양",
    journal: "한국생태학회지",
    year: 2024,
    category: "과학",
    abstract: "1990년부터 2024년까지의 위성 영상 데이터를 활용하여 한반도 주요 식물의 개화 및 낙엽 시기 변화를 분석하였다. 평균 기온 1℃ 상승당 봄꽃 개화 시기가 약 4.2일 앞당겨지는 패턴을 확인하였다.",
    dbpiaId: "3024003",
    citations: 67,
  },
  {
    id: 4,
    title: "수학 학습에서의 메타인지 전략 훈련 효과",
    authors: "강유진, 오세은",
    journal: "수학교육학연구",
    year: 2025,
    category: "교육",
    abstract: "중등 수학 교육에서 메타인지 전략—자기 모니터링, 자기 평가, 목표 설정—을 체계적으로 훈련했을 때의 학습 효과를 검증하였다. 6주간의 훈련 후 문제 해결 능력과 수학적 태도가 유의미하게 향상됐다.",
    dbpiaId: "3025004",
    citations: 19,
  },
  {
    id: 5,
    title: "청소년 소셜미디어 사용과 자아존중감의 관계",
    authors: "신예린, 황준서, 임나연",
    journal: "한국심리학회지",
    year: 2024,
    category: "심리",
    abstract: "SNS 일일 사용 시간과 청소년 자아존중감, 우울 감수성 간의 관계를 구조방정식 모형으로 분석하였다. 수동적 SNS 사용(스크롤링)은 자아존중감에 부적 영향을, 능동적 사용(창작·소통)은 정적 영향을 미쳤다.",
    dbpiaId: "3024005",
    citations: 84,
  },
  {
    id: 6,
    title: "고등학교 화학 실험에서 AR 기술 활용 효과",
    authors: "류지호, 백서아",
    journal: "화학교육연구",
    year: 2025,
    category: "과학",
    abstract: "증강현실(AR) 기반 화학 실험 시뮬레이션을 활용한 수업과 전통적 실험 수업의 학습 성과를 비교하였다. AR 그룹은 개념 이해도와 실험 안전 의식에서 유의미하게 높은 점수를 나타냈다.",
    dbpiaId: "3025006",
    citations: 33,
  },
  {
    id: 7,
    title: "2015 개정 교육과정 사회 교과서의 다문화 내용 분석",
    authors: "문지수",
    journal: "사회과교육",
    year: 2024,
    category: "사회",
    abstract: "고등학교 사회 교과서 7종을 대상으로 다문화 관련 단원 비중, 시각자료 구성, 관점의 다양성을 분석하였다. 대부분의 교과서가 다문화를 주변적 이슈로 다루고 있어 개선이 필요함을 지적하였다.",
    dbpiaId: "3024007",
    citations: 15,
  },
  {
    id: 8,
    title: "운동 기반 중재가 고등학생 인지 기능에 미치는 효과",
    authors: "한소현, 조민찬",
    journal: "체육과학연구",
    year: 2025,
    category: "체육",
    abstract: "유산소 운동 프로그램 12주 적용 후 고등학생의 작업기억, 억제 기능, 인지적 유연성 변화를 측정하였다. 실험군에서 전두엽 기반 인지 기능 지표가 통계적으로 유의하게 향상되었다.",
    dbpiaId: "3025008",
    citations: 24,
  },
  {
    id: 9,
    title: "블록체인 기술의 교육 행정 적용 가능성 탐색",
    authors: "권도현, 이아린, 송지훈",
    journal: "교육행정학연구",
    year: 2024,
    category: "교육",
    abstract: "블록체인을 활용한 학습 이력 관리, 졸업장 검증, 학점 인정 시스템의 적용 사례를 분석하고, 국내 교육 행정 맥락에서의 도입 시 고려 사항을 정리하였다.",
    dbpiaId: "3024009",
    citations: 51,
  },
  {
    id: 10,
    title: "한국 고등학생의 진로 결정 자기효능감 척도 개발",
    authors: "서민지, 차준영",
    journal: "진로교육연구",
    year: 2025,
    category: "심리",
    abstract: "고등학생 대상의 한국형 진로 결정 자기효능감 척도를 개발하고 타당화하였다. 탐색적·확인적 요인분석을 통해 5요인 구조를 확인하고 수렴 및 판별 타당도를 검증하였다.",
    dbpiaId: "3025010",
    citations: 37,
  },
];

const CATEGORIES = ["전체", "교육", "과학", "심리", "사회", "체육"];

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("전체");
  const [sortBy, setSortBy] = useState<"year" | "citations">("year");

  const filtered = useMemo(() => {
    return MOCK_PAPERS.filter((p) => {
      const matchQuery =
        !query ||
        p.title.includes(query) ||
        p.authors.includes(query) ||
        p.journal.includes(query) ||
        p.abstract.includes(query);
      const matchCategory = selectedCategory === "전체" || p.category === selectedCategory;
      return matchQuery && matchCategory;
    }).sort((a, b) => (sortBy === "year" ? b.year - a.year : b.citations - a.citations));
  }, [query, selectedCategory, sortBy]);

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">논문 검색</h1>
        <p className="text-slate-500 text-sm mt-1">DBpia 기반 학술 자료 탐색 — 백엔드 연동 전 샘플 데이터</p>
      </div>

      {/* 검색 바 */}
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="논문 제목, 저자, 저널명으로 검색..."
          className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        )}
      </div>

      {/* 필터 & 정렬 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span className="text-slate-400">정렬:</span>
          <button
            onClick={() => setSortBy("year")}
            className={`px-3 py-1 rounded-lg font-medium ${sortBy === "year" ? "bg-slate-200 text-slate-800" : "text-slate-500 hover:bg-slate-100"}`}
          >
            최신순
          </button>
          <button
            onClick={() => setSortBy("citations")}
            className={`px-3 py-1 rounded-lg font-medium ${sortBy === "citations" ? "bg-slate-200 text-slate-800" : "text-slate-500 hover:bg-slate-100"}`}
          >
            인용순
          </button>
        </div>
      </div>

      {/* 결과 수 */}
      <p className="text-sm text-slate-500">
        <span className="font-semibold text-slate-800">{filtered.length}</span>건의 논문
      </p>

      {/* 논문 목록 */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-medium">검색 결과가 없습니다.</p>
          <p className="text-sm mt-1">다른 키워드로 검색해 보세요.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((paper) => (
            <article
              key={paper.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      {paper.category}
                    </span>
                    <span className="text-xs text-slate-400">{paper.journal}</span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-400">{paper.year}</span>
                  </div>

                  <h2 className="font-semibold text-slate-900 text-base leading-snug mb-1.5">
                    {paper.title}
                  </h2>

                  <p className="text-xs text-slate-500 mb-3">{paper.authors}</p>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {paper.abstract}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-xs text-slate-400 mb-1">인용</div>
                  <div className="text-lg font-bold text-slate-700">{paper.citations}</div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">DBpia ID: {paper.dbpiaId}</span>
                <a
                  href={`https://www.dbpia.co.kr/journal/articleDetail?nodeId=NODE${paper.dbpiaId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                >
                  DBpia에서 보기
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-sm text-blue-700">
        <p className="font-semibold mb-1">백엔드 연동 안내</p>
        <p className="text-blue-600 leading-relaxed">
          현재 샘플 데이터로 동작 중입니다. 백엔드 팀과 DBpia API가 연결되면 실제 논문 검색 결과를 불러올 수 있습니다.
          API 엔드포인트는 <code className="bg-blue-100 px-1.5 py-0.5 rounded font-mono text-xs">/api/research?q=검색어</code> 형태로 연결 예정입니다.
        </p>
      </div>
    </div>
  );
}
