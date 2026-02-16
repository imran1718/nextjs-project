"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import Header from "../../../../views/Header";
import Footer from "../../../../views/Footer";
import ScrollToTop from "../../../../components/ScrollToTop";
import Image from "next/image";
import calendar3dImg from "../../../../assets/images/consultation/general/calendar3d.svg";
import calendar from "../../../../assets/images/calendar.svg";
import coinImg from "../../../../assets/images/consultation/general/coin.svg";
// import "../../../styles/header.css";
// import "../../../styles/offers.css";
// import "../../../views/consultation_styles.css";

const Book_slot = () => {
  const [isVisible, setIsVisible] = useState(false);

  const handleScroll = () => {
    if (window.scrollY > 200) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  return (
    <>
      <Head>
        <title>Offers - Cureka - Online Health Care Products Shop</title>
        <meta
          name="description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />
        <link
          rel="canonical"
          href={typeof window !== "undefined" ? window.location.href : ""}
        />
        <meta
          property="og:url"
          content={typeof window !== "undefined" ? window.location.href : ""}
        />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta
          property="og:description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />
      </Head>

      <div className="">
        <Header showCategoryNavbar={false}/>
        <div className="d-lg-block d-none" style={{ marginTop: "165px" }}></div>
        <div className="container mb-3">
          <div className="row">
            <div className="booking-wrapper">
              <div className="booking-Confirmed">
                <Image
                  src={calendar3dImg}
                  alt="Booking Icon"
                  className="booking-icon"
                />
                <div className="text-white booking-text">
                  Booking Confirmed!
                </div>
                <p className="text-white">
                  Your consultation has been successfully booked.
                </p>
              </div>
              <div className="booking-content">
                <div className="bg-white p-3 rounded-3">
                  <div className="booking-section">
                    <div className="booking-label">Booking Time and Date</div>
                  </div>

                  <div className="booking-details">
                    <div className="booking-date-time">
                      <Image src={calendar} alt="calendar" />
                      <span>Mon, 26th May 2025</span>
                      <span className="divider">|</span>
                      <span>10:00 AM – 10:15 AM</span>
                    </div>
                  </div>

                  <div className="section">
                    <p className="section-title">Doctor</p>
                    <p className="text-dark">
                      Dr. Anjali Mehta (General Physician)
                    </p>
                  </div>

                  <div className="section row-space-between">
                    <div>
                      <p className="section-title">Patient’s Details</p>
                      <p className="text-dark">Ananya</p>
                      <p>Age: 29 | Female</p>
                      <p className="pb-3">+91 98765 43210</p>
                    </div>
                    {/* <button className="details-btn">Booking Details</button> */}
                    <Link href="/doctor-consultation/general-physician/book-slot">
                  <button className="details-btn">Booking Details</button>
                </Link>
                  </div>

                  <div className="section">
                    <p className="section-title">Consulting Type</p>
                    <p className="dot online pb-3">Online</p>
                  </div>

                  <div className="section">
                    <p className="section-title">Payment Method</p>
                    <p className="dot pb-3">Credit Card</p>
                  </div>

                  <div className="section">
                    <p className="section-title">Total Amount Paid</p>
                    <p className="pb-3">₹799</p>
                  </div>

                  <div className="confirmation-bar">
                    <span className="confirmation-msg">
                      <Image src={coinImg} alt="Coin" /> You just saved ₹100 On
                      this Booking!
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Footer />
        <div className="">
          <ScrollToTop isVisible={isVisible} />
        </div>
      </div>
    </>
  );
};

export default Book_slot;
