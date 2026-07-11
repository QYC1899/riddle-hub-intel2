import { HashRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { SearchProvider } from './context/SearchContext';
import { StatsProvider } from './context/StatsContext';
import { AchievementsProvider } from './context/AchievementsContext';
import { HomePage } from './pages/HomePage';
import { PacksPage } from './pages/PacksPage';
import { PackDetailPage } from './pages/PackDetailPage';
import { RiddleDetailPage } from './pages/RiddleDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { ProgressPage } from './pages/ProgressPage';
import { AdminPage } from './pages/AdminPage';
import { CategoryPage } from './pages/CategoryPage';
import { SearchPage } from './pages/SearchPage';
import { RandomChallengePage } from './pages/RandomChallengePage';
import { QuizPage } from './pages/QuizPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { StatsPage } from './pages/StatsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ApiDocsPage } from './pages/ApiDocsPage';
import { ApiExportPage } from './pages/ApiExportPage';
import { AchievementToast } from './components/AchievementToast';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProgressProvider>
          <StatsProvider>
            <AchievementsProvider>
              <SearchProvider>
                <HashRouter>
                  <AchievementToast />
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/packs" element={<PacksPage />} />
                    <Route path="/pack/:packId" element={<PackDetailPage />} />
                    <Route path="/riddle/:riddleId" element={<RiddleDetailPage />} />
                    <Route path="/category/:category" element={<CategoryPage mode="category" />} />
                    <Route path="/tag/:tag" element={<CategoryPage mode="tag" />} />
                    <Route path="/favorites" element={<FavoritesPage />} />
                    <Route path="/progress" element={<ProgressPage />} />
                    <Route path="/admin" element={<AdminPage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/random" element={<RandomChallengePage />} />
                    <Route path="/quiz" element={<QuizPage />} />
                    <Route path="/achievements" element={<AchievementsPage />} />
                    <Route path="/stats" element={<StatsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    <Route path="/api-docs" element={<ApiDocsPage />} />
                    <Route path="/api-export" element={<ApiExportPage />} />
                  </Routes>
                </HashRouter>
              </SearchProvider>
            </AchievementsProvider>
          </StatsProvider>
        </ProgressProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
