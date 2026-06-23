import { HashRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { SearchProvider } from './context/SearchContext';
import { HomePage } from './pages/HomePage';
import { PacksPage } from './pages/PacksPage';
import { PackDetailPage } from './pages/PackDetailPage';
import { RiddleDetailPage } from './pages/RiddleDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { ProgressPage } from './pages/ProgressPage';
import { AdminPage } from './pages/AdminPage';
import { CategoryPage } from './pages/CategoryPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProgressProvider>
          <SearchProvider>
            <HashRouter>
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
              </Routes>
            </HashRouter>
          </SearchProvider>
        </ProgressProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
