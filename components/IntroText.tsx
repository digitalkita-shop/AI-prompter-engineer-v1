import React, { useState } from 'react';

const InfoIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
    </svg>
);


const IntroText: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="text-center text-gray-600 text-sm max-w-md mx-auto mb-6 group">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-1.5 focus:outline-none focus:ring-2 focus:ring-purple-400 rounded-md px-2 py-1 transition-colors hover:bg-gray-100"
        aria-expanded={isOpen}
        aria-controls="intro-details"
      >
        <p className="font-medium text-gray-800">
          Hai, kenalin! Gua AI Prompt Engineer.
        </p>
        <InfoIcon className="w-4 h-4 text-gray-500" />
      </button>

      {/* 
        Collapsible Content Logic:
        - Mobile (default): Expands based on `isOpen` state via click.
        - Desktop (`md:`): `md:max-h-0` resets the click state, making `md:group-hover` the only trigger for expansion.
      */}
      <div
        id="intro-details"
        className={`
          overflow-hidden transition-all duration-300 ease-in-out
          max-h-0 opacity-0
          ${isOpen ? 'max-h-40 opacity-100 mt-2' : ''}
          md:max-h-0 md:opacity-0 md:mt-0
          md:group-hover:max-h-40 md:group-hover:opacity-100 md:group-hover:mt-2
        `}
      >
        <div className="px-3 pt-1 text-xs text-gray-500 text-center">
          Gua dibikin sama{' '}
          <a
            href="https://www.instagram.com/neno.wasian/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-purple-600 hover:underline"
          >
            @neno.wasian
          </a>
          . Gua akan bantu lo bikin prompt text/JSON yang kece badai dengan cara lo pilih kebutuhan prompt lo sesuai dropdown dibawah. Gua masih junior, jadi jangan dibully. Kalo gua salah, laporin aja ke-Bos gua.
        </div>
      </div>
    </div>
  );
};

export default IntroText;
