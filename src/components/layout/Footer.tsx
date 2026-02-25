"use client";

import { Share2, Check } from "lucide-react";
import { useState } from "react";
import { formatUpdatedAt } from "@/lib/utils";

interface FooterProps {
  updatedAt?: string;
  cityName?: string;
  lat?: number;
  lon?: number;
}

export default function Footer({ updatedAt, cityName, lat, lon }: FooterProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    const shareUrl = lat && lon
      ? `${appUrl}/?lat=${lat}&lon=${lon}&city=${encodeURIComponent(cityName ?? "")}`
      : appUrl;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 API 미지원 시 폴백
      const input = document.createElement("input");
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <footer className="mt-8 pb-8">
      <div className="mx-auto max-w-2xl px-4">
        <div
          className="glass-card flex flex-col items-center gap-3 px-6 py-4 text-center sm:flex-row sm:justify-between sm:text-left"
        >
          <div>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              데이터 제공:{" "}
              <a
                href="https://openweathermap.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:opacity-80 transition-opacity"
                style={{ color: "var(--text-secondary)" }}
              >
                OpenWeatherMap
              </a>
            </p>
            {updatedAt && (
              <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
                {formatUpdatedAt(updatedAt)} 업데이트
              </p>
            )}
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 hover:bg-white/20 active:scale-95"
            style={{ color: "var(--text-primary)", border: "1px solid var(--glass-border)" }}
            aria-label="현재 날씨 페이지 URL 복사"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>복사됨!</span>
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                <span>공유하기</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
