import { usePendingRoute } from '@/hooks/use-pending-route';
import { usePathname } from '@/hooks/use-current-pathname';

import SidebarLink from './nav-link';
import { memo } from 'react';

import { sortedRouteEntries } from '@/lib/shared/routes';

function Sidebar() {
  const pendingRoute = usePendingRoute();
  const cleanedPath = usePathname();

  return (
    <ul>
      {
        sortedRouteEntries.map(([pathname, route]) => {
          const isPending = pendingRoute === pathname;
          const isActive = cleanedPath === pathname;

          return (
            <SidebarLink
              pathname={pathname}
              key={pathname}
              isActive={isActive}
              isPending={isPending}
              title={route.title}
            />
          );
        })
      }
    </ul>
  );
}

export default memo(Sidebar);
