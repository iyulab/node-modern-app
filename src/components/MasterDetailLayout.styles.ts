import { css } from 'lit';

export const styles = css`
  :host {
    display: flex;
    position: relative;
    min-width: 0;
    height: 100%;
    /* 부모(페이지 셸)가 높이를 정해 준다는 전제 — GroupBox/ActionBar 와 달리 이 컴포넌트는
       "화면을 채우는 셸"이 역할이라 자기 높이를 스스로 갖지 않는다. */
  }

  .master {
    flex: 0 0 var(--_master-size, 22rem);
    min-width: 0;
    overflow: auto;
  }

  /* 상세 자리가 비면(detail 도 자리표시도 없음) master 가 전부 쓴다 — 고정 폭에 머물면 나머지가 빈 칸이다. */
  .master.alone {
    flex: 1 1 auto;
  }
  /* detail-size: 고정 폭은 detail 쪽 — 넓은 목록 곁의 요약 패널. master 가 나머지를 채운다. */
  :host([detail-size]) .master {
    flex: 1 1 auto;
  }
  :host([detail-size]:not([overlay])) .detail {
    flex: 0 0 var(--_detail-size);
  }

  /* 좁을 때(자기 폭 기준, JS 로 잰 'overlay' 속성 — @container 아님, 클래스 상단 주석 참조):
     master 가 전체 폭을 채운다. detail 은 그 위 오버레이로 뜬다. */
  :host([overlay]) .master {
    flex: 1 1 auto;
  }
  /* 덮인 동안 master 를 스태킹 컨텍스트로 가둔다 — 목록 안의 z-index 를 가진 것(표의 sticky 머리행 등)이
     덮은 detail(z-index 1)과 같은 컨텍스트에서 겨뤄 패널을 뚫고 칠해졌다. 덮인 목록은 조작 대상이 아니므로
     그 안의 떠 있는 것이 갇혀도 잃는 것이 없다 — 덮이지 않은 동안은 가두지 않는다. */
  :host([overlay]) .master.covered {
    isolation: isolate;
  }

  .divider {
    flex: 0 0 auto;
    width: 0;
    border-inline-start: 1px solid var(--u-border-color-weak, #EEEEEE);
  }

  /* detail-placement="start": detail 이 목록 앞에 선다 — flex 의 order 는 논리(시작 쪽)라 RTL 에서 거울이 된다.
     오버레이(좁은 화면)는 어느 쪽이든 master 전체를 덮으므로 순서를 바꾸지 않는다. */
  :host([detail-placement='start']:not([overlay])) .detail {
    order: -2;
  }
  :host([detail-placement='start']:not([overlay])) .divider {
    order: -1;
  }
  /* detail 이 비어 있으면 나눌 것이 없다 — 슬롯 배정은 slotchange 로 추적한다
     (internals/slotted.ts). ⚠CSS :has() 로는 못 한다: <slot> 자신이 자식이라 :has(*) 가
     항상 참이다. */
  .divider.empty,
  :host([overlay]) .divider {
    display: none;
  }
  /* 오버레이 모드의 자리표시는 띄우지 않는다 — 고른 것이 없으면 master 만 보인다. */
  :host([overlay]) .detail.placeholder {
    display: none;
  }

  /*
   * 상세 칸은 «보이는 자리» 에 머문다 — 스크롤 영역 위에 붙는다(sticky).
   * 그릇 높이가 정해지지 않은 화면(목록이 길어 페이지가 스크롤한다)에서 늘어난 칸의 맨 위에
   * 내용을 두면, 목록을 내려 고른 행의 상세가 화면 밖에 있다. 그래서 칸을 늘이지 않고
   * (align-self: flex-start) 스크롤 영역 위에 붙인다.
   * 높이 상한 --_detail-max 는 JS 가 잰다 — min(밖에서 정해진 그릇 높이, 스크롤 영역의 아래 끝 − 지금 시작하는 자리).
   * 시작하는 자리가 화면 바닥 가까이면 --detail-min-height 에서 멈춘다(붙은 뒤의 높이 --_detail-stuck-max 를 넘지는 않는다).
   * ⚠CSS 로는 못 한다: 높이가 정해지지 않은 그릇에서 min(100%, …) 은 식 전체가 풀리지 않아
   *   none 이 된다(실측). 100dvh 는 셸 머리만큼 칸 아래를 화면 밖에 둔다.
   * 그릇 높이가 정해졌으면 min-height 가 칸을 그 높이까지 채운다(종전 모양) — 정해지지 않았으면
   * 같은 식이 풀리지 않아 칸은 내용 높이다.
   * 기준선은 ::part(detail) 의 top 으로 옮긴다(위에 붙은 머리줄이 있으면) — JS 가 그 값을 읽는다.
   */
  .detail {
    --_detail-cap: max(var(--_detail-max), min(var(--detail-min-height, 20rem), var(--_detail-stuck-max)));
    flex: 1 1 auto;
    min-width: 0;
    position: sticky;
    top: 0;
    align-self: flex-start;
    min-height: min(100%, var(--_detail-cap, 100%));
    max-height: var(--_detail-cap, none);
    box-sizing: border-box;
    /* 세 층 — 머리와 발은 제 높이로 붙고 본문만 스크롤한다. 내용이 짧으면 본문이 늘어 발이 칸 바닥에 선다. */
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  /* detail-fit="master": 칸이 줄 높이를 정하지 않는다(contain: size) — 목록이 정한 높이까지 늘고(stretch), 넘치는 내용은 본문이 스크롤한다. */
  :host([detail-fit='master']:not([overlay])) .detail {
    align-self: stretch;
    contain: size;
    contain-intrinsic-block-size: var(--detail-min-height, 20rem);
    min-height: 0;
  }
  .detail-header,
  .detail-footer {
    flex: none;
    min-width: 0;
  }
  .detail-body {
    flex: 1 1 auto;
    min-width: 0;
    min-height: 0;
    overflow: auto;
  }
  .detail.empty {
    display: none;
  }

  /* 오버레이 모드: detail 이 master 위에 뜬다 — 같은 행에서 폭 전체(flex-basis 100%)를 차지하고
     음의 시작쪽 여백(RTL 에서도 맞도록 논리 속성)으로 master 자리에 겹친다. 절대배치(inset: 0)가 아닌 이유: 그릇이 목록 높이로
     늘면 덮은 칸의 내용이 그 맨 위, 화면 밖에 있다. 흐름 안에 두어야 sticky 로 보이는 자리에 붙는다.
     높이는 줄 높이(목록과 상세 중 긴 쪽)까지 늘되 보이는 영역(--_detail-cap)에서 멈춘다 — 재기 전에는 그릇 높이. */
  :host([overlay]) .detail {
    flex: 0 0 100%;
    margin-inline-start: -100%;
    align-self: stretch;
    min-height: 0;
    max-height: var(--_detail-cap, 100%);
    z-index: 1;
    background-color: var(--u-panel-bg-color, #FFFFFF);
    box-shadow: var(--u-shadow-lg, 0 4px 12px rgba(0, 0, 0, 0.16), 0 2px 4px rgba(0, 0, 0, 0.06));
  }

  /* 작은 닫기 버튼 — 오버레이 모드에서만 보인다. 나란히 배치될 때는 detail 이 이미
     제자리(패널)라 닫을 이유가 없다 — "구조적 기능"의 범위를 오버레이 전환 자체로 좁힌다. */
  .detail-close {
    display: none;
    position: absolute;
    top: var(--u-space-sm, 8px);
    inset-inline-end: var(--u-space-sm, 8px);
    z-index: 2;
  }
  :host([overlay]) .detail-close {
    display: inline-flex;
  }

  /*
   * 인쇄 — 오버레이 모드의 detail 은 host 전체를 덮는 절대배치 상자라, 높이가 master 내용에
   * 묶이고(그 밖은 잘린다) 닫기 버튼까지 종이에 찍힌다. 화면에 보이는 것(detail)을 흐름에
   * 되돌려 전부 인쇄한다 — 덮여 있던 master 는 찍지 않는다. detail 이 비어 있으면 master 가
   * 화면 그대로 인쇄된다(covered 는 detail 이 채워졌을 때만 붙는다).
   * 나란히 배치 모드는 바꾸지 않는다 — 두 판이 부모 높이를 따라 풀린다.
   *
   * 🔴**한 판만 보일 때는 flex 뼈대를 걷는다**(오버레이 모드 · detail 없음). flex 호스트와
   *   overflow: auto 판은 둘 다 독립 서식 문맥이라, 화면 마지막 블록의 아래 여백이 레이아웃
   *   «안» 에 갇혀 그만큼 높이가 는다 — 내용 끝이 쪽 경계에서 그 여백 이내에 있으면 여백만 담긴
   *   빈 꼬리 쪽이 찍힌다(router 아웃렛의 인쇄 수정과 같은 기전). 한 판뿐이면 flex 가 인쇄에서
   *   할 일이 없으므로 블록 흐름으로 돌려 여백이 문서 끝까지 접히게 한다(쪽 경계에서 잘린다).
   * ⚠**나란히 배치(detail 있음 · 오버레이 아님)는 원리적으로 가둔다** — 두 열은 flex 항목이고
   *   flex 항목은 항상 독립 서식 문맥이다. 화면에 보인 두 열을 그대로 찍는 것이 계약이다.
   * ⚠:state() 를 모르는 엔진에서는 그 선택자만 무효가 되도록 **규칙을 나눴다** — 선택자 목록에
   *   섞으면 목록 전체가 버려져 오버레이 규칙까지 사라진다.
   *   부정형은 :is() 로 묶지 않고 접두 형(--detail, 125 미만 Chromium)을 따로 쓴다 — 상태가 아예 없는 엔진에서 :not(:is(…)) 는
   *   «항상 일치» 가 되어 두 단 배치를 평평하게 만들지만, 규칙이 버려지는 쪽은 종전 모양을 지킨다.
   */
  @media print {
    :host([overlay]) {
      display: block;
      height: auto;
    }
    :host(:not(:state(detail))) {
      display: block;
      height: auto;
    }
    :host(:not(:--detail)) {
      display: block;
      height: auto;
    }
    :host([overlay]) .master,
    :host([overlay]) .detail {
      overflow: visible;
    }
    .detail-body {
      overflow: visible;
    }
    :host(:not(:state(detail))) .master {
      overflow: visible;
    }
    :host(:not(:--detail)) .master {
      overflow: visible;
    }
    .detail-close,
    .detail.placeholder,
    :host([overlay]) .detail-close,
    :host([overlay]) .master.covered {
      display: none;
    }
    /* 한 판만 찍힐 때는 세 층의 flex 도 걷는다 — 본문 끝의 여백이 칸 밖으로 접혀야 한다(위 설명). */
    :host([overlay]) .detail {
      display: block;
      margin-inline-start: 0;
      max-height: none;
      box-shadow: none;
    }
    /* sticky 와 화면 높이 상한은 종이에 뜻이 없다 — 상세를 흐름에 두고 전부 찍는다. */
    .detail {
      position: static;
      align-self: stretch;
      min-height: 0;
      max-height: none;
      overflow: visible;
    }
  }
`;
