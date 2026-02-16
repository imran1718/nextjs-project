"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import Image from "next/image";
import "react-responsive-carousel/lib/styles/carousel.min.css";
// import "../../../css/header.css";
// import "../../../css/offers.css";
import Dropdown from "react-bootstrap/Dropdown";
import DropdownButton from "react-bootstrap/DropdownButton";
import Header from "../../../views/Header";
// import "./../consultation.scss";
// import { doctorsData, sortFilterData } from "../general-physician/general-data";
import { sortFilterData } from "@/utils/common.utils";
import AccordionFilter from "../general-physician/AccordionFilter";
import specialist from "../../../assets/images/consultation/general/specialist.svg";
import Link from "next/link";
import Footer from "../../../views/Footer";
import ScrollToTop from "../../../views/ScrollToTop";
import Doctor1Img from "../../../assets/images/consultation/general/doctor1.svg";
import Doctor2Img from "../../../assets/images/consultation/general/doctor2.svg";
import Doctor3Img from "../../../assets/images/consultation/general/doctor3.svg";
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
// const sortFilterData = [
//   { sortBy: "popularity" },
//   { sortBy: "new-arrivals" },
//   { sortBy: "price-high-to-low" },
//   { sortBy: "price-low-to-high" },
//   { sortBy: "discount" },
// ];

const DoctorCard = ({ doctor }) => (
  <div className={`doctor-card ${doctor.isSpecialist ? "specialist-border" : ""}`}>
    <div className="doctor-header">
      <div className="doctor-img-wrapper">
        <Image
          src={doctor.image}
          alt={doctor.name}
          className="doctor-img"
          width={120}
          height={120}
        />
      </div>
      <div className="doctor-info">
        <h4>{doctor.name}</h4>
        <p className="specialization">{doctor.specialization}</p>
        <p>{doctor.education}</p>
        <p>{doctor.experience}</p>
        <p>
          <strong>Expert In:</strong> {doctor.expertise}
        </p>
      </div>
      <div className="consultations-box">
        <span className="count-consul">
          {" "}
          <span className="dott"></span> {doctor.consultations.toLocaleString()} Consultations
        </span>
        <div className="price d-grid mb-3">
          <del>MRP ₹{doctor.originalPrice}</del>
          <strong>₹{doctor.discountPrice}</strong>
        </div>
        <Link href="/doctor-consultation/general-physician/book-slot" className="book-btn">
          Book Now
        </Link>
      </div>
    </div>
    {doctor.isSpecialist && (
      <div className="specialist-img">
        <Image src={specialist} alt="specialist" width={60} height={60} />
      </div>
    )}
  </div>
);

const General_physician = () => {
  const [showCurekaAlert, setShowCurekaAlert] = useState(false);
  const [sortByValue, setSortByValue] = useState("Relevance");
  const [isVisible, setIsVisible] = useState(false);

  const handleAlert = () => {
    setShowCurekaAlert(false);
  };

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

  return (
    <>
      <Head>
        <title>Offers - Cureka - Online Health Care Products Shop</title>
        <meta
          name="description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />
        <link rel="canonical" href={typeof window !== "undefined" ? window.location.href : ""} />
        <meta property="og:url" content={typeof window !== "undefined" ? window.location.href : ""} />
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
          <div className="row mt-3">
            {/* Sidebar Filters */}
            <div className="col-xl-3">
              <AccordionFilter />
            </div>

            {/* Doctor Listing */}
            <div className="col-xl-9">
              <div className="doctor-list-container">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <h3>General Physician</h3>
                    <p>(320 Doctors)</p>
                  </div>
                  <div className="d-lg-block d-none">
                    <DropdownButton id="dropdown-toggle" title={`Sort by: ${sortByValue}`}>
                      {sortFilterData.map((filter, index) => (
                        <Dropdown.Item key={index} onClick={() => setSortByValue(filter.sortBy)}>
                          {filter.label}
                        </Dropdown.Item>
                      ))}
                    </DropdownButton>
                  </div>
                </div>

                <div className="doctor-list">
                  {doctorsData.map((doc) => (
                    <DoctorCard key={doc.id} doctor={doc} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
        <div>
          <ScrollToTop isVisible={isVisible} />
        </div>
      </div>
    </>
  );
};

export default General_physician;
