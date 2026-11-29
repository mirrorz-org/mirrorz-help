import { Command, defaultFilter } from 'cmdk';
import { memo, startTransition, useCallback, useRef, useState } from 'react';
import { useLayoutEffect } from 'foxact/use-isomorphic-layout-effect';
import { useSearchOpen, useSetSearchOpen } from '@/contexts/search';
import * as stylex from '@stylexjs/stylex';

import { sortedRouteEntries } from '@/lib/shared/routes';

// import cmdkStyles from './cmdk.module.sass';
// import { clsx } from 'clsx';
import { useRouter } from 'next/router';

const styles = stylex.create({
  root: {
    maxWidth: '640px',
    width: '100%',
    overflow: 'hidden',
    padding: 0
  },
  input: {
    borderStyle: 'none',
    width: '100%',
    fontSize: '18px',
    padding: '20px',
    outline: 'none',
    backgroundColor: 'var(--bg-wash)',
    color: 'var(--text-primary)',
    borderBottomWidth: '1px',
    borderBottomStyle: 'solid',
    borderBottomColor: 'var(--border-secondary)',
    borderRadius: '0',
    margin: '0',
    '::placeholder': {
      color: 'var(--text-shallow)'
    }
  },
  item: {
    contentVisibility: 'auto',
    cursor: 'pointer',
    fontSize: 15,
    display: 'flex',
    alignItems: 'center',
    paddingBlock: '14px',
    paddingInline: '20px',
    color: 'var(--text-primary)',
    userSelect: 'none',
    willChange: 'background-color, color',
    transitionProperty: 'none',
    transitionDuration: '150ms',
    transitionTimingFunction: 'ease',
    position: 'relative',
    gap: '12px'
  },
  list: {
    height: {
      '@media (min-width: 640px)': 'var(--cmdk-list-height)'
    },
    maxHeight: {
      default: '400px',
      '@media (min-width: 640px)': '650px'
    },
    overflow: 'auto',
    overscrollBehaviorX: 'contain',
    overscrollBehaviorY: 'contain',
    transitionDuration: '100ms',
    transitionTimingFunction: 'ease',
    transitionProperty: 'height'
  },
  empty: {
    fontSize: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '64px',
    whiteSpace: 'pre-wrap',
    color: 'var(--text-secondary)'
  }
});

function filterRoutes(search: string) {
  if (!search) return sortedRouteEntries;
  const scored: Array<readonly [typeof sortedRouteEntries[number], number]> = [];
  for (const entry of sortedRouteEntries) {
    const score = defaultFilter(entry[0], search, [entry[1].title]);
    if (score > 0) {
      scored.push([entry, score]);
    }
  }
  scored.sort((a, b) => b[1] - a[1]);
  return scored.map(([entry]) => entry);
}

function SearchCommandKDialog({
  onOpenChange,
  onSelect
}: {
  onOpenChange: (open: boolean) => void,
  onSelect: (pathname: string) => void
}) {
  const [searchState, setSearchState] = useState(() => ({
    search: '',
    routes: sortedRouteEntries,
    value: sortedRouteEntries[0]?.[0] ?? ''
  }));
  const listRef = useRef<HTMLDivElement>(null);

  const handleSearchChange = useCallback((nextSearch: string) => {
    const nextRoutes = filterRoutes(nextSearch);
    setSearchState({
      search: nextSearch,
      routes: nextRoutes,
      value: nextRoutes[0]?.[0] ?? ''
    });
  }, []);

  const handleValueChange = useCallback((nextValue: string) => {
    setSearchState(prev => (prev.value === nextValue ? prev : { ...prev, value: nextValue }));
  }, []);

  useLayoutEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [searchState.search]);

  return (
    <Command.Dialog
      {...stylex.props(styles.root)}
      open
      onOpenChange={onOpenChange}
      shouldFilter={false}
      value={searchState.value}
      onValueChange={handleValueChange}
    >
      <Command.Input
        {...stylex.props(styles.input)}
        placeholder="Search documentation"
        value={searchState.search}
        onValueChange={handleSearchChange}
        autoFocus
      />

      <Command.List ref={listRef} {...stylex.props(styles.list)}>
        {/* {isLoading && <Command.Loading>Hang on…</Command.Loading>} */}

        <Command.Empty {...stylex.props(styles.empty)}>No results found.</Command.Empty>
        {
          searchState.routes.map(([href, route]) => (
            <Command.Item
              value={href}
              key={href}
              {...stylex.props(styles.item)}
              onSelect={onSelect}
            >
              {route.title}
            </Command.Item>
          ))
        }
      </Command.List>
    </Command.Dialog>
  );
}

// TODO: We can replace it with full-text search in the future
function SearchCommandK() {
  const open = useSearchOpen();
  const setOpen = useSetSearchOpen();

  const router = useRouter();
  const handleSelect = useCallback((pathname: string) => {
    if (pathname) {
      startTransition(() => {
        router.push({
          pathname,
          query: router.query.mirror ? { mirror: router.query.mirror || null } : undefined
        });
        setOpen(false);
      });
    }
  }, [router, setOpen]);

  if (!open) return null;

  return (
    <SearchCommandKDialog
      onOpenChange={setOpen}
      onSelect={handleSelect}
    />
  );
}

export default memo(SearchCommandK);
