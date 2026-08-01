# Fix: Auth-gate protected features when user is logged out

## Status Tracking

- [x] **Step 1**: LeftSidebar.tsx - Gate protected nav links behind auth
- [x] **Step 2**: RightSidebar.tsx - Show login prompt when not authenticated
- [x] **Step 3**: Navigation.tsx - Gate protected pages in mobile menu by auth state
- [x] **Step 4**: FavoritesPage.tsx - Add login gate
- [x] **Step 5**: ProgressPage.tsx - Add login gate
- [x] **Step 6**: StatsPage.tsx - Add login gate
- [x] **Step 7**: AchievementsPage.tsx - Add login gate
- [x] **Step 8**: SettingsPage.tsx - Add login gate

## Summary of Changes

### Components:
- **LeftSidebar.tsx**: Split nav links into `publicNavLinks` (首页, 题库, 搜索, 随机挑战, 挑战模式) and `protectedNavLinks` (收藏, 学习进度, 统计, 成就, API文档, API导出, 设置, 管理). Protected section rendered only when user is authenticated.
- **RightSidebar.tsx**: Added auth check - shows login prompt when user is not authenticated instead of progress/stats/achievements data.
- **Navigation.tsx**: Split mobile nav links into public and protected lists. Protected items only visible when user is logged in.

### Pages with login gates:
- **FavoritesPage.tsx**: Added `useAuth` check; shows login prompt when not authenticated
- **ProgressPage.tsx**: Added `useAuth` check; shows login prompt when not authenticated  
- **StatsPage.tsx**: Added `useAuth` check; shows login prompt when not authenticated
- **AchievementsPage.tsx**: Added `useAuth` check; shows login prompt when not authenticated
- **SettingsPage.tsx**: Added `useAuth` check; shows login prompt when not authenticated

