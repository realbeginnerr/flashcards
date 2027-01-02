# Carbon 대조표: flashcards 예외와 자동 검사

부품 값은 [공통 Carbon 대조표](../../.claude/references/carbon-checklist.md)를 쓴다. 이 문서에는 이 프로젝트에만 해당하는 것을 적는다. 검토 결과는 `Carbon-result-*.md`에 따로 적는다.

## 우리 예외 (대표님 지시, Carbon보다 먼저)

| 항목 | 우리 값 | Carbon |
| --- | --- | --- |
| 글꼴 | Pretendard (IBM 글꼴 쓰지 않음) | IBM Plex |
| 글자 크기 | 16px 이상. **태그(뱃지)는 예외 없이 Carbon 12px** | 12·14px 토큰이 있음 |
| 색 | 포도 보라 (`src/tokens.css`) | Carbon 테마 |

## 팝업은 Ant Design 기준 (공통 대조표의 팝업 규칙 대신)

대표님 결정: 팝업·select·dropdown은 Carbon 대신 Ant Design 모양과 동작을 따라 직접 만든다(Ant Design 패키지는 설치하지 않는다). 지금은 팝업까지 적용했고, select·dropdown은 아직 Carbon이다. 색과 글꼴·글자 크기(16px 이상)는 이 프로젝트 것을 쓴다.

| 항목 | 값 ([Modal 문서](https://ant.design/components/modal), [스타일 코드](https://github.com/ant-design/ant-design/blob/master/components/modal/style/index.ts)) |
| --- | --- |
| 크기·위치 | 너비 520px, 화면 위에서 100px. 767px 이하는 좌우 8px |
| 상자 | 모서리 8px, 테두리 없음, 3겹 그림자, 바탕 가림 검정 45% |
| 여백 | 상하 20px·좌우 24px(코드에서 확정하지 못해 문서 값을 따름) |
| 제목 | 16px, 600 |
| 닫기 | 오른쪽 위 12px 자리에 32×32, 모서리 4px, 올리면 검정 6% |
| 아래 버튼 | 오른쪽 정렬, 간격 8px, 높이 32px, ‘취소’가 왼쪽·주 버튼이 오른쪽 |
| 움직임 | 열 때 0.2배에서 0.3초, 닫을 때 0.2초. 움직임 줄이기를 켜면 없음 |
| 조작 | X·Esc·바깥 누름으로 닫고, 열려 있는 동안 뒤 화면은 스크롤하지 않음 |

단어 지도의 전체 화면 창은 팝업이 아니라 화면이라 그대로 둔다.

## 자동 검사

`node scripts/check-carbon.mjs`는 GitHub에 올리기(push) 직전에만 `.githooks/pre-push`가 실행한다(2026-12-14(월) 대표님 지시: 자주 돌리지 않는다).

- 잡는 것: Carbon에 없는 높이·굵기·간격·움직임 값, 토큰을 안 쓴 글자 크기·굵기, 목록에 없는 새 부품.
- 못 잡는 것: 부품을 상황에 맞게 골랐는지, 화면 배치, 제목 줄바꿈. 사용성 검토 때 화면으로 본다.
- 지금 어긋나 있는 것은 `scripts/carbon-baseline.json`에 적어 두고 통과시킨다. 새로 어긋나면 올리기가 멈춘다. 고친 항목은 그 파일에서 지운다.
- 새 PC에서는 한 번 `git config core.hooksPath .githooks`를 실행해야 켜진다.
