# 신로웰 자산운용

**Human Insight. Artificial Intelligence.**

신로웰 자산운용은 개인 투자 연구 프로젝트입니다. 등록 금융회사가 아니며 금융상품을 판매하지 않습니다.

이 비공개 저장소는 신로웰 홈페이지의 IT 작업을 위한 공간입니다. 실제 자산 규모, 수량, 매입 단가, 체결 상세, 개인 금융정보 및 인증 정보는 저장소에 넣지 않습니다. 화면 검토에는 가상 데이터를 사용합니다.

- [홈페이지 구축 P-SL-3](https://linear.app/dobinshin/project/홈페이지-구축-f91514dcd01f)
- [서비스 기획 및 경쟁 서비스 조사](https://app.notion.com/p/425007a4506e81e89a29f955099ff3f2)
- [홈 화면 디자인](https://www.figma.com/design/ng7kJblC3mcZx0hbfx46AC)

## IT 운영

Linear P-SL-3에서 업무를 관리하고 Codex에서 이슈 단위로 실행합니다. 작업자는 산출물과 자체 검증 결과를 이슈에 남깁니다.

## 예시 사이트 실행

저장소 루트에서 `python -m http.server 8080 --directory site`를 실행하고 브라우저에서 `http://localhost:8080`을 엽니다. 정적 공개 경로에는 예시 데이터만 포함됩니다.

## 보고서 데이터 연결

연결된 Supabase 프로젝트에 `supabase/migrations`의 SQL을 순서대로 적용합니다. `supabase/tests`는 격리된 검증 데이터베이스에서 실행합니다.

- Supabase Auth에서 관리자 계정을 초대하고 일반 회원가입을 비활성화합니다. 신뢰된 DB 세션에서 사용자 UUID를 `shin_lowell_private.administrators`에 등록합니다.
- `site/archive-config.js`에는 프로젝트 HTTPS URL과 **공개용 publishable key**만 설정합니다. 관리자 로그인 경로는 `/admin.html`입니다.
- 수집 측은 승인된 서버 연결에서 `ingest_shin_lowell_report`를 호출합니다. 보고서 ID와 개정 번호가 동일한 재전송은 내용이 같으면 성공으로 처리하고, 내용이 다르면 거부합니다.
- 공개 전 출처와 공개 문구를 확인한 뒤 권한 있는 DB 세션에서 `report_publications`에 승인 요약을 기록합니다. 공개 취소는 해당 행의 `withdrawn_at`을 설정합니다.
