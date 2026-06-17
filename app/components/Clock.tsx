"use client";

import { useSyncExternalStore } from "react";

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

function subscribe(callback: () => void) {
  const timer = setInterval(callback, 1000);
  return () => clearInterval(timer);
}

function getSnapshot() {
  return Date.now();
}

function getServerSnapshot(): number | null {
  return null;
}

export default function Clock() {
  const ms = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (ms === null) return null;

  const now = new Date(ms);

  const dateLabel = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 (${DAYS[now.getDay()]})`;
  const timeLabel = now.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className="text-right">
      <p className="text-blue-200 text-sm">{dateLabel}</p>
      <p className="text-2xl font-mono font-bold tabular-nums">{timeLabel}</p>
    </div>
  );
}
