"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import "react-responsive-carousel/lib/styles/carousel.min.css";
// import "../../../css/header.css";
// import "../../../css/offers.css";
import Header from "../../../../views/Header";
// import "../../../views/consultation_styles.css";
import Footer from "../../../../views/Footer";
import Button from "react-bootstrap/Button";
import ScrollToTop from "../../../../components/ScrollToTop";
import { pagePaths } from "../../../../routes/constant";
import DoctorImg from "../../../../assets/images/consultation/general/doctor1.svg";
import specialist from "../../../../assets/images/consultation/general/specialist2.svg";
import calendar from "../../../../assets/images/calendar.svg";

const PatientDetails = () => {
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

  // Scroll-to-top visibility handler
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) setIsVisible(true);
      else setIsVisible(false);
    };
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
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />
      </Head>

      <div>
        <Header showCategoryNavbar={false}/>
        <div className="d-lg-block d-none" style={{ marginTop: "165px" }}></div>
        <div className="container mb-3">
          <div className="row patientDetails">
            {/* Left Column - Doctor Info */}
            <div className="col-xl-6">
              <div className="bg-white widget-box">
                <div className="top-section d-sm-flex">
                  <div className="position-relative">
                    <Image src={DoctorImg} alt="Doctor" className="doctor-img" />
                    <Image src={specialist} alt="Specialist" className="specialisttwo-img" />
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

            {/* Right Column - Patient Details */}
            <div className="col-xl-6">
              <div className="form-container">
                <h3>Patient Details</h3>

                <label>Patient Name*</label>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleChange}
                />

                <label>Patient Mobile Number*</label>
                <input
                  type="text"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                />

                <label>Age*</label>
                <input type="text" name="age" value={formData.age} onChange={handleChange} />

                <label>Gender*</label>
                <div className="gender-buttons">
                  {["Male", "Female", "Other"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={gender === g ? "selected" : ""}
                      onClick={() => setGender(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                <div className="upload-box">
                  <label>Upload Medical Records</label>
                  <input type="file" multiple onChange={handleFileUpload} />
                  <div className="uploaded-list">
                    {uploadedFiles.map((file, idx) => (
                      <div key={idx} className="uploaded-item">
                        {file.name}
                        <button onClick={() => removeFile(idx)}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>

                <h3>Help the Doctor Understand You</h3>

                <label>When did the symptoms start?</label>
                <input
                  type="text"
                  name="symptomStart"
                  value={formData.symptomStart}
                  onChange={handleChange}
                />

                <label>Are the symptoms continuous or do they come and go?</label>
                <select name="symptomsType" value={formData.symptomsType} onChange={handleChange}>
                  <option value="Continuous">Continuous</option>
                  <option value="Come and go">Come and go</option>
                </select>

                <label>Have you taken any medication for this?</label>
                <select
                  name="medicationTaken"
                  value={formData.medicationTaken}
                  onChange={handleChange}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>

                <label>Do you have any chronic illnesses (e.g., diabetes, BP)?</label>
                <select
                  name="chronicIllness"
                  value={formData.chronicIllness}
                  onChange={handleChange}
                >
                  <option value="None">None</option>
                  <option value="Diabetes">Diabetes</option>
                  <option value="BP">BP</option>
                  <option value="Both">Both</option>
                </select>

                <label>Are you on any regular medication?</label>
                <select
                  name="regularMedication"
                  value={formData.regularMedication}
                  onChange={handleChange}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>

                {/* <Link href={pagePaths.CunsultationCheckout} passHref legacyBehavior> */}
                <Link href="/doctor-consultation/general-physician/consultation-checkout">
                  <Button className="save-btn">Save & Continue</Button>
                </Link>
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

export default PatientDetails;
