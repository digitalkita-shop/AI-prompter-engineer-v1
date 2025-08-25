
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PASSCODE } from '../constants';
import { setAuth } from '../utils/storage';
import Button from './common/Button';
import RotatingAds from './RotatingAds';
import Banner from './Banner';

const PasscodeGate: React.FC = () => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) return;
    if (passcode === PASSCODE) {
      setAuth(true);
      navigate('/briefing');
    } else {
      setError('Kata kunci salah');
      setPasscode('');
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto text-center flex flex-col items-center">
      <Banner />
      
      <div className="w-full max-w-md bg-white p-8 space-y-6 shadow-lg rounded-xl">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Akses Terbatas</h2>
          <p className="text-gray-500">Silakan masukkan password untuk melanjutkan.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={passcode}
            onChange={(e) => {
              setPasscode(e.target.value);
              if (error) setError('');
            }}
            placeholder="Masukkan password..."
            className="w-full px-4 py-3 text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
            autoFocus
          />
          {error && <p className="text-sm text-red-600 !mt-2">{error}</p>}
          <Button type="submit" className="w-full !py-3" disabled={!passcode.trim()}>
            Masuk
          </Button>
        </form>

        <p className="text-sm text-gray-500">
          Belum punya password?{' '}
          <a href="https://digitalkita.shop/" target="_blank" rel="noopener noreferrer" className="font-medium text-purple-600 hover:underline">
            Klik di sini
          </a>
        </p>
      </div>

      <div className="mt-8 text-center max-w-lg">
        <RotatingAds />
      </div>
    </div>
  );
};

export default PasscodeGate;