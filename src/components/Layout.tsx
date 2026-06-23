import { type ReactNode } from 'react';
import { Navigation } from './Navigation';
import { LeftSidebar } from './LeftSidebar';
import { RightSidebar } from './RightSidebar';

interface LayoutProps {
  children: ReactNode;
  showSidebars?: boolean;
}

export function Layout({ children, showSidebars = true }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Navigation />

      <div className="flex pt-16">
        {showSidebars && (
          <aside
            className="hidden lg:block w-64 fixed left-0 top-16 bottom-0 overflow-y-auto
                       border-r border-gray-200 dark:border-gray-700
                       bg-white dark:bg-gray-800 z-20"
          >
            <LeftSidebar />
          </aside>
        )}

        <main
          className={`flex-1 min-h-[calc(100vh-4rem)] relative z-10 ${
            showSidebars ? 'lg:ml-64 lg:mr-72' : ''
          }`}
        >
          {/* Extra bottom padding on mobile for bottom nav */}
          <div className="p-4 sm:p-6 pb-24 lg:pb-6">{children}</div>
        </main>

        {showSidebars && (
          <aside
            className="hidden lg:block w-72 fixed right-0 top-16 bottom-0 overflow-y-auto
                       border-l border-gray-200 dark:border-gray-700
                       bg-white dark:bg-gray-800 z-20"
          >
            <RightSidebar />
          </aside>
        )}
      </div>
    </div>
  );
}
