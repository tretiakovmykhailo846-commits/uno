import React from 'react'

const BannerSection = () => {
  return (
    <>
      {/* Background Image */}
      {/* <div 
        className="absolute bottom-0 left-0 w-full h-full -z-10"
      >
        <img 
          src="/images/Line.png" 
          alt="Animation Overlay"
          className="absolute -top-20 -left-10 w-full h-full z-[-1] object-cover object-top opacity-5"
        />
      </div> */}
      
      {/* Animated GIF Overlay */}
      <div className="banner relative z-[3]">
        <img 
          src="/images/flag.gif" 
          alt="Animation Overlay"
          className="absolute -top-20 -left-10 w-full h-full z-[-1] object-cover object-top opacity-5"
        />
        <img
          className='absolute top-0 left-0 w-full h-full z-[-1] object-cover object-top'
          src="/images/cloud.png"
        />
        
        <div className='container px-3'>
          <div>
            <div className='mx-auto text-center relative max-w-[800px] xl:-top-12 z-[3]'>
              <img 
                src="/images/hero.gif" 
                alt="Hero"
                className="w-full max-w-full h-auto "
              />
            </div>
          </div>
        </div>
      </div>

    </>
  )
}

export default BannerSection
