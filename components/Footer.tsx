
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="w-full py-6 text-center">
      <div className="max-w-3xl mx-auto px-4 space-y-2 text-xs text-gray-500">
        <p>
          <span>Versi 2.2.0</span>
          <span className="mx-2" aria-hidden="true">•</span>
          <span>© 2025 DigitalKita.shop</span>
        </p>
        <p>
          Disclaimer: AI dapat membuat kesalahan. Harap periksa kembali informasi dan hasil yang diberikan sebelum digunakan.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
