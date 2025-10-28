import React from 'react'

const FooterSection = () => {
  return (
    <div className="relative z-[3]">
      {/* Footer Background Image */}
      <div className="container px-3">
        <div className='flex flex-wrap -mx-3'>
          <div className='px-3 w-full'>
            <div className='img'>
              <img 
                src="/images/footer-img.png" 
                alt="Footer Background"
                className="w-full h-auto object-cover"
                onError={(e) => {
                  // Fallback if image doesn't exist
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'block'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FooterSection
