import Head from "next/head";
import { useEffect, useState } from "react";
import _ from "lodash";
import success from "../assets/images/success.png";
import api from "@/utils/api.utils";
import { apiUrls } from "@/utils/constants/api.constants";
import Footer from "@/views/Footer";
import Header from "@/views/Header";
import ScrollToTop from "@/views/ScrollToTop";

export default function Thankyou() {
  const [isVisible, setIsVisible] = useState(false);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleScroll = () => setIsVisible(window.scrollY > 200);
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, []);

  useEffect(() => {
    api
      .get(apiUrls.getAllFaqs)
      .then((response) => {
        const results = _.get(response, "data.results");
        if (results) setFaqs(results);
      })
      .catch((error) => console.error("Error fetching Faq:", error));
  }, []);

  return (
    <>
      <Head>
        <title>THANKYOU | Buy Healthcare Products Online - Cureka</title>
        <meta
          name="description"
          content="Thank you for subscribing. Everything we promised you will be sent to your inbox shortly."
        />
      </Head>

      <Header />
      <div className="container-fluid px-0">
        <div className="bottom-border"></div>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-8">
              <div className="pt-4 px-4">
                <div className="thankyou-bg justify-content-center">
                  <div className="text-center">
                    <img src={success} width="181" height="163" alt="success" />
                  </div>
                  <h2 className="thankheading text-center mb-2">
                    Thank You For Subscribing!
                  </h2>
                  <p className="thank-msg text-center px-3 px-lg-0">
                    Everything we promised you will be sent to your inbox shortly.
                    While you wait, continue the momentum and explore more
                    exclusive offers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
      <ScrollToTop isVisible={isVisible} />
    </>
  );
}
