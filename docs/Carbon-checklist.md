# Carbon 대조표: Jarvis랑 다꾸하기

화면 부품을 만들거나 고칠 때 이 표의 값을 쓴다. 검토 결과는 `Carbon-result-*.md`에 따로 적는다.
값은 2026-12-14(월)에 [Carbon 공식 사이트](https://carbondesignsystem.com/building-blocks/core/components/button/specifications)의 각 부품 specifications 페이지에서 확인했다. 그 페이지에 없는 값은 ‘적혀 있지 않음’으로 두고 지어내지 않는다.

## 모든 부품에 적용하는 규칙

버튼, 카드, 선택 부품(체크박스·라디오·스위치·Content switcher), 드롭다운, 입력창, 탭, 팝업 등 **모든 부품**에 적용한다.

1. 부품의 종류는 Carbon에 있는 종류 가운데 하는 일이 가장 비슷한 것을 고른다.
2. 올림·누름·선택·포커스·비활성 같은 인터랙션 효과는 고른 종류의 Carbon 규격을 따른다. 색은 Carbon 토큰의 역할에 맞춰 프로젝트 색 토큰으로 정한다.
3. 이 표에 없는 부품이나 상태는 Carbon 공식 부품 페이지(guidelines·specifications)에서 확인한 뒤 이 표에 추가한다. 확인하지 못한 값은 지어내지 않고 ‘확인하지 못함’으로 적는다.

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
| 선택 목록(dropdown) | 32 · 40 · 48 (항목 높이도 같음) | 좌 16 | body-compact-01 | 우리는 40. 닫힌 칸은 아래 선만 1px·각진 모서리·16px 아래 화살표, 열린 목록은 칸 바로 아래에 같은 너비·항목 사이 1px 선, 고른 항목은 600 굵기와 체크. 브라우저 기본 select가 아니라 직접 만든 combobox+listbox(방향키·Home·End·Enter·Space·Esc). 쓰는 곳: 팀 탭 바의 ‘정렬 순서’ |
| 더보기 메뉴(overflow menu, 세로 점 3개) | 줄 24 · 32 · 40 · 48 (우리는 40) | 줄 좌우 16, 위아래 4 | body-compact-01 400 (우리는 16px) | 아이콘 16, 메뉴 폭 최소 160·최대 288, 그림자 `0 2px 6px rgba(0,0,0,.2)`. 점 3개 버튼 크기·메뉴 위치는 Carbon 페이지에서 확인하지 못함(overflow-menu 페이지가 열리지 않음, 일반 Menu 규격만 확인, 2026-12-15(화)) → 버튼은 32px로 둠 |
| 탭 | 32 · 40 | 좌우 16 | 400, 선택 600 | |
| Content switcher(낮은 대비) | 32 · 40 · 48 | 좌우 16 | 400, 선택 600 | 모서리 4px, 칸 사이 1px 선. 같은 내용을 바꿔 볼 때. 다른 내용은 탭. 칸 이름 3단어 이하. 글자 크기는 카본 14px 대신 우리 16px 기준. [명세](https://carbondesignsystem.com/building-blocks/core/components/content-switcher/specifications) |
| 팝업(modal) | 닫기 48×48(아이콘 16) | 머리 16 | 제목 heading-03, 본문 body-01 | 아래 버튼 2개는 반씩 꽉 채움 |
| 체크박스 | 상자 16×16 | 글자 왼 8 | body-compact-01 | |
| 라디오(step 퀴즈) | 원 16×16 | 글자 왼 8 | body-compact-01(우리 16px) | 흰 타일 안에 세로로 놓음, 그림자 없음. 크기는 체크박스에 맞춘 우리 값 |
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
| 툴팁(tooltip) | 한 줄 최대 너비 208, 여러 줄 288 | 좌우 16 (한 줄 위아래 2, 여러 줄 16) | 이름 label-01, 본문 body-01 | 올림·포커스에 열림. **안에 버튼·링크를 넣지 않음**. background-inverse 면 + text-inverse, 화살표 6, 버튼과 간격 4. [명세](https://carbondesignsystem.com/components/tooltip/style/), 2026-12-24(목) |
| 토글팁(toggletip) | 최대 너비 288 | 16, 버튼과 간격 8 | body-01 | 누르면 열림. **닫기 버튼처럼 누를 것이 있으면 툴팁 대신 이것**. background-inverse 면 + text-inverse. 바깥 누름·Esc로 닫음, 휴대폰은 버튼 아래. 화살표 크기·모서리·그림자는 확인하지 못함. [명세](https://carbondesignsystem.com/components/toggletip/style/), 2026-12-24(목) |
| 표(data table) | 24 · 32 · 40 · 48 · 64 | 좌우 16 | heading-compact-01(머리글 600), body-compact-01 | 자료실 ‘어려운 설명을 쉽게 해주는 스킬’ 글 안의 표(행 48). 단어 카드의 비교표는 좁은 화면에서 옆으로 밀어 보는 영역(`role="region"`, 이름표, 키보드 초점)으로 감싼다. [명세](https://carbondesignsystem.com/components/data-table/style/), 2026-12-28(월) |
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

## 4. 종류 고르기와 상태 효과

2026-12-23(수)에 Carbon [버튼 지침](https://carbondesignsystem.com/building-blocks/core/components/button/guidelines)·[버튼 규격](https://carbondesignsystem.com/building-blocks/core/components/button/specifications)·[타일 지침](https://carbondesignsystem.com/building-blocks/core/components/tile/guidelines)·[타일 규격](https://carbondesignsystem.com/building-blocks/core/components/tile/specifications)에서 확인했다. 색은 Carbon 토큰 이름만 적는다. 실제 색은 프로젝트의 토큰으로 정한다.

### 버튼 종류

| 종류 | 쓰는 때 |
| --- | --- |
| primary | 화면의 대표 행동. 한 화면에 하나 |
| secondary | primary와 짝으로 ‘취소’·‘뒤로’. 혼자 쓰거나 긍정 행동에 쓰지 않음 |
| tertiary | 덜 중요한 행동. 혼자 써도 되고 primary와 함께 써도 됨 |
| ghost | 가장 약한 행동 |
| danger (primary·tertiary·ghost) | 삭제처럼 데이터를 잃는 행동 |

다른 화면으로 옮겨 가는 것은 버튼이 아니라 링크를 쓴다.

### 카드(타일) 종류

| 종류 | 쓰는 때 | 그 밖 |
| --- | --- | --- |
| base | 읽기만 하는 짧은 내용 | 상태 효과 없음 |
| clickable | 누르면 이동하거나 행동 | 카드 전체가 눌림 |
| selectable | 하나 또는 여러 개 고르기 | 선택 표시 아이콘 16 |
| expandable | 많은 내용을 접고 펼치기 | |

한 묶음에서 종류를 섞지 않고, 그림자를 넣지 않는다. 바탕과 다른 색 면으로 구분한다.

### 버튼 상태

| 종류 | hover(올림) | active(누름) | disabled(비활성) |
| --- | --- | --- | --- |
| primary | button-primary-hover | button-primary-active | button-disabled 면 + text-on-color-disabled 글자 |
| secondary | button-secondary-hover | button-secondary-active | 위와 같음 |
| tertiary | button-tertiary-hover 면 + text-inverse | button-tertiary-active 면 + text-inverse | button-disabled 테두리 + text-disabled |
| ghost | background-hover | background-hover (아이콘만 있으면 background-active) | text-disabled |
| danger ghost·tertiary | button-danger-hover 면 + text-on-color | button-danger-active 면 | text-disabled |

focus(키보드 선택): primary·secondary·tertiary·danger는 `focus` 테두리 + 안쪽 1px `focus-inset`. 아이콘 ghost는 `focus` 테두리. 규격 페이지의 글자 ghost는 focus 항목이 ‘background-color: focus’로 적혀 있어 다시 확인이 필요하다.

### 카드 상태

| 종류 | hover | 선택 | focus | disabled |
| --- | --- | --- | --- | --- |
| clickable | layer-hover | | focus 테두리 | border-disabled + text-disabled |
| selectable | layer-hover | border-inverse 테두리 | focus 테두리 | border-disabled + text-disabled |
| expandable | layer-hover | | focus 테두리 | border-disabled + text-disabled |

타일 규격에는 누름(active) 색이 적혀 있지 않다.

### 그 밖의 부품 상태

2026-12-23(수)에 각 부품의 specifications 페이지에서 확인했다([select](https://carbondesignsystem.com/building-blocks/core/components/select/specifications) · [checkbox](https://carbondesignsystem.com/building-blocks/core/components/checkbox/specifications) · [text input](https://carbondesignsystem.com/building-blocks/core/components/text-input/specifications) · [tabs](https://carbondesignsystem.com/building-blocks/core/components/tabs/specifications) · [modal](https://carbondesignsystem.com/building-blocks/core/components/modal/specifications) · [search](https://carbondesignsystem.com/building-blocks/core/components/search/specifications) · [notification](https://carbondesignsystem.com/building-blocks/core/components/notification/specifications) · [content switcher](https://carbondesignsystem.com/building-blocks/core/components/content-switcher/specifications)).

| 부품 | 기본 모양 | 상태 |
| --- | --- | --- |
| 입력창·select | field 면 + 아래 선 1px `border-strong`, 좌 16 (select 우 48) | focus 테두리, 비활성은 선 투명 + text-disabled, 오류는 support-error |
| 검색 | field 면 + 아래 선 `border-strong`, 아이콘 16 | focus 테두리, 비활성 text-disabled |
| 체크박스 | 16×16, 선택하면 icon-primary 면 | focus 2px, 비활성 icon-disabled |
| 선 탭 | 아래 선 border-subtle, 선택 border-interactive + text-primary | hover 아래 선 border-strong + text-primary, focus 테두리, 비활성 text-disabled |
| 팝업 | layer 면 + border-subtle, 바탕 가림 overlay, 제목 heading-03 | 닫기 버튼 hover layer-hover |
| 인라인 알림(낮은 대비) | 옅은 면 + 왼 선 support 색 | |
| Content switcher(낮은 대비) | 선택 칸 content-switcher-selected + text-primary, 테두리 border-strong | hover background-hover, focus 테두리 |
| 태그(읽기 전용) | 모서리 16 | 상태 효과 없음 |

### 팝업(modal) 규칙

2026-12-23(수)에 Carbon [팝업 지침](https://carbondesignsystem.com/building-blocks/core/components/modal/guidelines)·[팝업 규격](https://carbondesignsystem.com/building-blocks/core/components/modal/specifications)에서 확인했다.

| 종류 | 쓰는 때 | 아래 버튼 |
| --- | --- | --- |
| passive | 알려 주기만 함 | 없음. 오른쪽 위 X로 닫고 바깥을 눌러도 닫힘 |
| transactional | 저장·등록처럼 행동이 필요 | ‘취소’ + 주 버튼, 반씩 꽉 채움 |
| danger | 삭제처럼 되돌릴 수 없는 행동 | ‘취소’ + danger 버튼 |
| acknowledgment | 확인했다는 답만 필요 | 버튼 1개, 너비 50%, 오른쪽 |
| progress | 여러 단계 | ‘취소’·‘이전’·‘다음’ |

- 공식 라이브러리 코드([_modal.scss](https://github.com/carbon-design-system/carbon/blob/main/packages/styles/scss/components/modal/_modal.scss), 2026-12-24(목) 확인)의 아래 버튼은 높이 64px, 글자 왼쪽·위 정렬(위 14·아래 32px), 글자 body-compact-01이다. 본문은 위 8·아래 48px이다. 가운데 정렬·48px은 우리 결정이다(feelings는 2026-12-24(목)부터 공식 모양).
#### 종류별 닫는 법과 버튼 배치 (variants)

2026-12-24(목)에 [팝업 지침의 Modal variants](https://www.carbondesignsystem.com/building-blocks/core/components/modal/guidelines#modal-variants)에서 확인했다.

| 종류 | 닫는 법 | 버튼 배치 |
| --- | --- | --- |
| passive | X · 바깥 누름 · Esc | 버튼 없음. 입력해 제출할 내용을 넣지 않음 |
| transactional | 주 버튼 · 취소 · X · Esc (**바깥 누름 없음**) | 왼쪽 secondary, 오른쪽 primary, 각 50% 꽉 채움 |
| danger | transactional과 같음 | primary 자리에 danger. 데이터를 크게 잃는, 되돌릴 수 없는 행동 |
| acknowledgment | 버튼 · X · Esc | 버튼 1개, 오른쪽 50% |
| progress | 완료 · 취소 · X · Esc | 25%씩. 왼쪽 ‘취소’(ghost), 오른쪽 절반에 ‘이전’(secondary)·‘다음’(primary). 마지막 단계는 ‘다음’ 대신 하는 행동 이름 |

- 버튼 3개짜리 transactional(드묾): 각 25%, 오른쪽 정렬. primary는 맨 오른쪽만, 무게가 같으면 모두 secondary.
- 크기는 xs · sm · md · lg 4가지. 짧은 글은 작게, 표처럼 복잡한 내용은 md·lg. 스크롤이 심하면 한 단계 키우고, lg로도 부족하면 전체 화면.
- 크기별 폭(공식 `_modal.scss`, 화면 폭 기준 672px~ / 1056px~ / 1312px~): xs 48·32·24%, sm 60·42·36%, md 84·60·48%, lg 96·84·72%. 672px 미만은 꽉 채움.

- 모든 종류에 오른쪽 위 닫기 X를 둔다. 누르는 곳 48×48, 아이콘 16, hover는 layer-hover.
- 상자: layer 면 + border-subtle 1px, 바탕 가림 overlay.
- 제목 heading-03(20px, 400), 본문 body-01(14px, 400). 머리 위·왼 16, 머리 아래 16, 본문 좌 16.
- 본문이 길면 머리와 아래 버튼은 고정하고 본문만 세로로 스크롤한다. 가로 스크롤은 없다.
- 열리면 입력칸(없으면 주 버튼)에 초점을 두고, 닫힐 때까지 초점은 팝업 안에 머문다. Esc로 닫는다.
- 너비는 화면이 좁을수록 비율이 커지고 휴대폰(320)은 100%다. 휴대폰에서는 화면 아래에 붙일 수 있다.
- 제목은 팝업을 연 버튼 이름과 맞춘다. 버튼 이름은 ‘확인’·‘완료’ 대신 하는 행동을 적는다.

## 자동 검사

`node scripts/check-carbon.mjs`는 GitHub에 올리기(push) 직전에만 `.githooks/pre-push`가 실행한다(2026-12-14(월) 대표님 지시: 자주 돌리지 않는다).

- 잡는 것: Carbon에 없는 높이·굵기·간격·움직임 값, 토큰을 안 쓴 글자 크기·굵기, 목록에 없는 새 부품.
- 못 잡는 것: 부품을 상황에 맞게 골랐는지, 화면 배치, 제목 줄바꿈. 사용성 검토 때 화면으로 본다.
- 지금 어긋나 있는 것은 `scripts/carbon-baseline.json`에 적어 두고 통과시킨다. 새로 어긋나면 올리기가 멈춘다. 고친 항목은 그 파일에서 지운다.
- 새 PC에서는 한 번 `git config core.hooksPath .githooks`를 실행해야 켜진다.
