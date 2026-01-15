import React from 'react';

export const PumpkinIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M12 2c0 .667-1 2-1 3" stroke="#166534" strokeWidth="3" />
    <path d="M19.5 13c0 4.418-3.358 8-7.5 8s-7.5-3.582-7.5-8c0-2.8 1.5-5.3 4-6.8 1.5-.9 4.5-1.2 7 0 2.5 1.5 4 4 4 6.8z" fill="#f97316" stroke="#c2410c"/>
    <path d="M9 14h.01" stroke="#431407" strokeWidth="3"/>
    <path d="M15 14h.01" stroke="#431407" strokeWidth="3"/>
    <path d="M10 17c.667.667 1.333 1 2 1s1.333-.333 2-1" stroke="#431407"/>
  </svg>
);

export const HunterIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Casco */}
    <path d="M7 9c0-3.5 2-6 5-6s5 2.5 5 6" fill="#4d7c0f" stroke="#365314" />
    <path d="M6 9h12v1H6z" fill="#365314" />
    
    {/* Cara */}
    <rect x="8" y="9" width="8" height="5" fill="#fca5a5" />
    <path d="M9 11h2" stroke="#000" strokeWidth="1" opacity="0.5"/>
    <path d="M13 11h2" stroke="#000" strokeWidth="1" opacity="0.5"/>
    
    {/* Cuerpo Militar */}
    <path d="M6 14c0 0 1-1 6-1s6 1 6 1v8H6v-8z" fill="#4d7c0f" stroke="#365314" />
    <path d="M12 14v8" stroke="#365314" strokeWidth="1" />
    
    {/* Rifle apuntando arriba */}
    <rect x="11" y="2" width="2" height="16" fill="#1c1917" stroke="#000" />
    <rect x="10.5" y="14" width="3" height="6" fill="#44403c" />
    <rect x="10" y="16" width="4" height="2" fill="#292524" />
  </svg>
);