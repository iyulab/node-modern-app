/**
 * modern-app chrome strings — a `Locale.namespace('modern-app')` of `@iyulab/components`.
 *
 * Scope: library-internal chrome strings only (empty-state copy, back label, shell toggles).
 * NOT a general i18n framework — the app's own content is the app's business.
 *
 * ★**The language is chosen in one place: `Locale.set()`** of `@iyulab/components`. The primitives
 * (`components`) and the table (`flex-table`) already follow it; this package kept a registry of its
 * own, so an app that set the language once got English shell labels in the middle of a translated
 * screen, silently. English and Korean are built in; other languages (or different wording) are
 * namespace registrations — the same shape as `flexTableLocale.register`:
 *
 *   import { modernAppLocale } from '@iyulab/modern-app';
 *   modernAppLocale.register('ja', { back: '戻る' });
 *
 * ★**English is the built-in default.** This package sits in the *generic* layer
 * (`components` = neutral primitives, `modern-app` = what a modern app usually provides,
 * `enterprise` = iyulab house style). A generic layer that ships Korean defaults excludes every
 * non-Korean consumer. Language excludes harder than aesthetics: an odd-looking default is
 * awkward, an unreadable one is unusable.
 *
 * Resolution for one element: its own `locale` attribute → the active `Locale`. Each step walks the
 * `components` lookup chain (exact → shortened tag → the language's default regional table → English).
 */
import { Locale } from '@iyulab/components/utilities/locale';

export interface ModernAppLocaleStrings {
  /** Back button label in the page header. */
  back: string;
  /** Page header — the buttons that open and fold a subtitle cut to a few lines (`--app-page-header-subtitle-lines`). */
  subtitleMore: string;
  subtitleLess: string;

  /** Empty state — nothing exists yet. */
  noDataTitle: string;
  noDataDescription: string;

  /** Empty state — records exist but the current query matched none. */
  noResultsTitle: string;
  noResultsDescription: string;

  /** Empty state — the list could not be loaded (`variant="error"`). */
  errorTitle: string;
  errorDescription: string;

  /** Empty state — the screen exists but this user may not see it (`variant="no-access"` — a route guard said no). */
  noAccessTitle: string;
  noAccessDescription: string;

  /** Empty state — the address points at nothing (`variant="not-found"` — the router found no route, a 404). */
  notFoundTitle: string;
  notFoundDescription: string;

  /** Default route fallback — the title when a route failed for another reason (load or render failure). The
   *  `error` variant's own default title speaks of a list. */
  routeErrorTitle: string;

  /** Accessible label for an overlay-mode close button (master-detail layout, sidebar layout overlay). */
  detailClose: string;

  /** Sidebar layout — accessible label for the mobile-header menu toggle button. */
  toggleMobileMenu: string;
  /** Sidebar layout — accessible name of the bottom bar's nav landmark on a phone (it stands beside the main menu's). */
  mobileBar: string;
  /** Sidebar layout — the bottom bar's last cell, which opens the whole menu. Visible text: keep it to one short word. */
  mobileBarMenu: string;
  /** Sidebar layout — accessible label for the sidebar-header collapse/expand toggle button. */
  toggleSidebar: string;
  /** Sidebar layout — the «skip to main content» link, the first Tab stop of the shell. */
  skipToContent: string;
  /** Sidebar links with `target: '_blank'` — appended to the link's accessible name (visually hidden). */
  opensInNewTab: string;
  /** Sidebar layout — accessible name of the route-loading bar at the top of the content (it is hidden from
   *  assistive technology while idle). */
  pageLoading: string;

  /** Unsaved changes — the confirmation asked before a screen with unsaved changes is left (`confirmDiscardChanges`). */
  discardTitle: string;
  discardMessage: string;
  /** The button that leaves and drops the changes. */
  discardConfirm: string;
  /** The button that stays. */
  discardCancel: string;

  /** Wizard — default Back/Next action labels ("Submit" wording is the consumer's call). */
  wizardBack: string;
  wizardNext: string;
  /** Wizard — live-region announcement read out on every step change. */
  wizardStepAnnouncement: (index: number, total: number, label: string) => string;

