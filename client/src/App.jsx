import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider, useLang } from './context/LanguageContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/ui/ProtectedRoute';

// Pages
import Home from './pages/Home';
import SignIn from './pages/SignIn';
import Register from './pages/Register';
import Learn from './pages/Learn';
import LessonView from './pages/LessonView';
import RelationshipCheck from './pages/RelationshipCheck';
import HerVoice from './pages/HerVoice';
import ParentChild from './pages/ParentChild';
import SafetyToolkit from './pages/SafetyToolkit';
import GetHelp from './pages/GetHelp';
import Profile from './pages/Profile';

function NotFound() {
  const { t } = useLang();
  return (
    <div style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{ fontSize: 64 }}>🌸</div>
      <h2 style={{ margin: '16px 0 8px', fontSize: 24, fontWeight: 800 }}>{t('pageNotFound')}</h2>
      <p style={{ color: 'var(--gray-500)', marginBottom: 24 }}>{t('pageNotFoundDesc')}</p>
      <Link to="/" className="btn-primary">{t('goHome')}</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <LanguageProvider>
        <AuthProvider>
          <div className="app-shell">
            <Navbar />
            <Routes>
              {/* Public routes: Home, Learn, and account creation/sign-in */}
              <Route path="/" element={<Home />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/register" element={<Register />} />
              <Route path="/signup" element={<Register />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/learn/topics/:topicId" element={<Learn />} />
              <Route path="/learn/lessons/:lessonId" element={<LessonView />} />
              <Route path="/relationship-check" element={
                <ProtectedRoute><RelationshipCheck /></ProtectedRoute>
              } />
              <Route path="/hervoice" element={
                <ProtectedRoute><HerVoice /></ProtectedRoute>
              } />
              <Route path="/parent-child" element={
                <ProtectedRoute><ParentChild /></ProtectedRoute>
              } />
              <Route path="/safety-toolkit" element={
                <ProtectedRoute><SafetyToolkit /></ProtectedRoute>
              } />
              <Route path="/get-help" element={
                <ProtectedRoute><GetHelp /></ProtectedRoute>
              } />

              {/* Account-required routes */}
              <Route path="/profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
              } />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </div>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
