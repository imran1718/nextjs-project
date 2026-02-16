// import { useEffect } from "react";
// import { useLocation } from "react-router-dom";
// // import { usePathname } from "next/navigation";

// export default function ScrollToTop() {
//   const { pathname } = useLocation();
//   // const pathname = usePathname();

//   useEffect(() => {
//     window.scrollTo(0, 0);
//   }, [pathname]);

//   return null;
// }


"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollToTop() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}

