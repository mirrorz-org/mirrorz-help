import _routesJson from '@/routes.json';
import type { RoutesJson } from '@/types/routes-json';

const routesJson = _routesJson as RoutesJson;

const latinCollator = new Intl.Collator('en', {
  sensitivity: 'base',
  numeric: true
});

const zhCollator = new Intl.Collator('zh-Hans-CN', {
  sensitivity: 'base',
  numeric: true
});

const TRAILING_REPO_SUFFIX = /\s*软件仓库$/;

function isAsciiStart(s: string) {
  const codePoint = s.codePointAt(0);
  return codePoint !== undefined && codePoint < 0x80;
}

function getSortKey(title: string) {
  return title.replace(TRAILING_REPO_SUFFIX, '');
}

function compareDisplayTitle(titleA: string, titleB: string): number {
  const keyA = getSortKey(titleA);
  const keyB = getSortKey(titleB);

  const aAscii = isAsciiStart(keyA);
  const bAscii = isAsciiStart(keyB);
  if (aAscii !== bAscii) return aAscii ? -1 : 1;

  const collator = aAscii ? latinCollator : zhCollator;
  return collator.compare(keyA, keyB) || collator.compare(titleA, titleB);
}

export const sortedRouteEntries: ReadonlyArray<readonly [pathname: string, route: RoutesJson[string]]> =
  Object.entries(routesJson).sort(([pathA, routeA], [pathB, routeB]) => (
    compareDisplayTitle(routeA.title, routeB.title)
    || latinCollator.compare(pathA, pathB)
  ));
