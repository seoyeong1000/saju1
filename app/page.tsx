/**
 * 메인 페이지
 * 비개발자 초보자용: 이 파일은 app/page.tsx에 저장하고,
 * 웹사이트의 첫 화면을 구성합니다
 */

import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
      <div className="max-w-4xl mx-auto text-center">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            🏮 사주(사주/팔자) 계산기
          </h1>
          <p className="text-xl text-gray-600 mb-6">
            한국 전통 사주와 중국 사주(팔자)를 과학적으로 계산합니다
          </p>
          <p className="text-lg text-gray-500">
            생년월일시만 입력하면 연/월/일/시 기둥을 자동으로 계산해 드립니다
          </p>
        </div>

        {/* 주요 특징 */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold mb-6">✨ 주요 특징</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            <div className="text-center">
              <div className="text-3xl mb-2">📅</div>
              <h3 className="font-semibold mb-2">정확한 달력 데이터</h3>
              <p className="text-sm text-gray-600">
                1900-2100년 만세력 데이터를 기반으로 한 정확한 간지 계산
              </p>
            </div>

            <div className="text-center">
              <div className="text-3xl mb-2">🌅</div>
              <h3 className="font-semibold mb-2">절기 기반 월주</h3>
              <p className="text-sm text-gray-600">
                24절기(입춘, 우수 등)를 고려한 정확한 월주 결정
              </p>
            </div>

            <div className="text-center">
              <div className="text-3xl mb-2">⏰</div>
              <h3 className="font-semibold mb-2">유연한 시간 계산</h3>
              <p className="text-sm text-gray-600">
                자시 분할 방식 선택과 진정한 태양시 보정 지원
              </p>
            </div>

            <div className="text-center">
              <div className="text-3xl mb-2">🔬</div>
              <h3 className="font-semibold mb-2">과학적 알고리즘</h3>
              <p className="text-sm text-gray-600">
                천문학적 데이터를 기반으로 한 결정론적 계산
              </p>
            </div>

            <div className="text-center">
              <div className="text-3xl mb-2">💾</div>
              <h3 className="font-semibold mb-2">데이터베이스 기반</h3>
              <p className="text-sm text-gray-600">
                Supabase에 저장된 신뢰할 수 있는 데이터 사용
              </p>
            </div>

            <div className="text-center">
              <div className="text-3xl mb-2">🌐</div>
              <h3 className="font-semibold mb-2">웹 API</h3>
              <p className="text-sm text-gray-600">
                REST API로 다른 시스템과 쉽게 연동 가능
              </p>
            </div>
          </div>
        </div>

        {/* 시작하기 버튼 */}
        <div className="mb-8">
          <Link
            href="/saju"
            className="inline-block bg-blue-600 text-white text-xl font-semibold py-4 px-8 rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
          >
            🎯 지금 바로 사주 계산하기
          </Link>
        </div>

        {/* 사용 방법 */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-semibold mb-6">📖 사용 방법</h2>

          <div className="text-left max-w-2xl mx-auto">
            <ol className="list-decimal list-inside space-y-3 text-gray-700">
              <li>
                <strong>생년월일 입력:</strong> 태어난 날짜를 선택하세요
              </li>
              <li>
                <strong>태어난 시간 입력:</strong> 정확한 시간을 입력하세요
              </li>
              <li>
                <strong>시간대 선택:</strong> 태어난 지역의 시간대를 선택하세요
              </li>
              <li>
                <strong>위치 정보 입력:</strong> 진정한 태양시를 사용하려면
                위도/경도를 입력하세요 (선택사항)
              </li>
              <li>
                <strong>옵션 설정:</strong> 필요에 따라 자시 분할 방식과 태양시
                보정을 선택하세요
              </li>
              <li>
                <strong>계산 실행:</strong> '사주 계산하기' 버튼을 클릭하세요
              </li>
              <li>
                <strong>결과 확인:</strong> 연/월/일/시 기둥 결과를 확인하세요
              </li>
            </ol>
          </div>
        </div>

        {/* 푸터 */}
        <div className="mt-12 text-gray-500 text-sm">
          <p>
            ⚠️ 이 서비스는 참고용으로만 사용하세요. 전문적인 사주 풀이는
            전문가에게 문의하세요.
          </p>
        </div>
      </div>
    </div>
  );
}
