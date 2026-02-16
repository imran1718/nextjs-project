"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import "react-responsive-carousel/lib/styles/carousel.min.css";
// import "../../../css/header.css";
// import "../../../css/offers.css";
import Dropdown from "react-bootstrap/Dropdown";
import DropdownButton from "react-bootstrap/DropdownButton";
import Header from "../../../../views/Header";
// import "./../consultation_styles.css";
import AccordionFilter from "../AccordionFilter";
import Link from "next/link";
import { useRouter } from "next/router";
import Footer from "../../../../views/Footer";
import ScrollToTop from "../../../../views/ScrollToTop";
import DoctorImg from "../../../../assets/images/consultation/general/doctor1.svg";
import specialist from "../../../../assets/images/consultation/general/specialist2.svg";
// import { doctorsData } from "../general-data";
import TimeSlotBooking from "../time-slot";
import Image from "next/image";
// import Doctor1Img from "../../../assets/images/consultation/general/doctor1.svg";
import Doctor1Img from "../../../../assets/images/consultation/general/doctor1.svg"
import Doctor2Img from "../../../../assets/images/consultation/general/doctor2.svg";
import Doctor3Img from "../../../../assets/images/consultation/general/doctor3.svg";

const doctorsData = [
  {
    id: 1,
    name: "Dr. Priya Sharma",
    specialization: "General Physician",
    education: "MBBS – AIIMS Delhi",
    experience: "9+ Years",
    expertise: "Fever, infections, lifestyle diseases",
    consultations: 4850,
    originalPrice: 1000,
    discountPrice: 899,
    isSpecialist: true,
    image: Doctor1Img,
  },
  {
    id: 2,
    name: "Dr. Rakesh Verma",
    specialization: "General Physician",
    education: "MBBS – Grant Medical College, Mumbai",
    experience: "12+ Years",
    expertise: "Cold, cough, diabetes management",
    consultations: 2052,
    originalPrice: 1000,
    discountPrice: 800,
    isSpecialist: false,
    image: Doctor2Img,
  },
  {
    id: 3,
    name: "Dr. Priya Nair",
    specialization: "General Physician",
    education: "MBBS – CMC Vellore",
    experience: "10+ Years",
    expertise: "Fever, general health, BP control",
    consultations: 5720,
    originalPrice: 1000,
    discountPrice: 800,
    isSpecialist: false,
    image: Doctor3Img,
  },
];
const Book_slot = () => {
  const [isVisible, setIsVisible] = useState(false);
  const router = useRouter();

  const handleScroll = () => {
    if (window.scrollY > 200) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, []);

  return (
    <>
      <Head>
        <title>Offers - Cureka - Online Health Care Products Shop</title>
        <meta
          name="description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />
        {typeof window !== "undefined" && (
          <>
            <Link rel="canonical" href={window.location.href} />
            <meta property="og:url" content={window.location.href} />
          </>
        )}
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
            <div className="col-xl-6">
              <div className="">
                <div className="top-section d-sm-flex widget-box">
                  <div className="position-relative">
                    <Image src={DoctorImg} alt="specilist" className="doctor-img" />
                    <Image src={specialist} alt="specilist" className="specialisttwo-img" />
                  </div>
                  <div className="doctor-info">
                    <h2>Dr. Anjali Mehta</h2>
                    <p className="designation">General Physician</p>
                    <p className="education">
                      MBBS – AIIMS Delhi, MD (Internal Medicine)
                    </p>
                    <p className="experience">12+ Years</p>
                    <p className="languages">English, Hindi</p>
                  </div>
                  <span className="count-consul w-40">
                    {" "}
                    <span className="dott"></span>4,850 Consultations{" "}
                  </span>
                </div>
                <div className="section widget-box">
                  <h4>Registration ID</h4>
                  <p className="reg-id">MH/12345678</p>
                </div>
                <div className="section widget-box">
                  <h4>About Doctor</h4>
                  <p className="about-text">
                    Dr. Anjali Mehta is a seasoned General Physician with 12+
                    years of clinical experience in diagnosing and managing a
                    broad spectrum of health conditions. She has worked in both
                    urban and rural healthcare settings, offering primary care,
                    preventive health consultations, and chronic disease
                    management.
                    <br />
                    <br />
                    Her approach combines modern medical practices with a
                    compassionate, patient-centric focus. Dr. Mehta has served
                    in reputed hospitals such as Apollo Hospitals (Mumbai) and
                    Fortis Healthcare, where she handled outpatient departments,
                    supervised wellness camps, and provided urgent care support.
                    <br />
                    <br />
                    Throughout her career, she has successfully treated over
                    15,000+ patients and has conducted numerous community health
                    workshops focused on lifestyle diseases, women’s health, and
                    seasonal illness prevention.
                    <br />
                    <br />
                    Her areas of excellence include managing lifestyle disorders
                    like diabetes and hypertension, treating infectious
                    diseases, and conducting annual health screenings for
                    families and corporates.
                  </p>
                </div>
                <div className="section">
                  <h4>Expert In</h4>
                  <div className="expertise-tags">
                    <span>Fever & Cold</span>
                    <span>Viral Infections</span>
                    <span>Blood Pressure Management</span>
                    <span>Diabetes Control</span>
                    <span>Routine Health Checkups</span>
                    <span>Allergies & Immunity</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-xl-6">
              <TimeSlotBooking />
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
