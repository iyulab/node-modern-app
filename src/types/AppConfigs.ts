import type { InitOptions, Module, Newable, NewableModule } from "i18next";
import type { RouteConfig, FallbackRouteConfig, RouteContext, RouteLeaveContext } from "@iyulab/router";
import type { ThemeInitOptions } from "@iyulab/components/dist/utilities/Theme.js";
import type { SidebarLayoutConfig } from "../layouts/SidebarLayout.types";
import type { AuthGateConfig } from "./AuthConfig";
import type { CommandsConfig } from "../internals/commands";

/** 
 * i18next의 초기화 옵션과 플러그인 배열을 포함한 다국어 설정 
 */
export type I18nInitOptions = InitOptions & {
  /** 
   * i18next 플러그인 배열
   * @description i18next.use() 메서드에 전달되는 플러그인들의 배열입니다.
   */
  plugins?: (Module | NewableModule<Module> | Newable<Module>)[];
};

/** 
 * 어플리케이션 레이아웃 설정 
 */
export type LayoutConfig = (SidebarLayoutConfig) & {
  /**
   * 반응형 레이아웃 디자인을 위한 화면 크기의 브레이크포인트 설정 
   * @description 태블릿과 데스크탑의 최소 픽셀 너비를 차례로 지정합니다.
   * @default [768, 1024]
   */
  breakpoints?: [number, number];
}

/** 
 * 전체 애플리케이션 설정
 */
export interface AppConfig {
  /** 
   * 현재 애플리케이션의 기본 라우팅 경로 설정 
   * @default '/'
   */
  basepath?: string;

  /**
   * 라우트를 주소의 어디에서 읽는가 — `@iyulab/router` 의 `mode` 로 그대로 전달된다.
   * - `'history'`: 경로(`/app/orders/7`). 서버가 앱의 모든 경로에 같은 문서를 돌려줘야 새로고침·딥링크가 동작한다.
   * - `'hash'`: `#` 뒤(`/app/#/orders/7`). 정적 호스팅에서 서버 설정 없이 딥링크가 동작한다.
   * - `'memory'`: 라우터 안에만. 페이지의 주소 · 기록을 건드리지 않는다 — 셸까지 띄우는 시험용. 시작 주소는 `initialPath`.
   * @default 'history'
   */
  routerMode?: 'history' | 'hash' | 'memory';

  /**
   * `routerMode: 'memory'` 의 시작 주소. 다른 모드에서는 쓰지 않는다.
   * @default basepath 의 루트
   */
  initialPath?: string;

  /**
   * 현재 애플리케이션의 기본 아이콘 경로 설정
   * @default '/assets/icons/'
   */
  iconBasepath?: string;
  
  /**
   * 클라이언트 사이드 라우팅을 위한 설정 배열
   */
  routes?: RouteConfig[];

  /**
   * 라우팅 실패 시 대체 컨텐츠 설정
   * - 주지 않으면 `<u-empty-state>` 로 그린다 — 403(가드 거부) `no-access` · 404 `not-found` ·
   *   그 밖 `error`(오류 메시지가 설명). 주면 이것이 그대로 쓰인다.
   */
  fallback?: FallbackRouteConfig;

  /**
   * 모든 라우트 전환 전에 호출되는 전역 인증/권한 가드입니다.
   * - `string` 반환: 해당 경로로 redirect
   * - `false` 반환: 네비게이션 취소(403)
   * - `true`/무반환: 통과
   * @example
   * ```typescript
   * app.load({
   *   enter: (ctx) => isAuthenticated() || `/login?returnTo=${encodeURIComponent(ctx.pathname)}`,
   *   routes: [
   *     { path: '/login', render: () => html`<login-page></login-page>` },
   *     // ...
   *   ],
   * });
   * ```
   */
  enter?: (ctx: RouteContext) => Promise<string | boolean> | string | boolean;

