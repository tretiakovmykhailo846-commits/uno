import React from 'react';
import '../styles/marquee.css';

const Marquee = ({
  children,
  gradient = true,
  gradientColor = '#34AAFF',
  gradientWidth = 100,
  duration = 20,
  delay = 0,
  pauseOnHover = true,
  pauseOnClick = true,
  direction = 'left',
  className = '',
  style = {}
}) => {
  return (
    <div 
      className={`rfm-marquee-container ${className}`}
      style={{
        '--gradient-color': gradientColor,
        '--gradient-width': `${gradientWidth}px`,
        '--duration': `${duration}s`,
        '--delay': `${delay}s`,
        '--play': 'running',
        '--direction': direction === 'left' ? 'normal' : 'reverse',
        '--pause-on-hover': pauseOnHover ? 'paused' : 'running',
        '--pause-on-click': pauseOnClick ? 'paused' : 'running',
        ...style
      }}
    >
      {gradient && <div className="rfm-overlay" />}
      <div className="rfm-marquee">
        <div className="rfm-initial-child-container">
          {React.Children.map(children, (child, i) => (
            <div key={i} className="rfm-child">
              {child}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Marquee;
