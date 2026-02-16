// import "@/styles/globals.css";

// export default function App({ Component, pageProps }) {
//   return <Component {...pageProps} />;
// }

import "../styles/home.css";
import "../styles/header.css";
import "../styles/aboutus.css";
import "../styles/cart.css";
import "../styles/common-styles.css";
import "../styles/contactus.css";
import "../styles/faq.css";
import "../styles/fonts.css";
import "../styles/footer.css";
import "../styles/loginmodal.css";
import "../styles/skin.css";
import "../styles/orders.css";
import "../styles/offers.css";
import "../styles/product_details.css";
import "../styles/bootstrap.css";
import "../styles/blog.css";
import "../styles/medicalexpert.css";
import "../styles/consultation.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "font-awesome/css/font-awesome.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { Toaster } from "react-hot-toast";

import { Provider } from "react-redux";
import store from "../redux/store";
import { useEffect } from "react";

export default function App({ Component, pageProps }) {
  useEffect(() => {
    // Suppress CORS errors from GoKwik SDK in development
    // These errors occur because localhost is not whitelisted with GoKwik
    // They will be resolved when the domain is whitelisted
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      const originalError = console.error;
      const originalWarn = console.warn;
      
      // Suppress CORS-related errors from GoKwik SDK
      console.error = (...args) => {
        const message = args[0]?.toString() || '';
        if (
          message.includes('CORS') ||
          message.includes('Access-Control-Allow-Origin') ||
          message.includes('api-gw-v4.dev.gokwik.io') ||
          (args[0]?.message && args[0].message.includes('CORS'))
        ) {
          // Suppress CORS errors from GoKwik SDK
          return;
        }
        originalError.apply(console, args);
      };

      // Suppress network errors from GoKwik SDK experiments API
      console.warn = (...args) => {
        const message = args[0]?.toString() || '';
        if (
          message.includes('callExperimentApi') ||
          message.includes('Failed to fetch experiments') ||
          message.includes('api-gw-v4.dev.gokwik.io')
        ) {
          // Suppress GoKwik SDK internal warnings
          return;
        }
        originalWarn.apply(console, args);
      };

      // Cleanup on unmount
      return () => {
        console.error = originalError;
        console.warn = originalWarn;
      };
    }
  }, []);

  return (
    <Provider store={store}>
      <Component {...pageProps} />
      <Toaster position="top-center" reverseOrder={false} containerClassName="overflow-auto" />
    </Provider>
  );
}

