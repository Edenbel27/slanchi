import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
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

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <div className="app-shell">
            <Navbar />
            <Routes>
              {/* Public routes (SRS FR-0.3: Learn accessible without account) */}
              <Route path="/" element={<Home />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/register" element={<Register />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/learn/topics/:topicId" element={<Learn />} />
              <Route path="/learn/lessons/:lessonId" element={<LessonView />} />

              {/* Protected routes (SRS FR-0.2: 5 protected areas) */}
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
              <Route path="/profile" element={
                <ProtectedRoute><Profile /></ProtectedRoute>
              } />

              {/* 404 */}
              <Route path="*" element={
                <div style={{ textAlign: 'center', padding: '80px 20px' }}>
                  <div style={{ fontSize: 64 }}>🌸</div>
                  <h2 style={{ margin: '16px 0 8px', fontSize: 24, fontWeight: 800 }}>Page not found</h2>
                  <p style={{ color: 'var(--gray-500)', marginBottom: 24 }}>The page you are looking for does not exist.</p>
                  <a href="/" className="btn-primary">Go Home</a>
                </div>
              } />
            </Routes>
          </div>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
