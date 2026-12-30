import { html, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import type { DirectiveResult } from 'lit/directive.js';

import '@iyulab/components/icon';
import '@iyulab/components/avatar';
import { DEFAULT_NAV_ICON } from '../internals/nav-icon.js';
import { ariaShortcut, shortcutText } from '../internals/shortcut.js';
import { StyledElement, StyleMap } from '../internals/StyledElement.js';
import type { SidebarPermissionGuard } from '../layouts/SidebarPermission.js';
import { styles } from './SidebarButton.styles.js';

/** 버튼 항목 부분 */
type ElementParts = 'host' | 'base' | 'icon' | 'avatar' | 'label' | 'description' | 'shortcut';

/** 사이드바 버튼의 정체 표시 — 사진, 없으면 머리글자(두 글자까지). */
export interface SidebarAvatar {
  src?: string;
  initials?: string;
}

/** 버튼 항목 구성 */
export interface SidebarButtonConfig extends SidebarPermissionGuard {
  type: 'button';
  icon?: string;
  /** `icon`을 어느 등록 라이브러리에서 찾을지. 미지정 시 `u-icon`의 기본 URL 경로로
   *  해석된다(`IconRegistry.register()`로 등록한 이름 있는 세트를 쓰려면 지정해야 함). */
  lib?: string;
  label?: string | DirectiveResult;
  styles?: StyleMap<ElementParts>;
  /**
   * 켬/끔 버튼(토글)의 지금 상태 — 지정하면 안쪽 버튼이 `aria-pressed` 를 싣고 켜졌을 때 눌린 모양(옅은 면 · 강조 아이콘)으로
   * 그려진다(슬림 모드에서도 아이콘으로 보인다). 이름은 상태와 무관하게 하나로 둔다(«현장 모드» — «켜기/끄기» 가 아니라).
   * 셸은 렌더마다 읽는다: 값이면 설정 객체의 그 값을, 함수면 그 결과를. 그 버튼의 `onClick` 뒤에는 셸이 다시 그리므로,
   * 클릭이 상태를 바꾸는 흔한 경우는 따로 할 일이 없다. 미지정이면 일반 버튼이다.
   */
  pressed?: boolean | (() => boolean);
  /**
   * The keyboard shortcut that does the same thing, as `'mod+k'` (`mod` is ⌘ on a Mac, Ctrl elsewhere) — announced by
   * assistive technology. The shell does not listen for it; the app does.
   */
  shortcut?: string;
  /** Draws `shortcut` at the end of the button. Not drawn while the sidebar shows icons only, nor on a phone. */
  showShortcut?: boolean;
  onClick?: (event?: Event) => void;
}

/**
 * SidebarButton 컴포넌트는 사이드바 내의 버튼을 표시합니다.
 */
@customElement('u-sidebar-button')
export class SidebarButton extends StyledElement<ElementParts> {
  static styles = [ super.styles, styles ];

  /** 콤팩트 모드 여부 */
  @property({ type: Boolean, reflect: true }) compact = false;
  /** 기본 u-icon 경로의 아이콘 이름 */
  @property({ type: String }) icon?: string;
  /** `icon`을 해석할 등록 라이브러리 이름 */
  @property({ type: String }) lib?: string;
  /** 켬/끔 상태 — 지정되면 토글 버튼(`aria-pressed`). 미지정이면 일반 버튼. */
  @property({ type: Boolean, reflect: true }) pressed?: boolean;
  /** 버튼 텍스트 라벨 */
  @property({ type: String }) label?: string | DirectiveResult;
  /** 이 버튼이 여는 팝업의 종류 — 안쪽 `<button>` 의 `aria-haspopup` 으로 간다(셸의 `type: 'menu'` 트리거). */
  @property({ type: String }) haspopup?: 'menu';
  /** 팝업이 열려 있는가 — `haspopup` 과 함께 `aria-expanded` 로 간다. 팝업이 없는 버튼에는 붙이지 않는다. */
  @property({ type: Boolean }) expanded = false;
  /**
   * 아이콘 대신 그리는 정체 표시(셸의 계정 메뉴) — 사진(`src`), 없으면 머리글자(`initials`). 꾸밈이라 보조기기에서 숨긴다:
   * 이름은 라벨과 `description` 이 준다.
   */
  @property({ type: Object }) avatar?: SidebarAvatar;
  /** 라벨 아래 둘째 줄(역할 · 소속) — 더 작고 약한 글자. 접힌(slim) 사이드바에서는 라벨과 함께 숨고 이름에는 남는다. */
  @property({ type: String }) description?: string | DirectiveResult;

  /** 같은 일을 하는 단축키(`'mod+k'` 꼴) — 안쪽 버튼의 `aria-keyshortcuts`. 듣는 것은 앱의 몫이다. */
  @property({ type: String }) shortcut?: string;
  /** `shortcut` 을 버튼 끝에 보인다. 접힌(compact) 동안은 그리지 않는다. */
  @property({ type: Boolean, attribute: 'show-shortcut' }) showShortcut = false;

  /** 포커스는 안쪽 `<button>` 으로 — 호스트는 포커스를 받지 않는다(팝업을 닫을 때 셸이 이것으로 되돌린다). */
  override focus(options?: FocusOptions): void {
    super.focus(options); // 대기 중인 렌더(방금 붙었으면 첫 렌더)를 끝낸다 — 초점 받을 것이 그때 생긴다.
    this.renderRoot.querySelector<HTMLButtonElement>('button')?.focus(options);
  }
  
  render() {
    // ⚠**콤팩트 상태에서 라벨이 숨는 것과 접근 가능한 이름이 사라지는 것은 다르다.**
    //   라벨은 `compact` 속성으로 **시각적으로만** 숨긴다(스타일의 visually-hidden) — 내용이 곧
    //   버튼의 이름이다. `hidden` 은 접근성 트리에서도 빼서 이름 없는 버튼을 만들었고(스크린리더
    //   실측), 문자열일 때만 `aria-label` 로 승격하던 종전 대책은 번역 디렉티브 라벨을 구하지 못했다.
    const shortcut = this.shortcut && this.showShortcut && !this.compact ? shortcutText(this.shortcut) : '';
    return html`
      <button part="base" ?compact=${this.compact}
        aria-keyshortcuts=${(this.shortcut && ariaShortcut(this.shortcut)) || nothing}
        aria-haspopup=${ifDefined(this.haspopup)}
        aria-expanded=${ifDefined(this.haspopup ? String(this.expanded) : undefined)}
        aria-pressed=${ifDefined(this.pressed === undefined ? undefined : String(this.pressed))}>
        ${this.avatar
          ? html`<u-avatar part="avatar" aria-hidden="true" .image=${this.avatar.src} .label=${this.avatar.initials}></u-avatar>`
          : html`<u-icon part="icon"
              .lib=${this.lib}
              .name=${this.icon}
              .fallback=${DEFAULT_NAV_ICON}
            ></u-icon>`}
        <span part="label" ?compact=${this.compact}>
          ${this.description
            ? html`<span class="line">${this.label}</span><span class="description" part="description">${this.description}</span>`
            : this.label}
        </span>
        ${shortcut ? html`<kbd part="shortcut" aria-hidden="true">${shortcut}</kbd>` : nothing}
      </button>
    `;
  }
}