// // ScrollToTop.js
// import './ScrollToTop.module.css';

// const ScrollToTop = ({ isVisible }) => {
//   const handleScrollToTop = () => {
//     window.scrollTo({
//       top: 0,
//       behavior: 'smooth'
//     });
//   };

//   return (
//     <button
//       className={`scroll-to-top ${isVisible ? 'show' : ''}`}
//       onClick={handleScrollToTop}
//     >
//       ↑
//     </button>
//   );
// };

// export default ScrollToTop;


// export default ScrollToTop;
"use client";
import React, { useEffect, useState } from "react";
 import './ScrollToTop.module.css';
 
const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);
 
  // Show button when page is scrolled down
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 200) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };
 
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);
 
  const handleScrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
 
  return (
    <button
      className={`scroll-to-top ${isVisible ? "show" : ""}`}
      onClick={handleScrollToTop}
    >
      ↑
    </button>
  );
};
 
export default ScrollToTop;