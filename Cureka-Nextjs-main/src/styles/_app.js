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
import "../styles/blog.css";
import "../styles/medicalexpert.css";
import "../styles/offers.css";
import "../styles/orders.css";
import "../styles/product_details.css";
import "../styles/adminstyles.css";
import "../styles/consultation.css";

import "bootstrap/dist/css/bootstrap.min.css";
import { Toaster } from "react-hot-toast";

import { Provider } from "react-redux";
import store from "../redux/store";
export default function App({ Component, pageProps }) {
  return (
    <Provider store={store}>
      <Component {...pageProps} />
      <Toaster position="top-center" reverseOrder={false} containerClassName="overflow-auto" />
    </Provider>
  );
}

