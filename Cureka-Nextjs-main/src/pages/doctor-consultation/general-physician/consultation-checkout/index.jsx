"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import Dropdown from "react-bootstrap/Dropdown";
import DropdownButton from "react-bootstrap/DropdownButton";
import Header from "../../../../views/Header";
import AccordionFilter from "../AccordionFilter";
import Link from "next/link";
import Image from "next/image";
import Footer from "../../../../views/Footer";
import ScrollToTop from "../../../../views/ScrollToTop";
import DoctorImg from "../../../../assets/images/consultation/general/doctor1.svg";
import AvatarImg from "../../../../assets/images/consultation/general/avatar.svg";
import pdfImg from "../../../../assets/images/consultation/general/pdf.svg";
import walletImg from "../../../../assets/images/consultation/general/wallet.svg";
import coinImg from "../../../../assets/images/consultation/general/coin.svg";
import greenbadgeImg from "../../../../assets/images/consultation/general/greenbadge.svg";
import specialist from "../../../../assets/images/consultation/general/specialist2.svg";
import calendar from "../../../../assets/images/calendar.svg";
// import "../../../../styles/header.css";
// import "../../../../styles/offers.css";
// import "../consultation_styles.css";

const ConsultationCheckout = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [gender, setGender] = useState("Female");
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [formData, setFormData] = useState({
    patientName: "Ananya",
    mobileNumber: "+91 98765 43210",
    age: "29",
    symptomStart: "2 Days ago",
    symptomsType: "Continuous",
    medicationTaken: "No",
    chronicIllness: "None",
    regularMedication: "No",
  });

  const handleScroll = () => {
    if (window.scrollY > 200) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setUploadedFiles([...uploadedFiles, ...files]);
  };

  const removeFile = (index) => {
    const newFiles = [...uploadedFiles];
    newFiles.splice(index, 1);
    setUploadedFiles(newFiles);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <>
      <Head>
        <title>Offers - Cureka - Online Health Care Products Shop</title>
        <meta
          name="description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />
        <link rel="canonical" href={typeof window !== "undefined" ? window.location.href : ""} />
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
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>

      <div>
        <Header showCategoryNavbar={false}/>
        <div className="d-lg-block d-none" style={{ marginTop: "165px" }}></div>
        <div className="container mb-3">
          <div className="row patientDetails">
            <div className="col-xl-6">
              <div className="">
                <div className="bg-white widget-box">
                  <div className="top-section d-sm-flex ">
                    <div className="position-relative">
                      <Image src={DoctorImg} alt="specilist" className="doctor-img" />
                      <Image src={specialist} alt="specilist" className="specialisttwo-img" />
                    </div>
                    <div className="doctor-info">
                      <h2>Dr. Anjali Mehta</h2>
                      <p className="designation">General Physician</p>
                      <p className="education">MBBS – AIIMS Delhi, MD (Internal Medicine)</p>
                      <p className="experience">12+ Years</p>
                      <p className="languages">English, Hindi</p>
                    </div>
                    <span className="count-consul w-40">
                      <span className="dott"></span>4,850 Consultations
                    </span>
                  </div>
                  <div className="booking-section">
                    <div className="booking-label">Booking On:</div>
                    <div className="booking-details">
                      <div className="booking-date-time">
                        <Image src={calendar} alt="calendar" />
                        <span>Mon, 26th May 2025</span>
                        <span className="divider">|</span>
                        <span>10:00 AM – 10:15 AM</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-xl-6">
              <div className="">
                <div className="paymentcard">
                  <div className="doctor-info paymentcard-header">
                    <h2>Patient’s Details</h2>
                    <button className="edit-btn">Edit</button>
                  </div>
                  <div className="patient-info">
                    <div className="" />
                    <Image src={AvatarImg} alt="Avatar" />
                    <div>
                      <strong>Ananya</strong>
                      <p>Age: 29 | Female</p>
                      <p>+91 98765 43210</p>
                    </div>
                  </div>
                  <div className="report-files">
                    <button className="report-btn">
                      <Image src={pdfImg} alt="Pdf" /> Blood report.pdf
                    </button>
                    <button className="report-btn">
                      <Image src={pdfImg} alt="Pdf" /> Thyroid report.pdf
                    </button>
                  </div>
                </div>

                <div className="paymentcard offer-section">
                  <div className="offer-header">
                    <h4>
                      <Image src={greenbadgeImg} alt="Badge" /> Best offers for you
                    </h4>
                    <span className="viewAll">View All</span>
                  </div>
                  <div className="offer-card">
                    <span>Flat ₹100 OFF on Your First Dental Consultation</span>
                    <button className="remove-btn">Remove</button>
                  </div>
                </div>

                <div className="paymentcard">
                  <div className="wallet-payment">
                    <div className="wallet-info">
                      <div className="wallet-icon">
                        <Image src={walletImg} alt="Wallet" />
                      </div>
                      <div>
                        <h4>Pay with Cureka Wallet</h4>
                        <p>Available Balance: ₹5,788</p>
                      </div>
                    </div>
                    <input type="checkbox" className="pricecustom-checkbox" />
                  </div>
                </div>

                <div className="paymentcard">
                  <h5 className="border-bottom pb-2">Price Details</h5>
                  <div className="price-row">
                    <span>Sub Total</span>
                    <span>₹899</span>
                  </div>
                  <div className="price-row">
                    <span>
                      Discount <span className="green">(100 off)</span>
                    </span>
                    <span className="green">-₹100</span>
                  </div>
                  <div className="price-row">
                    <span>Booking Charges</span>
                    <span className="green">Free</span>
                  </div>
                  <hr />
                  <div className="price-row total">
                    <strong>Total</strong>
                    <strong> ₹799</strong>
                  </div>

                  <div className="confirmation-bar">
                    <span className="confirmation-msg">
                      <Image src={coinImg} alt="Coin" /> You just saved ₹100 On this Booking!
                    </span>
                  </div>
                  <div className="payment-footer">
                    <div>
                      <p className="mb-0 fs-11">Amount to pay</p>
                      <div className="amount">₹799</div>
                    </div>
                    {/* <button className="pay-btn">Proceed to Pay</button> */}
                    <Link href="/doctor-consultation/general-physician/booking-confirmation">
                  <button className="pay-btn">Proceed to Pay</button>
                </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Footer />
        <ScrollToTop isVisible={isVisible} />
      </div>
    </>
  );
};

export default ConsultationCheckout;
