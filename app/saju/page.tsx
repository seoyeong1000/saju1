/**
 * 사주 분석 웹 페이지
 * 비개발자 초보자용: 이 파일은 app/saju/page.tsx에 저장하고,
 * 웹 브라우저에서 http://localhost:3000/saju로 접속해서 사용하세요
 */

"use client";

import { useState } from "react";
import { SajuOutput, SajuInput } from "@/lib/saju/types";

// =====================================================
// 컴포넌트들
// =====================================================

/**
 * 메인 사주 페이지 컴포넌트
 */
export default function SajuPage() {
  const [result, setResult] = useState<SajuOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 폼 데이터 상태
  const [formData, setFormData] = useState({
    date: "1974-06-18",
    time: "01:40",
    timezone: "Asia/Seoul",
    latitude: "37.5665",
    longitude: "126.9780",
    useTrueSolarTime: false,
    zishiSplit: "midnight" as "midnight" | "2300",
  });

  /**
   * 폼 제출 핸들러
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 입력 데이터 구성
      const birthDateTime = `${formData.date}T${formData.time}:00`;
      const input: SajuInput = {
        birthDateTime,
        timezone: formData.timezone,
        location: {
          lat: parseFloat(formData.latitude),
          lon: parseFloat(formData.longitude),
        },
        options: {
          useTrueSolarTime: formData.useTrueSolarTime,
          zishiSplit: formData.zishiSplit,
          tradition: "kr_saju",
        },
      };

      console.log("📤 API 요청 전송:", input);

      // API 호출
      const response = await fetch("/api/saju/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const sajuResult: SajuOutput = await response.json();
      console.log("📥 API 응답 받음:", sajuResult);

      setResult(sajuResult);
    } catch (err) {
      console.error("❌ 에러 발생:", err);
      setError(
        err instanceof Error ? err.message : "알 수 없는 에러가 발생했습니다"
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * 결과 복사 핸들러
   */
  const handleCopyResult = async () => {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      alert("결과가 클립보드에 복사되었습니다!");
    } catch (err) {
      console.error("복사 실패:", err);
      alert("복사에 실패했습니다.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🏮 사주(사주/팔자) 계산기
          </h1>
          <p className="text-gray-600">
            생년월일시를 입력하면 연/월/일/시 기둥을 계산해 드립니다
          </p>
        </div>

        {/* 입력 폼 */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">📝 정보 입력</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 날짜와 시간 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  생년월일
                </label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  태어난 시간
                </label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) =>
                    setFormData({ ...formData, time: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            {/* 시간대 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                시간대
              </label>
              <select
                value={formData.timezone}
                onChange={(e) =>
                  setFormData({ ...formData, timezone: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Asia/Seoul">대한민국 (Asia/Seoul)</option>
                <option value="Asia/Shanghai">중국 (Asia/Shanghai)</option>
                <option value="America/New_York">
                  미국 동부 (America/New_York)
                </option>
                <option value="Europe/London">영국 (Europe/London)</option>
                <option value="Asia/Tokyo">일본 (Asia/Tokyo)</option>
              </select>
            </div>

            {/* 위치 정보 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  위도 (Latitude)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.latitude}
                  onChange={(e) =>
                    setFormData({ ...formData, latitude: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="예: 37.5665"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  경도 (Longitude)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.longitude}
                  onChange={(e) =>
                    setFormData({ ...formData, longitude: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="예: 126.9780"
                />
              </div>
            </div>

            {/* 옵션들 */}
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="useTrueSolarTime"
                  checked={formData.useTrueSolarTime}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      useTrueSolarTime: e.target.checked,
                    })
                  }
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label
                  htmlFor="useTrueSolarTime"
                  className="ml-2 text-sm text-gray-700"
                >
                  진정한 태양시 사용 (위치 정보가 정확해야 함)
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  자시 분할 방식
                </label>
                <select
                  value={formData.zishiSplit}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      zishiSplit: e.target.value as "midnight" | "2300",
                    })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="midnight">
                    자정 분할 (23:00-00:59 = 子時)
                  </option>
                  <option value="2300">
                    23시 분할 (23:00-23:59 = 亥時, 00:00-00:59 = 子時)
                  </option>
                </select>
              </div>
            </div>

            {/* 제출 버튼 */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "🔄 계산 중..." : "🎯 사주 계산하기"}
            </button>
          </form>
        </div>

        {/* 에러 메시지 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-8">
            <h3 className="text-red-800 font-semibold">❌ 에러 발생</h3>
            <p className="text-red-700 mt-1">{error}</p>
          </div>
        )}

        {/* 결과 표시 */}
        {result && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">🎊 계산 결과</h2>
              <button
                onClick={handleCopyResult}
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                📋 결과 복사
              </button>
            </div>

            {/* 사주 기둥들 */}
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-3">🏛️ 사주 기둥</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <PillarCard label="연주 (年)" pillar={result.pillars.year} />
                <PillarCard label="월주 (月)" pillar={result.pillars.month} />
                <PillarCard label="일주 (日)" pillar={result.pillars.day} />
                <PillarCard label="시주 (時)" pillar={result.pillars.hour} />
              </div>
            </div>

            {/* 메타 정보 */}
            <div className="mb-6">
              <h3 className="text-lg font-medium mb-3">📊 계산 정보</h3>
              <div className="bg-gray-50 rounded-lg p-4 text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="font-medium">엔진 버전:</span>{" "}
                    {result.meta.engineVersion}
                  </div>
                  <div>
                    <span className="font-medium">규칙 버전:</span>{" "}
                    {result.meta.ruleVersion}
                  </div>
                  <div>
                    <span className="font-medium">자시 분할:</span>{" "}
                    {result.meta.zishiSplit === "midnight"
                      ? "자정 분할"
                      : "23시 분할"}
                  </div>
                  <div>
                    <span className="font-medium">태양시 보정:</span>{" "}
                    {result.meta.usedTrueSolarOffsetMinutes}분
                  </div>
                </div>
              </div>
            </div>

            {/* JSON 결과 */}
            <div>
              <h3 className="text-lg font-medium mb-3">🔧 상세 결과 (JSON)</h3>
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs overflow-x-auto">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * 사주 기둥 카드 컴포넌트
 */
function PillarCard({
  label,
  pillar,
}: {
  label: string;
  pillar: { gz: string; stem: string; branch: string };
}) {
  return (
    <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4 text-center">
      <h4 className="font-medium text-gray-700 mb-2">{label}</h4>
      <div className="text-2xl font-bold text-yellow-800 mb-1">{pillar.gz}</div>
      <div className="text-sm text-gray-600">
        <span className="bg-red-100 px-2 py-1 rounded mr-1">{pillar.stem}</span>
        <span className="bg-blue-100 px-2 py-1 rounded">{pillar.branch}</span>
      </div>
    </div>
  );
}
