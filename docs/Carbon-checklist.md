# Carbon 대조표: flashcards 예외와 자동 검사

부품 값은 [공통 Carbon 대조표](../../.claude/references/carbon-checklist.md)를 쓴다. 이 문서에는 이 프로젝트에만 해당하는 것을 적는다. 검토 결과는 `Carbon-result-*.md`에 따로 적는다.

## 우리 예외 (대표님 지시, Carbon보다 먼저)

| 항목 | 우리 값 | Carbon |
| --- | --- | --- |
| 글꼴 | Pretendard (IBM 글꼴 쓰지 않음) | IBM Plex |
| 글자 크기 | 16px 이상. **태그(뱃지)는 예외 없이 Carbon 12px** | 12·14px 토큰이 있음 |
| 색 | 포도 보라 (`src/tokens.css`) | Carbon 테마 |

## 자동 검사

`node scripts/check-carbon.mjs`는 GitHub에 올리기(push) 직전에만 `.githooks/pre-push`가 실행한다(2026-12-14(월) 대표님 지시: 자주 돌리지 않는다).

- 잡는 것: Carbon에 없는 높이·굵기·간격·움직임 값, 토큰을 안 쓴 글자 크기·굵기, 목록에 없는 새 부품.
- 못 잡는 것: 부품을 상황에 맞게 골랐는지, 화면 배치, 제목 줄바꿈. 사용성 검토 때 화면으로 본다.
- 지금 어긋나 있는 것은 `scripts/carbon-baseline.json`에 적어 두고 통과시킨다. 새로 어긋나면 올리기가 멈춘다. 고친 항목은 그 파일에서 지운다.
- 새 PC에서는 한 번 `git config core.hooksPath .githooks`를 실행해야 켜진다.
