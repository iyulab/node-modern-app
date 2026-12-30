import { html, nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { DirectiveResult } from 'lit/directive.js';

import '@iyulab/components/icon';
import { DEFAULT_NAV_ICON } from '../internals/nav-icon.js';
import { countMarkStyles, renderCountMark, type NavCountSummary } from '../internals/navCount.js';
import { StyledElement, StyleMap } from '../internals/StyledElement.js';
import type { SidebarLinkConfig } from './SidebarLink.js';
import type { SidebarPermissionGuard } from '../layouts/SidebarPermission.js';
import { styles } from './SidebarGroup.styles.js';

type ElementParts = 'host' | 'header' | 'icon' | 'label' | 'caret' | 'items' | 'count-mark';

/** 그룹: 하위 링크들 묶음 */
export interface SidebarGroupConfig extends SidebarPermissionGuard {
  type: 'group';
  /**
   * A name of the group that stays the same — not the label, which changes with the language. With it and the layout's `store`
   * the user's folding of this group is kept across reloads. Unique in the menu.
   */
  key?: string;
  /** 기본 접힘 상태 */
  collapsed?: boolean;
  icon: string;
  lib?: string;
  label: string | DirectiveResult;
  items: SidebarLinkConfig[];
  styles?: StyleMap<ElementParts>;
}

/**
 * SidebarGroup 컴포넌트는 네비게이션 그룹 아이템을 표시합니다.
 */
@customElement('u-sidebar-group')
export class SidebarGroup extends StyledElement<ElementParts> {
  static styles = [ super.styles, styles, countMarkStyles ];

  /** 콤팩트 모드 여부 */
  @property({ type: Boolean, reflect: true }) compact: boolean = false;
  /** 선택된 상태 */
  @property({ type: Boolean, reflect: true }) selected: boolean = false;
  /** collapsed 상태 */
  @property({ type: Boolean, reflect: true }) collapsed: boolean = true;
  /** 네비게이션 아이템 데이터 */
  @property({ type: String }) icon?: string;
  /** `icon`을 해석할 등록 라이브러리 이름 */
  @property({ type: String }) lib?: string;
  /** 네비게이션 아이템 데이터 */
  @property({ type: String }) label?: string | DirectiveResult;

  /** 안의 링크들의 건수를 합친 것 — 링크가 숨은 동안(묶음이 접혔거나 사이드바가 접혔을 때)만 머리에 보인다. 셸이 준다. */
  @property({ attribute: false }) summary?: NavCountSummary;

  /**
   * 현재 화면이 없을 때의 접힘 — 설정이나 남겨 둔 선택. 셸이 준다. `collapsed` 는 지금 보이는 상태라, 현재 화면 때문에 스스로
   * 펼친 동안은 둘이 다르다. 사용자가 머리를 누르면 둘 다 그 선택이 된다.
   */
  @property({ attribute: false }) folded?: boolean;
  /** 접힌 레일에서 이 묶음의 링크 목록이 떠 있는가 — 머리의 `aria-expanded`. 셸이 준다. */
  @property({ attribute: false }) listOpen = false;
  /** 사용자가 접거나 폈을 때 셸에 알린다 — 스스로 펼친 것은 알리지 않는다. */
  @property({ attribute: false }) onFold?: (collapsed: boolean) => void;

  private foldedByUser = false;

  /**
   * 현재 화면을 품은 묶음은 펼친다 — 접힌 채면 «지금 어디인가» 가 메뉴에 보이지 않는다.
   * 그렇게 스스로 연 묶음은 현재 화면이 떠나면 다시 접는다(옮겨 다닐수록 메뉴가 길어지지 않게).
   * 사용자가 연 묶음 · 사용자가 다시 접은 묶음은 건드리지 않는다.
   */
  protected willUpdate(changed: PropertyValues<this>) {
    this.folded ??= this.collapsed;
    if (changed.has('selected') || (changed.has('folded') && !this.foldedByUser)) {
      this.collapsed = this.folded && !this.selected;
    }
    this.foldedByUser = false;
  }

  /** 포커스는 안쪽 머리 버튼으로 — 레일의 링크 목록을 닫을 때 셸이 이것으로 되돌린다. */
  override focus(options?: FocusOptions): void {
    super.focus(options); // 대기 중인 렌더(방금 붙었으면 첫 렌더)를 끝낸다 — 초점 받을 것이 그때 생긴다.
    this.renderRoot.querySelector<HTMLButtonElement>('button')?.focus(options);
  }

  render() {
    // ⚠콤팩트 상태의 라벨은 `compact` 속성으로 **시각적으로만** 숨긴다(스타일의 visually-hidden) —
    //   내용이 곧 헤더 버튼의 이름이라 라벨 타입(문자열·번역 디렉티브)을 가리지 않는다. `hidden` 은
    //   접근성 트리에서도 빼서 이름 없는 버튼을 만들었다(SidebarButton·SidebarLink 와 같은 수정).
    const summary = this.compact || this.collapsed ? this.summary : undefined;
    // The corner of an icon holds three characters, so the rail cuts a large sum short. An open sidebar has the whole
    // row: there the sum is written in full, grouped for the document's language.
    const whole = summary && !this.compact && summary.mark !== '' && /^\d+$/.test(summary.text)
      ? Number(summary.text).toLocaleString(document.documentElement.lang || undefined) : undefined;
    return html`
      <button part="header"
        ?compact=${this.compact}
        ?selected=${this.selected}
        aria-expanded=${String(this.compact ? this.listOpen : !this.collapsed)}
        @click=${this.handleButtonClick}>
        <!--
          ⚠ ?hidden 을 걸지 않는다. 접힌 상태에서는 라벨과 캐럿이 모두 숨으므로,
            아이콘까지 숨기면 **버튼이 통째로 비어 누를 것이 없어진다** — 이것이
            SidebarLink·SidebarButton 에서 폴백을 도입한 바로 그 결함이고, 이 자리만
            빠져 있었다.
        -->
        <u-icon class="icon" part="icon"
          .lib=${this.lib}
          .name=${this.icon}
          .fallback=${DEFAULT_NAV_ICON}
        ></u-icon>
        <span class="label" part="label" ?compact=${this.compact}>
          ${this.label}${summary ? html`<span class="count-text">${summary.text}</span>` : nothing}
        </span>
        ${summary ? renderCountMark(whole ?? summary.mark, summary.tone) : nothing}
        <u-icon class="caret" part="caret" ?hidden=${this.compact}
          ?collapsed=${this.collapsed}
          lib="internal"
          name="chevron-down"
        ></u-icon>
      </button>
      
      <div class="items" part="items" ?hidden=${this.compact}
        ?collapsed=${this.collapsed}>
        <slot></slot>
      </div>
    `;
  }

  /** 접힌 레일에서는 셸의 팝오버가 이 누름을 받아 링크 목록을 띄운다. */
  private handleButtonClick = (_: MouseEvent) => {
    if (this.compact) return;
    this.collapsed = !this.collapsed;
    this.folded = this.collapsed;
    this.foldedByUser = true;
    this.onFold?.(this.collapsed);
  }
}