  /** Decision list — opens a settled line again. */
  decisionUndo: string;
  /** Decision list, `appearance="open"` — asks the settled question again. */
  decisionChange: string;

  /** Inline edit — puts a changed value back, and the value it had, read out with the new one. */
  inlineEditRevert: string;
  inlineEditWas: (value: string) => string;

  /** Command palette (`app.load({ commands })`) — the sidebar «Find» button, the field, and its two built-in groups. */
  commandFind: string;
  commandPlaceholder: string;
  commandScreens: string;
  commandRecent: string;
}

/**
 * Keys of the `modern-app` namespace. All strings — `wizardStepAnnouncement` is a template with
 * `{index}`, `{total}` and `{label}` placeholders (`'Step {index} of {total}: {label}'`).
 */
export type ModernAppMessageKey = keyof ModernAppLocaleStrings;

const EN_TABLE: Record<ModernAppMessageKey, string> = {
  back: 'Back',
  subtitleMore: 'Show more',
  subtitleLess: 'Show less',
  noDataTitle: 'Nothing here yet',
  noDataDescription: '',
  noResultsTitle: 'No matching results',
  noResultsDescription: 'Try changing your search terms or filters.',
  errorTitle: 'Couldn’t load this list',
  errorDescription: 'Something went wrong while loading. Try again.',
  noAccessTitle: 'You don’t have access',
  noAccessDescription: 'Ask an administrator for access if you need it.',
  notFoundTitle: 'Page not found',
  notFoundDescription: 'Check the address, or go back to the previous screen.',
  routeErrorTitle: 'Couldn’t open this page',
  detailClose: 'Close',
  toggleMobileMenu: 'Toggle menu',
  mobileBar: 'Shortcuts',
  mobileBarMenu: 'Menu',
  toggleSidebar: 'Toggle sidebar',
  skipToContent: 'Skip to main content',
  opensInNewTab: '(opens in a new tab)',
  pageLoading: 'Loading page',
  discardTitle: 'Discard unsaved changes?',
  discardMessage: 'Changes on this screen have not been saved.',
  discardConfirm: 'Discard',
  discardCancel: 'Keep editing',
  wizardBack: 'Back',
  wizardNext: 'Next',
  wizardStepAnnouncement: 'Step {index} of {total}: {label}',
  decisionUndo: 'Undo',
  decisionChange: 'Change',
  inlineEditRevert: 'Revert',
  inlineEditWas: 'was {value}',
  commandFind: 'Find',
  commandPlaceholder: 'Find a screen or record…',
  commandScreens: 'Screens',
  commandRecent: 'Recent',
};

/** The `modern-app` chrome-string namespace. Register translations here; pick the language with `Locale.set()`. */
export const modernAppLocale = Locale.namespace<ModernAppMessageKey>('modern-app');
modernAppLocale.register('en', EN_TABLE);

/* Built-in Korean — the same scope as the sibling `flex-table` (en + ko). English stays the default;
   this table is used only when the resolved language is Korean. Most of these strings are accessible
   names a sighted tester never sees, so a missing translation goes unnoticed. Other languages are
   registered by the app with `modernAppLocale.register(lang, strings)`. */
