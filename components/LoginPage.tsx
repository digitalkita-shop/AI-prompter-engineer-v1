// src/components/LoginPage.tsx

import React, { useState } from 'react';
import { auth } from '../utils/firebase'; // Impor 'auth' dari file firebase.ts
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from "firebase/auth";

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true); // Untuk ganti antara mode Login dan Daftar
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        // Login berhasil, halaman akan refresh otomatis oleh App.tsx
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        // Daftar berhasil, kita bisa tampilkan pesan atau langsung login
        alert('Akun berhasil dibuat! Silakan login.');
        setIsLogin(true); // Arahkan ke mode login setelah daftar
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-center">
        {isLogin ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
      </h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 mt-1 border rounded-md"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 mt-1 border rounded-md"
            required
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Memproses...' : (isLogin ? 'Login' : 'Daftar')}
        </button>
      </form>

      <p className="text-sm text-center">
        {isLogin ? "Belum punya akun?" : "Sudah punya akun?"}
        <button onClick={() => setIsLogin(!isLogin)} className="ml-1 font-semibold text-blue-600 hover:underline">
          {isLogin ? 'Daftar di sini' : 'Login di sini'}
        </button>
      </p>
    </div>
  );
};

export default LoginPage;
