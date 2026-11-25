import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import '@iyulab/components/styles/tokens.css';
import '../../src/components/MasterDetailLayout.js';
import '../../src/layouts/SidebarLayout.js';
import type { MasterDetailLayout } from '../../src/components/MasterDetailLayout.js';
import type { SidebarLayout } from '../../src/layouts/SidebarLayout.js';
import type { SidebarLayoutConfig } from '../../src/layouts/SidebarLayout.types';

/**
 * Chromium 90–124 의 `CustomStateSet` 은 `--` 로 시작하지 않는 이름을 `SyntaxError` 로 거부한다. 그런 엔진을 이 창에서
 * 흉내 낸다 — `add`/`delete` 가 접두 없는 이름에 던지게 고친다(지금 Chromium 은 접두 있는 이름도 같은 집합에 담으므로
 * «`--이름` 이 섰는가» 를 `:state(--이름)` 으로 읽는다). 두 레이아웃이 `detail` · `overlay` 를 실을 때 던지던 예외를 지킨다.
 */
describe('layout states on an engine that only takes `--`-prefixed names (Chromium 90–124)', () => {
  const originalAdd = CustomStateSet.prototype.add;
  const originalDelete = CustomStateSet.prototype.delete;
  let errors: unknown[] = [];
  const onError = (e: ErrorEvent) => { errors.push(e.error ?? e.message); e.preventDefault(); };

  function reject(name: unknown): void {
    if (typeof name === 'string' && !name.startsWith('--')) {
      throw new DOMException(`Failed to execute 'add' on 'CustomStateSet': The specified value '${name}' must start with '--'.`, 'SyntaxError');
    }
  }

  beforeEach(() => {
    document.body.innerHTML = '';
    errors = [];
    window.addEventListener('error', onError);
    CustomStateSet.prototype.add = function (this: CustomStateSet, value: string) { reject(value); return originalAdd.call(this, value); };
    CustomStateSet.prototype.delete = function (this: CustomStateSet, value: string) { reject(value); return originalDelete.call(this, value); };
  });

  afterEach(() => {
    CustomStateSet.prototype.add = originalAdd;
    CustomStateSet.prototype.delete = originalDelete;
    window.removeEventListener('error', onError);
  });

  const frames = async (n = 3) => {
    for (let i = 0; i < n; i++) await new Promise(r => requestAnimationFrame(() => r(null)));
  };

  it('u-master-detail-layout publishes `detail` while its detail slot has content', async () => {
    document.body.innerHTML = '<u-master-detail-layout><div>list</div><div slot="detail">record</div></u-master-detail-layout>';
    const el = document.body.querySelector('u-master-detail-layout') as MasterDetailLayout;
    await el.updateComplete;
    await frames();
    await el.updateComplete;
    expect(errors).toEqual([]);
    expect(el.matches(':state(--detail)')).toBe(true);

    el.querySelector('[slot="detail"]')!.remove();
    await frames();
    await el.updateComplete;
    expect(errors).toEqual([]);
    expect(el.matches(':state(--detail)')).toBe(false);
  });

  it('u-sidebar-layout publishes `overlay` while its overlay slot has content', async () => {
    const el = document.createElement('u-sidebar-layout') as SidebarLayout;
    el.config = { type: 'sidebar', title: 'App', main: [{ type: 'link', label: 'Home', href: '/' }] } as SidebarLayoutConfig;
    el.innerHTML = '<div>route content</div><div slot="overlay">covering page</div>';
    document.body.appendChild(el);
    await el.updateComplete;
    await frames();
    await el.updateComplete;
    expect(errors).toEqual([]);
    expect(el.matches(':state(--overlay)')).toBe(true);

    el.querySelector('[slot="overlay"]')!.remove();
    await frames();
    await el.updateComplete;
    expect(errors).toEqual([]);
    expect(el.matches(':state(--overlay)')).toBe(false);
  });
});
