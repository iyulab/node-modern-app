/** 화면 크기 타입 */
export type ScreenSize = 'small' | 'medium' | 'large';

/** 스크린 옵저버 설정 */
export interface ScreenObserverConfig {
  /** 관찰할 엘리먼트 */
  element: Element;
  /** 브레이크포인트 설정 [small, medium] */
  breakpoints: [number, number];
}

/**
 * 화면 크기 변경을 감지하고 관리하는 옵저버 클래스
 * root 엘리먼트의 크기를 기준으로 반응형 화면 크기를 추적합니다.
 * 셸을 직접 조립하면 레이아웃을 붙이기 전에 만든다 — 레이아웃이 첫 그림부터 그 크기로 선다.
 */
export class ScreenObserver {
  /**
   * 지금 살아 있는 옵저버의 마지막 판독. 첫 판독은 생성자에서 이벤트로 한 번만 나가므로, 그 뒤에 붙은 셸(로그인 뒤에 그리는
   * 앱)은 여기서 읽는다 — 화면 크기가 바뀌지 않는 한 다음 이벤트는 오지 않는다.
   */
  private static latest?: ScreenObserver;
  public static get current(): ScreenSize | undefined {
    return ScreenObserver.latest?._size;
  }

  /** ResizeObserver 인스턴스 */
  private _observer?: ResizeObserver;
  /** 브레이크포인트 설정 [small, medium] */
  private _breakpoints: [number, number];
  /** 현재 화면 크기 */
  private _size: ScreenSize;

  /**
   * ScreenObserver 생성자
   * @param config - 스크린 옵저버 설정
   */
  constructor(config: ScreenObserverConfig) {
    this._breakpoints = config.breakpoints;
    ScreenObserver.latest = this;

    // 레이아웃이 없는 시험 환경(jsdom)에는 ResizeObserver 가 없고 폭은 늘 0 이다 — 재지 않고 넓은 화면으로 둔다.
    if (typeof ResizeObserver === 'undefined') {
      this._size = 'large';
      this.notify();
      return;
    }

    // ResizeObserver 생성 및 관찰 시작
    this._observer = new ResizeObserver((entries) => {
      const target = entries[0];
      const size = this.calculate(target.contentRect.width);
      if (this._size === size) return;
    
      this._size = size;
      this.notify();
    });
    this._observer.observe(config.element);

    // 초기 크기 설정
    const rect = config.element.getBoundingClientRect();
    this._size = this.calculate(rect.width);
    this.notify();
  }

  private notify(): void {
    window.dispatchEvent(new CustomEvent('screen-resize', { detail: { size: this._size } }));
  }

  public destroy() {
    this._observer?.disconnect();
    if (ScreenObserver.latest === this) ScreenObserver.latest = undefined;
  }

  /** 현재 화면 크기 반환 */
  public get(): ScreenSize {
    return this._size;
  }

  /**
   * 너비를 기준으로 화면 크기를 반환
   * @param width - 엘리먼트의 너비
   * @return 화면 크기
   */
  private calculate(width: number): ScreenSize {
    const [small, medium] = this._breakpoints;
    
    return width < small ? 'small'
      : width < medium ? 'medium'
      : 'large';
  }
}

export type ScreenResizeEvent = CustomEvent<{ size: ScreenSize }>;

declare global {
  interface WindowEventMap {
    'screen-resize': ScreenResizeEvent;
  }
}
