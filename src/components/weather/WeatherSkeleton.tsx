export default function WeatherSkeleton() {
  return (
    <div className="animate-pulse px-4" aria-label="날씨 정보 로딩 중" aria-busy="true">
      {/* 도시명 스켈레톤 */}
      <div className="flex justify-center pt-10 pb-6">
        <div className="skeleton-shimmer h-5 w-28 rounded-full" />
      </div>

      {/* 아이콘 스켈레톤 */}
      <div className="flex justify-center mb-4">
        <div className="skeleton-shimmer h-20 w-20 rounded-full" />
      </div>

      {/* 기온 스켈레톤 */}
      <div className="flex justify-center mb-4">
        <div className="skeleton-shimmer h-24 w-44 rounded-2xl" />
      </div>

      {/* 상태 텍스트 스켈레톤 */}
      <div className="flex justify-center mb-4">
        <div className="skeleton-shimmer h-6 w-20 rounded-full" />
      </div>

      {/* 체감/최고최저 스켈레톤 */}
      <div className="flex justify-center gap-4 mb-10">
        <div className="skeleton-shimmer h-4 w-24 rounded-full" />
        <div className="skeleton-shimmer h-4 w-32 rounded-full" />
      </div>

      {/* 시간별 예보 스켈레톤 */}
      <div className="mb-4">
        <div className="skeleton-shimmer mb-3 h-3 w-20 rounded-full" />
        <div className="glass-card p-4">
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex shrink-0 flex-col items-center gap-2" style={{ width: "80px" }}>
                <div className="skeleton-shimmer h-3 w-10 rounded-full" />
                <div className="skeleton-shimmer h-6 w-6 rounded-full" />
                <div className="skeleton-shimmer h-4 w-8 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 주간 예보 스켈레톤 */}
      <div className="mb-4">
        <div className="skeleton-shimmer mb-3 h-3 w-16 rounded-full" />
        <div className="glass-card divide-y" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3.5">
              <div className="skeleton-shimmer h-4 w-12 rounded-full" />
              <div className="skeleton-shimmer h-5 w-5 rounded-full" />
              <div className="skeleton-shimmer h-1.5 flex-1 rounded-full" />
              <div className="skeleton-shimmer h-4 w-10 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