modernAppLocale.register('ko', {
  back: '뒤로',
  subtitleMore: '더 보기',
  subtitleLess: '접기',
  noDataTitle: '아직 항목이 없습니다',
  noDataDescription: '',
  noResultsTitle: '일치하는 결과가 없습니다',
  noResultsDescription: '검색어나 필터를 바꿔 보세요.',
  errorTitle: '목록을 불러오지 못했습니다',
  errorDescription: '불러오는 중 문제가 생겼습니다. 다시 시도해 주세요.',
  noAccessTitle: '접근 권한이 없습니다',
  noAccessDescription: '필요하면 관리자에게 권한을 요청하세요.',
  notFoundTitle: '페이지를 찾을 수 없습니다',
  notFoundDescription: '주소를 확인하거나 이전 화면으로 돌아가 주세요.',
  routeErrorTitle: '화면을 열지 못했습니다',
  detailClose: '닫기',
  toggleMobileMenu: '메뉴 열고 닫기',
  mobileBar: '바로 가기',
  mobileBarMenu: '메뉴',
  toggleSidebar: '사이드바 열고 닫기',
  skipToContent: '본문으로 건너뛰기',
  opensInNewTab: ', 새 창에서 열림',
  pageLoading: '페이지 불러오는 중',
  discardTitle: '저장하지 않은 변경을 버릴까요?',
  discardMessage: '이 화면에서 바꾼 내용이 저장되지 않았습니다.',
  discardConfirm: '버리기',
  discardCancel: '계속 편집',
  wizardBack: '이전',
  wizardNext: '다음',
  wizardStepAnnouncement: '{total}단계 중 {index}단계: {label}',
  decisionUndo: '되돌리기',
  decisionChange: '고치기',
  inlineEditRevert: '되돌리기',
  inlineEditWas: '바꾸기 전 {value}',
  commandFind: '찾기',
  commandPlaceholder: '화면이나 기록 찾기…',
  commandScreens: '화면',
  commandRecent: '최근',
});

/** One string, resolved for an element's `locale` (empty → the active `Locale`). */
function text(lang: string | undefined, key: ModernAppMessageKey, params?: Record<string, string | number>): string {
  const value = modernAppLocale.textIn(lang || undefined, key, params);
  // Every key has an English entry, so getting the key back means «empty in every table» —
  // `noDataDescription` is empty on purpose (no description unless the app gives one).
  return value === key ? '' : value;
}

/**
 * Resolve every chrome string for a language tag (empty → the active `Locale`).
 */
export function getLocaleStrings(lang?: string): ModernAppLocaleStrings {
  const t = (key: Exclude<ModernAppMessageKey, 'wizardStepAnnouncement' | 'inlineEditWas'>) => text(lang, key);
  return {
    back: t('back'),
    subtitleMore: t('subtitleMore'),
    subtitleLess: t('subtitleLess'),
    noDataTitle: t('noDataTitle'),
    noDataDescription: t('noDataDescription'),
    noResultsTitle: t('noResultsTitle'),
    noResultsDescription: t('noResultsDescription'),
    errorTitle: t('errorTitle'),
    errorDescription: t('errorDescription'),
    noAccessTitle: t('noAccessTitle'),
    noAccessDescription: t('noAccessDescription'),
    notFoundTitle: t('notFoundTitle'),
    notFoundDescription: t('notFoundDescription'),
    routeErrorTitle: t('routeErrorTitle'),
    detailClose: t('detailClose'),
    toggleMobileMenu: t('toggleMobileMenu'),
    mobileBar: t('mobileBar'),
    mobileBarMenu: t('mobileBarMenu'),
    toggleSidebar: t('toggleSidebar'),
    skipToContent: t('skipToContent'),
    opensInNewTab: t('opensInNewTab'),
    pageLoading: t('pageLoading'),
    discardTitle: t('discardTitle'),
    discardMessage: t('discardMessage'),
    discardConfirm: t('discardConfirm'),
    discardCancel: t('discardCancel'),
    wizardBack: t('wizardBack'),
    wizardNext: t('wizardNext'),
    wizardStepAnnouncement: (index, total, label) => text(lang, 'wizardStepAnnouncement', { index, total, label }),
    decisionUndo: t('decisionUndo'),
    decisionChange: t('decisionChange'),
    inlineEditRevert: t('inlineEditRevert'),
    inlineEditWas: (value) => text(lang, 'inlineEditWas', { value }),
    commandFind: t('commandFind'),
    commandPlaceholder: t('commandPlaceholder'),
    commandScreens: t('commandScreens'),
    commandRecent: t('commandRecent'),
  };
}

/** The English defaults — for tests and reference. */
export function getDefaultLocale(): ModernAppLocaleStrings {
  return {
    ...(EN_TABLE as Omit<Record<ModernAppMessageKey, string>, 'wizardStepAnnouncement' | 'inlineEditWas'>),
    wizardStepAnnouncement: (index, total, label) => `Step ${index} of ${total}: ${label}`,
    inlineEditWas: (value) => `was ${value}`,
  };
}
