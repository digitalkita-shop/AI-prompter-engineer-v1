// App.tsx (Versi Baru)

import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth } from './utils/firebase'; // Impor dari file firebase.ts
import { onAuthStateChanged, User } from 'firebase/auth';

// Impor komponen-komponenmu
import Workspace from './components/Workspace';
import Banner from './components/Banner';
import Footer from './components/Footer';
import TopicBriefing from './components/TopicBriefing';
import ImageResult from './components/ImageResult';
import RotatingAds from './components/RotatingAds';
import LoginPage from './components/LoginPage'; // Impor halaman login baru kita

// --- Helper Components ---

// Layout untuk halaman-halaman setelah login
const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Banner />
      <main className="flex-grow">{children}</main>
      <div className="w-full max-w-3xl mx-auto px-4">
        <div className="text-center py-4">
          <RotatingAds />
        </div>
        <hr className="border-gray-200" />
      </div>
      <Footer />
    </div>
  );
};

// Komponen "Satpam" untuk melindungi rute
const ProtectedRoute: React.FC<{ user: User | null; children: JSX.Element }> = ({ user, children }) => {
  if (!user) {
    return <Navigate to="/" replace />;
  }
  return children;
};


// --- Komponen Utama Aplikasi ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Ini adalah "Pendengar" status login dari Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Membersihkan listener saat komponen tidak lagi digunakan
    return () => unsubscribe();
  }, []);

  // Tampilkan loading screen saat masih memeriksa status login
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Memuat...</div>;
  }

  return (
    <div className="min-h-screen bg-white text-gray-800">
      <HashRouter>
        <Routes>
          {/* Halaman Awal: Jika sudah login, lempar ke workspace. Jika belum, tampilkan LoginPage */}
          <Route 
            path="/" 
            element={
              user ? <Navigate to="/workspace" /> : 
              <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
                <LoginPage />
              </div>
            } 
          />
          
          {/* Rute-rute yang Dilindungi Satpam */}
          <Route 
            path="/briefing" 
            element={
              <ProtectedRoute user={user}>
                <Layout><TopicBriefing /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/workspace" 
            element={
              <ProtectedRoute user={user}>
                <Layout><Workspace /></Layout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/result" 
            element={
              <ProtectedRoute user={user}>
                <Layout><ImageResult /></Layout>
              </ProtectedRoute>
            } 
          />

          {/* Jika halaman tidak ditemukan, lempar kembali ke halaman awal */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </div>
  );
};

export default App;
