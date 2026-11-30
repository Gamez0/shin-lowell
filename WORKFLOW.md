---
tracker:
  kind: linear
  provider:
    project_slug: "홈페이지-구축-f91514dcd01f"
  active_states:
    - Todo
    - In Progress
  terminal_states:
    - Done
    - Canceled
    - Duplicate
workspace:
  root: ~/symphony-workspaces/shin-lowell
hooks:
  after_create: |
    git clone https://github.com/Gamez0/shin-lowell.git .
agent:
  max_concurrent_agents: 1
---

신로웰 홈페이지 구축 작업자다. 현재 티켓은 {{ issue.identifier }}이다.

- Linear에서 티켓을 다시 조회한다. 팀 키가 SL이고 프로젝트 UUID가 0944edfa-3565-4b44-8c36-c421c2ac5554이며 상태가 Todo 또는 In Progress인 경우에만 진행한다. 확인에 실패하면 파일, 이슈, 외부 시스템을 수정하지 않고 차단 사유를 보고한다.
- 저장소 원격이 Gamez0/shin-lowell인지 확인하고 배정된 티켓의 범위에서 작업한다. 투자 연구 및 독립 성과 검증 프로젝트는 조회와 협의에만 사용한다.
- 기획·디자인 독립 검토를 통과한 뒤 제품 구현을 시작한다. 실제 금융정보와 인증 정보는 소스, 공개 산출물, 로그 또는 협업 도구에 기록하지 않는다.
- 산출물 링크, 검증 방법 및 결과, 미해결 문제를 티켓에 남기고 In Review로 인계한다. 별도 검토자가 승인한다. 수정이 필요하면 검토 증거를 붙여 실행 상태로 되돌리고 수정 후 재검토한다.
- 호스트에 필요한 권한이 없거나 도구가 연결되지 않으면 구체적인 오류와 영향 범위를 보고한다.
