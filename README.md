# 에즈인의 보험사전 — GitHub Pages 고객 테스트용 v9

기준: 2026-12-22, 기존 Sites 저장 버전 9의 소스.
기존 디자인과 특약 데이터(태아·어린이 50개, 태아·출생 분류 20개 포함; 성인 31개),
실손 1~5세대 비교, 저축편 탭(원본대로 콘텐츠 미등록), 검색, 검토 목록, 카카오톡 상담 QR을 유지했습니다.
사이트 전용 로그인/Worker 없이 정적 파일로 작동하며, 내부 설계 의견 편집·초안 저장 기능만 제거했습니다.
검토 목록은 고객의 브라우저 로컬 저장소에 저장되고, 카카오톡 전달은 고객이 직접 메시지를 복사해 붙여넣는 방식입니다.

## 배포 방법
1. https://github.com/new 에서 공개(Public) 저장소를 생성합니다. 예: bohum-dictionary.
2. 압축을 풀고 **압축 안에 있는 파일과 assets 폴더를 저장소 최상위**에 모두 업로드합니다. ZIP 자체 또는 바깥 폴더를 올리지 마세요. 숨김 파일 .nojekyll도 함께 올리는 것을 권장합니다.
3. Commit changes를 눌러 main 브랜치에 저장합니다.
4. 저장소 Settings → Pages → Build and deployment → Source: Deploy from a branch → main → /(root) → Save.
5. Pages 화면에 표시되는 실제 주소로 접속합니다. 예시: https://YOUR-ID.github.io/bohum-dictionary/
6. 모바일 브라우저에서 검색, 검토 목록 담기·삭제·복사, 카카오톡 링크 및 QR을 테스트합니다. 외부 카카오톡 서비스에 직접 전송되는 것은 아니며 메시지를 붙여넣고 사용자가 보내야 합니다.

## 공개 전 확인
- 고객용 테스트 자료이며 실제 공개/상담 활용 전 보험사 약관과 안내의 정확성, 광고 심의 및 회사의 공개 정책을 확인하세요.
- GitHub Pages는 상업적 거래를 주목적으로 하는 사이트를 허용하지 않습니다. 정보 안내/기능 테스트와 실제 온라인 영업 운영은 구분하세요.
- 공개 저장소의 모든 파일은 누구나 볼 수 있습니다. 고객 개인정보, 건강정보, 보험 가입설계서, 비밀키 또는 내부 원고를 추가하지 마세요.
- 카카오톡 상담 ID 및 QR, 회사 로고는 요청에 따라 포함했습니다.
- 보험정보·외부 출처의 최신성이나 외부 카카오톡 실제 앱 실행은 재검증하지 않았습니다.
- 소스와 로컬 자산의 상대 경로, JS 기능의 모의 환경 테스트 및 모바일 반응형 CSS 확인을 완료했습니다. 실제 모바일 기기/브라우저 화면 검증과 GitHub 실배포는 하지 않았습니다.

공식 도움말:
https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits


## 공통 콘텐츠 플랫폼 (V16)
모든 특약(태아·어린이, 성인 및 이후 신규 분류)에서 하단 콘텐츠 미리보기와 관리자 편집기를 동일하게 사용합니다. 실손보험·저축편 탭에서도 페이지 전체 콘텐츠를 등록하거나 새 특약을 추가할 수 있습니다.
- 관리자: 분류 탭 선택 → 특약 선택(또는 **페이지 전체 콘텐츠 편집**) → 콘텐츠 추가 → 하단 미리보기 → 임시 반영 → 저장 및 홈페이지 반영.
- 새 페이지: `catalog-data.js`에 분류 배열 추가, `site-config.js`의 enabledCatalogs와 catalogLabels 설정. 새 분류가 관리자에 자동 표시됩니다.
- 구현 및 유지보수 기준: [AGENTS.md](AGENTS.md).
- 회귀 테스트: 저장소 루트에서 `node tests/media.cjs`, `node tests/platform.cjs`를 실행합니다(실제 공개 데이터 변경 없음).
