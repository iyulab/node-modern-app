import type { SidebarLinkConfig } from '../components/SidebarLink';
import type { SidebarItem } from './SidebarLayout.types';

/** 막대의 칸 수 상한 — 320px 에서 한 칸이 64px 이다. 메뉴 단추도 한 칸이다. */
const MAX_CELLS = 5;

export interface MobileBarPlan {
  /** 막대에 서는 링크(메뉴 순서). 비었으면 막대를 그리지 않는다. */
  links: SidebarLinkConfig[];
  /** 메뉴에 막대 밖의 것이 있는가 — 참이면 마지막 칸이 패널을 여는 단추다. */
  menu: boolean;
  /** 고른 링크 중 자리가 없어 패널에만 있는 것의 수. */
  dropped: number;
}

interface FoundLink {
  link: SidebarLinkConfig;
  inGroup: boolean;
}

function collectLinks(items: readonly SidebarItem[], inGroup = false): FoundLink[] {
  const found: FoundLink[] = [];
  for (const item of items) {
    if (!item) continue;
    if (item.type === 'link') found.push({ link: item, inGroup });
    else if (item.type === 'section' || item.type === 'group') {
      found.push(...collectLinks(item.items as SidebarItem[], inGroup || item.type === 'group'));
    }
  }
  return found;
}

/** 막대에 서지 않은 링크들(주소마다 하나) — 메뉴 칸이 그 건수를 대신 보인다. */
export function hiddenLinks(items: readonly SidebarItem[], shown: readonly SidebarLinkConfig[]): SidebarLinkConfig[] {
  const seen = new Set(shown.map((link) => link.href));
  return collectLinks(items).map(({ link }) => link).filter((link) => !seen.has(link.href) && seen.add(link.href));
}

/** 화면 안에서 이동하는 링크인가 — 새 탭 · 다른 문서로 가는 링크는 저절로 막대에 서지 않는다. */
function staysInApp(link: SidebarLinkConfig): boolean {
  return link.target !== '_blank' && link.navigate !== 'document' && !/^[a-z][a-z\d+.-]*:/i.test(link.href);
}

/** 이 목록의 모든 것이 `shown` 링크뿐인가 — 하나라도 다른 것이 있으면 패널로 가는 길이 필요하다. */
function coveredBy(items: readonly SidebarItem[], shown: ReadonlySet<SidebarLinkConfig>): boolean {
  return items.every((item) => {
    if (!item) return true;
    if (item.type === 'link') return shown.has(item);
    if (item.type === 'section' || item.type === 'group') return coveredBy(item.items as SidebarItem[], shown);
    return false;
  });
}

/**
 * 휴대폰 폭의 하단 막대에 무엇이 서는가. 입력은 권한 필터를 지난 메뉴다.
 *
 * - 링크가 하나라도 `mobileBar` 를 켰으면 그것들만(묶음 안이어도), 아니면 메뉴 순서로 앞의 링크들이 선다
 *   (접히는 묶음 안 · 앱 밖으로 가는 링크 · `mobileBar: false` 는 빼고).
 * - 메뉴 전부가 막대에 서면 메뉴 단추 없이 다섯까지, 아니면 링크 넷 + 메뉴 단추.
 * - 둘보다 적으면 막대가 없다 — 갈 곳이 하나면 고를 것이 없다.
 */
export function planMobileBar(main: readonly SidebarItem[], footer: readonly SidebarItem[]): MobileBarPlan {
  const all = [...main, ...footer];
  const found = collectLinks(all);
  const chosen = found.filter(({ link }) => link.mobileBar);
  const candidates = chosen.length > 0
    ? chosen.map(({ link }) => link)
    : collectLinks(main)
        .filter(({ link, inGroup }) => !inGroup && link.mobileBar !== false && staysInApp(link))
        .map(({ link }) => link);

  if (candidates.length < 2) return { links: [], menu: true, dropped: 0 };

  const whole = candidates.slice(0, MAX_CELLS);
  if (coveredBy(all, new Set(whole))) return { links: whole, menu: false, dropped: 0 };

  const links = candidates.slice(0, MAX_CELLS - 1);
  return { links, menu: true, dropped: chosen.length > 0 ? candidates.length - links.length : 0 };
}
