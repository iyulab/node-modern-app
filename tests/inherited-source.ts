import { existsSync, readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';

/**
 * 요소가 `@iyulab/components` 의 클래스를 상속하면(`u-side-panel` = `UDrawer`) 그 상속 사슬의 소스 — 공개 속성 · part 는
 * 기반 클래스에 산다. 상속하지 않으면 `null`. 형제 소스가 없는 단독 클론이면 빈 배열(판정하지 않는다).
 */
export function componentsBaseSources(src: string, packageRoot: string): string[] | null {
  const base = /\bextends\s+(\w+)/.exec(src)?.[1];
  if (!base) return null;
  const key = new RegExp(`import\\s*\\{[^}]*\\b${base}\\b[^}]*\\}\\s*from\\s*'@iyulab/components/([^']+)'`).exec(src)?.[1];
  if (!key) return null;
  // workspace-only: 형제 소스를 읽는다 — 단독 클론에는 없고, 그때는 빈 배열로 판정을 건너뛴다.
  const siblingRoot = resolve(packageRoot, '..', 'components');
  if (!existsSync(join(siblingRoot, 'package.json'))) return [];
  const file = definingFile(siblingRoot, key, base);
  const out: string[] = [];
  let current = file;
  while (current && existsSync(current)) {
    const text = readFileSync(current, 'utf-8');
    out.push(text);
    const parent = /\bextends\s+(\w+)/.exec(text)?.[1];
    const rel = parent && new RegExp(`import\\s*\\{[^}]*\\b${parent}\\b[^}]*\\}\\s*from\\s*'(\\.{1,2}/[^']+?)\\.js'`).exec(text)?.[1];
    if (!rel) break;
    current = join(dirname(current), `${rel}.ts`);
  }
  return out;
}

/** 서브패스 키 → 그 패키지 `exports` 의 대상 소스. 대상이 다시 내보내기만 하는 모듈(`./base`)이면 `name` 을 정의한 모듈. */
function definingFile(pkgRoot: string, key: string, name: string): string | undefined {
  const exportsMap = JSON.parse(readFileSync(join(pkgRoot, 'package.json'), 'utf-8')).exports as Record<string, unknown>;
  const target = exportsMap[`./${key}`];
  if (typeof target !== 'string' || !target.startsWith('./src/')) return undefined;
  const file = join(pkgRoot, target.replace(/\.js$/, '.ts'));
  const text = readFileSync(file, 'utf-8');
  if (new RegExp(`\\bclass\\s+${name}\\b`).test(text)) return file;
  for (const m of text.matchAll(/^export \* from '(\.{1,2}\/[^']+?)(\.js)?';/gm)) {
    const candidate = join(dirname(file), `${m[1]}.ts`);
    if (existsSync(candidate) && new RegExp(`\\bclass\\s+${name}\\b`).test(readFileSync(candidate, 'utf-8'))) return candidate;
  }
  return file;
}
