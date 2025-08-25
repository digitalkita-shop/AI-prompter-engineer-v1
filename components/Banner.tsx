
import React from 'react';

const Banner: React.FC = () => {
  const bannerImageUrl = "https://lh3.googleusercontent.com/d/1KptGcYzbPj4rYNu6bLq3WM0QUr0ly1iM";
  return (
    <header className="py-4">
      <div className="max-w-3xl mx-auto px-4 text-center">
        <img
            src={bannerImageUrl}
            alt="Digitalkita Banner"
            className="max-w-[300px] mx-auto"
        />
      </div>
    </header>
  );
};

export default Banner;