# JarvisT 작업 지침

작업하기 전에 다음 문서를 읽고 따른다.

1. [공통 AI 프로젝트 가이드](../.claude/common/README.md)
2. [공통 작업 규칙](../.claude/common/work-rules.md)
3. [공통 문서·SSOT 관리 규칙](../.claude/common/document-governance.md)
4. [공통 디자인 원칙](../.claude/references/design-common.md)
5. [제품 요구사항](docs/prd.md)
6. [단어 뜻 작성 가이드](docs/term-definition-guide.md) — 단어 콘텐츠를 작성·수정할 때
7. [AI 직원 만들기 step 페이지 작성 가이드](docs/guide-writing-principles.md) — 홈 카드의 업무 가이드 step 페이지를 작성·수정할 때

**체크리스트 현황표 갱신:** [PRD·Usability 결과(현황)](docs/PRD-Usability-result-site.md)은 PRD·Usability 체크리스트 1~7장 전체의 현재 상태다. 사용자·기기뿐 아니라 선택·생성·수정·삭제 기능, 마우스·키보드·터치 동작, 빈 화면·비활성·로딩·확인창·오류 안내, 말투가 바뀌는 작업을 하면 같은 작업에서 해당 줄과 확인일을 고친다.

**화면 부품 값:** 버튼·입력·팝업 등 화면 부품을 만들거나 고치기 전에 [공통 Carbon 대조표](../.claude/references/carbon-checklist.md)와 [이 프로젝트 예외](docs/Carbon-checklist.md)를 읽고 그 값을 쓴다. 대조 검사는 push 직전에만 자동으로 돈다(수시로 돌리지 않는다).

계정 삭제 알림 작업은 `apps-script/account-deletion-notifier/README.md`를 추가로 읽는다. 초기 화면 설계 검토에는 `docs/mobile-screen-design.md`를 참고하되, 현재 기능·권한·배포 상태는 PRD, 실제 코드, `firestore.rules`, `package.json`을 기준으로 판단한다.

기존 사용자 변경을 보존한다. 실제 실행·테스트 명령은 `package.json`, 실제 권한은 `firestore.rules`, Firebase 배포 대상은 `firebase.json`을 기준으로 확인한다.
