import { Command, defaultFilter } from 'cmdk';
import { memo, startTransition, useCallback, useMemo, useState } from 'react';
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

function SearchCommandKContent({ onSelect }: { onSelect: (pathname: string) => void }) {
  const [search, setSearch] = useState('');

  const filteredRoutes = useMemo(() => {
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
  }, [search]);

  return (
    <>
      <Command.Input
        {...stylex.props(styles.input)}
        placeholder="Search documentation"
        value={search}
        onValueChange={setSearch}
        autoFocus
      />

      <Command.List {...stylex.props(styles.list)}>
        {/* {isLoading && <Command.Loading>Hang on…</Command.Loading>} */}

        <Command.Empty {...stylex.props(styles.empty)}>No results found.</Command.Empty>
        {
          filteredRoutes.map(([href, route]) => (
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
    </>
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

  return (
    <Command.Dialog
      {...stylex.props(styles.root)}
      open={open}
      onOpenChange={setOpen}
      shouldFilter={false}
    >
      <SearchCommandKContent onSelect={handleSelect} />
    </Command.Dialog>
  );
}

export default memo(SearchCommandK);