  /**
   * 모든 라우트 전환 전에, 지금 화면을 떠나기 전에 호출되는 글로벌 leave 함수입니다(`@iyulab/router` 의 `RouterConfig.leave`).
   * - `false` 반환: 이동 취소(화면과 주소가 그대로)
   * - `true`/무반환: 통과
   *
   * 저장 안 한 변경은 이것 없이 막힌다 — 화면이 `trackUnsavedChanges(isDirty)`(Lit `UnsavedChangesController` · React
   * `useUnsavedChanges`)로 판정을 등록하면 셸이 이 함수 다음에 «변경을 버릴까요?» 를 묻고, 문서 이탈(새로 고침 · 탭 닫기)에는
   * 브라우저 확인을 건다. 이 함수는 그 밖의 «떠나도 되는가» 판정의 자리다.
   */
  leave?: (ctx: RouteLeaveContext) => Promise<boolean> | boolean;

  /**
   * 초기 로드 시 현재 URL로 라우팅을 자동으로 수행할지 여부를 설정합니다.
   * @default true
   */
  initialLoad?: boolean;

  /**
   * `a` 태그 클릭 시 클라이언트 라우팅을 수행할지 여부를 설정합니다.
   * @default true
   */
  useIntercept?: boolean;

  /**
   * 뒤로·앞으로 가기와 새로 고침으로 돌아온 화면을 보던 자리로 되돌린다(라우터의 `scrollRestoration` — 셸의 본문 상자를 굴린다).
   * 새 이동은 맨 위로. 레이아웃의 `scrollBehavior` 를 주면 그 훅이 스크롤을 맡고 이것은 꺼진다.
   * @default true
   */
  scrollRestoration?: boolean;

  /**
   * 애플리케이션이 렌더링될 루트 HTML 요소
   * @default document.body
   */
  root?: Element;

  /**
   * 애플리케이션을 구성하기 위한 레이아웃 설정
   * 
   * @description 현재는 사이드바 레이아웃만 지원합니다.
   */
  layout: LayoutConfig;

  /**
   * 애플리케이션의 스타일 테마 설정
   */
  theme?: ThemeInitOptions;

  /**
   * i18next의 InitOptions와 플러그인 배열을 포함합니다. i18next를 사용하지 않는 경우 이 설정은 생략할 수 있습니다.
   * @see 설정에 대한 자세한 내용은 {@link https://www.i18next.com/overview/configuration-options} 참조하십시오.
   */
  i18n?: I18nInitOptions;

  /**
   * 부팅 인증 게이트(선택). 지정하면 앱 셸을 만들기 전에 `me()` 의 답(`AuthSession`)으로 세션을 판정하여
   * `authenticated` 면 셸 로드, `anonymous` 면 `renderLogin` 으로 로그인 UI, `unknown`(또는 `me()` 가 던짐)이면
   * `renderUnavailable` 을 그린다.
   * @see AuthGateConfig
   * @example
   * ```typescript
   * app.load({
   *   layout: { type: 'sidebar', ... },
   *   auth: {
   *     me: () => authClient.fetchMe(),                 // @iyulab/enterprise createAuthClient — SessionState 그대로
   *     renderLogin: ({ root, onSuccess }) => renderLoginPage(root, onSuccess),
   *     renderUnavailable: ({ root, retry }) => renderOfflinePage(root, retry),
   *     onAuthenticated: (user) => setPermissions((user as User).Permissions),
   *   },
   *   routes: [ ... ],
   * });
   * ```
   */
  auth?: AuthGateConfig;

  /**
   * 명령 팔레트(찾기 · Ctrl/⌘ K) — 주면 켜진다. 사이드바 맨 위에 «찾기» 버튼이 서고, 단축키(기본 `mod+k`)로도 연다.
   * 화면 항목은 사이드바 선언(권한 필터 뒤)에서 나오고, 앱은 도메인 출처만 `sources` 로 넣는다. 고른 항목은 `run` 이 있으면
   * 그것을, 없으면 `href` 로 `app.navigate` 한다.
   * @example
   * ```typescript
   * app.load({
   *   layout: { type: 'sidebar', main: [ ... ] },
   *   commands: {
   *     recent: true,
   *     sources: [{ id: 'orders', label: 'Orders', search: (q, { signal }) => findOrders(q, signal) }],
   *   },
   * });
   * ```
   */
  commands?: CommandsConfig;
}