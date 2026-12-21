# Carbon 대조표: Jarvis랑 다꾸하기

화면 부품을 만들거나 고칠 때 이 표의 값을 쓴다. 검토 결과는 `Carbon-result-*.md`에 따로 적는다.
값은 2026-12-14(월)에 [Carbon 공식 사이트](https://carbondesignsystem.com/building-blocks/core/components/button/specifications)의 각 부품 specifications 페이지에서 확인했다. 그 페이지에 없는 값은 ‘적혀 있지 않음’으로 두고 지어내지 않는다.

## 우리 예외 (대표님 지시, Carbon보다 먼저)

| 항목 | 우리 값 | Carbon |
| --- | --- | --- |
| 글꼴 | Pretendard (IBM 글꼴 쓰지 않음) | IBM Plex |
| 글자 크기 | 16px 이상. **태그(뱃지)는 예외 없이 Carbon 12px** | 12·14px 토큰이 있음 |
| 색 | 포도 보라 (`src/tokens.css`) | Carbon 테마 |

## 1. 공통 기본값

| 항목 | Carbon 값 |
| --- | --- |
| 굵기 | 300 · 400 · 600 |
| 간격 spacing-01~13 | 2 · 4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 160px |
| 컨트롤 높이 | 24(xs) · 32(sm) · 40(md) · 48(lg) · 64(xl) · 80(2xl) |
| 움직임 시간 | 70 · 110 · 150 · 240 · 400 · 700ms |
| 모서리 | 태그 16px 외에는 확인한 페이지에 적혀 있지 않음 |
| 제목 글자 | heading-compact-01 14/18·600, heading-compact-02 16/22·600, heading-02 16/24·600, heading-03 20/28·400, heading-04 28/36·400 |
| 본문 글자 | body-01 14/20·400, body-compact-01 14/18·400, body-compact-02 16/22·400, label-01 12/16·400 |

## 2. 부품별 (사이트에 있는 것)

| 부품 | 높이 | 여백 | 글자 | 그 밖 |
| --- | --- | --- | --- | --- |
| [버튼](https://carbondesignsystem.com/building-blocks/core/components/button/specifications) | 32 · 40 · 48 | 아이콘 없으면 왼 16·오른 64, 있으면 좌우 16 | body-compact-01 (큰 글씨형 body-compact-02) 400 | 아이콘 16. 글자와 아이콘 간격 32, ghost는 8. 한 묶음에서 크기를 섞지 않음 |
| 링크 | 16 · 18 · 22 | 적용 안 함 | 12 · 14 · 16px | |
| 스위치(toggle) | 48×24 (작은 것 32×16) | | 라벨 label-01, 상태 글 body-compact-01 | 손잡이 18 |
| 선택 목록(dropdown) | 32 · 40 · 48 (항목 높이도 같음) | 좌 16 | body-compact-01 | |
| 더보기 메뉴(overflow menu, 세로 점 3개) | 줄 24 · 32 · 40 · 48 (우리는 40) | 줄 좌우 16, 위아래 4 | body-compact-01 400 (우리는 16px) | 아이콘 16, 메뉴 폭 최소 160·최대 288, 그림자 `0 2px 6px rgba(0,0,0,.2)`. 점 3개 버튼 크기·메뉴 위치는 Carbon 페이지에서 확인하지 못함(overflow-menu 페이지가 열리지 않음, 일반 Menu 규격만 확인, 2026-12-15(화)) → 버튼은 32px로 둠 |
| 탭 | 32 · 40 | 좌우 16 | 400, 선택 600 | |
| Content switcher(낮은 대비) | 32 · 40 · 48 | 좌우 16 | 400, 선택 600 | 모서리 4px, 칸 사이 1px 선. 같은 내용을 바꿔 볼 때. 다른 내용은 탭. 칸 이름 3단어 이하. 글자 크기는 카본 14px 대신 우리 16px 기준. [명세](https://carbondesignsystem.com/building-blocks/core/components/content-switcher/specifications) |
| 팝업(modal) | 닫기 48×48(아이콘 16) | 머리 16 | 제목 heading-03, 본문 body-01 | 아래 버튼 2개는 반씩 꽉 채움 |
| 체크박스 | 상자 16×16 | 글자 왼 8 | body-compact-01 | |
| 글자 입력(글자·숫자·비밀번호·주소·검색) | 32 · 40 · 48 | 좌우 16 | 라벨 label-01(400), 입력 body-compact-01 | 아래 선 1px |
| 접기·펼치기(accordion) | 32 · 40 · 48 | 좌 16 | body-01 | 화살표 16 |
| 태그(tag) | 18 · 24 · 32 | 좌우 8 · 8 · 12 | label-01 12/16·400, 자간 0.32px | 모서리 16. ‘대표’·‘완료’ 뱃지는 24px |
| 카드(tile) | 최소 64 | 16 | 제목 body-compact-01(바꿀 수 있음) | |
| 검색 | 32 · 40 · 48 | | body-compact-01 | 아이콘 16 |
| 달력(date picker) | 날짜 칸 40×40 | | body-compact-01(우리 16px) | 고른 날은 채움, 오늘은 색 글자. 이 줄은 공식 페이지를 다시 확인하지 못함 |
| 상단 머리(header) | 48 → **우리 60** (대표님 결정, 휴대폰도 한 줄 60) | 링크 좌우 16 | body-compact-01, 서비스 이름 heading-compact-01 | 버튼 48×48 |
| 목록 | | 둘째 단계 왼 16 | body-01 | |
| 진행 막대 | 4 · 8 | | body-compact-01 | |
| 알림·오류 | 알림 최소 48, 왼 선 3 | 좌우 16 | 제목 heading-compact-01, 오류 문구 label-01 | |
| 포도알·단어 카드 | 자체 부품 (Carbon에 없음) | | | 공통 기본값만 적용 |

## 3. 버튼 종류별 좌우 여백

[Carbon 버튼 규격](https://carbondesignsystem.com/building-blocks/core/components/button/specifications)과 [팝업 규격](https://carbondesignsystem.com/building-blocks/core/components/modal/specifications)에서 2026-12-14(월)에 확인했다.

| 버튼 종류 | 이 사이트의 예 | 왼 / 오른 | 근거 |
| --- | --- | --- | --- |
| 주·보조·테두리·위험, 아이콘 없음 | ‘만들기’, ‘저장하기’ | 16 / 64px | Carbon |
| 주·보조·테두리·위험, 아이콘 있음 | 지금은 없음 | 16 / 16px | Carbon |
| 글자 버튼(ghost), 아이콘 없음 | ‘직접 만들기’, ‘더보기’, ‘포도알 고르기’, ‘대표로 정하기’, ‘포도 삭제’ | 16 / 16px | Carbon |
| 글자 버튼(ghost), 아이콘 있음 | 지금은 없음 | 여백 적혀 있지 않음(글자·아이콘 간격 8px만) | Carbon |
| 아이콘만 | 팝업 닫기 X | 16 / 16px | Carbon(ghost 아이콘 버튼) |
| 팝업 아래 버튼 | ‘저장’, ‘만들기’, ‘취소’ | 16 / 16px | **우리 결정.** 팝업 규격에는 여백·높이·글자 정렬이 적혀 있지 않다. 64px을 주면 휴대폰에서 글자가 꺾인다 |

## 자동 검사

`node scripts/check-carbon.mjs`는 GitHub에 올리기(push) 직전에만 `.githooks/pre-push`가 실행한다(2026-12-14(월) 대표님 지시: 자주 돌리지 않는다).

- 잡는 것: Carbon에 없는 높이·굵기·간격·움직임 값, 토큰을 안 쓴 글자 크기·굵기, 목록에 없는 새 부품.
- 못 잡는 것: 부품을 상황에 맞게 골랐는지, 화면 배치, 제목 줄바꿈. 사용성 검토 때 화면으로 본다.
- 지금 어긋나 있는 것은 `scripts/carbon-baseline.json`에 적어 두고 통과시킨다. 새로 어긋나면 올리기가 멈춘다. 고친 항목은 그 파일에서 지운다.
- 새 PC에서는 한 번 `git config core.hooksPath .githooks`를 실행해야 켜진다.
