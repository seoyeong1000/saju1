/**
 * Next.js 앱 레이아웃
 * 비개발자 초보자용: 이 파일은 app/layout.tsx에 저장하고,
 * 모든 페이지의 기본 레이아웃을 정의합니다
 */

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "사주 계산기 - 한국/중국 사주(팔자) 분석",
  description:
    "생년월일시를 입력하면 사주(사주/팔자)를 계산해 드리는 웹 서비스입니다.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
