import React, { useEffect, useRef } from 'react';

const MovingImage = ({ imageSrc = "/images/roket.png" }) => {
  return (
    <div className="animation absolute bottom-[20%] z-[3] left-0 w-full">
      <img 
        src={imageSrc}
        className="max-w-[150px] md:max-w-[200px] xl:max-w-full" 
        alt="Floating decoration"
      />
    </div>
  );
};

export default MovingImage;