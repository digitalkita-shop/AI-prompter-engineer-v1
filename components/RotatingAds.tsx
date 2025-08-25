
import React, { useState, useEffect } from 'react';

const ads = [
  { text: "Lo capek ngide tiap hari? Isi dulu amunisi lo—Database Prompt udah nunggu.", url: "https://digitalkita.shop/digitalkita.shop/9pd094mz8v2d" },
  { text: "Masih nanya hal yang sama ke ChatGPT tiap minggu? Simpen aja prompt beneran di satu tempat.", url: "https://digitalkita.shop/digitalkita.shop/9pd094mz8v2d" },
  { text: "Kerja lo nggak butuh banyak orang, cuma butuh AI yang ngerti lo. Mega Prompt bisa jadi tangan kanan lo.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "Lo bisa ngetik 1 kalimat, dapet hasil kayak kerja tim. Itu bukan sihir—itu Mega Prompt.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "Kalau hasilnya ngaco, mungkin prompt lo bukan pertanyaannya—tapi caranya.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "AI nggak bisa baca niat. Tapi dia bisa baca struktur prompt yang lo tulis bener.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "Yang lo butuh bukan tools baru—tapi cara pake tools yang udah ada.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "Ngetik “tolong dong” ke AI itu bukan strategi. Itu nyerah halus.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "Banyak yang udah pake AI, tapi dikit yang bener-bener pake. Lo mau di kubu mana?", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" },
  { text: "Punya AI tapi nggak punya cara makainya, itu kayak punya supercar tapi nabrak pagar rumah.", url: "https://digitalkita.shop/digitalkita.shop/j0wmqoveepp1" }
];

const RotatingAds: React.FC = () => {
    const [currentAd, setCurrentAd] = useState(ads[0]);

    useEffect(() => {
        const intervalId = setInterval(() => {
            const randomIndex = Math.floor(Math.random() * ads.length);
            setCurrentAd(ads[randomIndex]);
        }, 7000); // Change ad every 7 seconds

        return () => clearInterval(intervalId); // Cleanup on component unmount
    }, []);

    return (
        <a
          href={currentAd.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold animate-gradient-text"
        >
          ✨ {currentAd.text}
        </a>
    );
};

export default RotatingAds;