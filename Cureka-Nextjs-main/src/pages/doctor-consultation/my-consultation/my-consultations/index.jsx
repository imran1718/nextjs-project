"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ConsultationDetailsPage from "../consultation-details"; // adjust import path if needed

import calendar from "@/assets/images/consultation/myconsultaion/calendar-clock.svg";
import clock from "@/assets/images/consultation/myconsultaion/clock.svg";
import online from "@/assets/images/consultation/myconsultaion/online-user.svg";
import filter from "@/assets/images/consultation/myconsultaion/filter.svg";
import doctor1 from "@/assets/images/consultation/general/doctor1.svg";
import Doctor2Img from "../../../../assets/images/consultation/general/doctor2.svg";
import Doctor3Img from "../../../../assets/images/consultation/general/doctor3.svg";
import Doctor4Img from "../../../../assets/images/consultation/general/doctor4.svg";

const Consultations = [
  {
    name: "Dr. Anjali Mehta",
    specialty: "General Physician",
    date: "Wednesday, 28th May 2025",
    time: "11:00 AM – 11:15 AM",
    status: "Booked",
    action: "Join",
    image: doctor1,
    note: "",
    qualification: "MBBS – Apollo Hospital",
    experience: "10+ Years",
    languages: "English, Hindi",
  },
  {
    name: "Dr. Sneha Kapoor",
    specialty: "General Physician",
    date: "Thursday, 30th May 2025",
    time: "1:15 PM – 1:30 PM",
    status: "JoinSoon",
    action: "",
    image: Doctor2Img,
    note: "Join button active 5 mins before.",
    qualification: "MBBS – AIIMS Delhi",
    experience: "9+ Years",
    languages: "English, Hindi",
  },
  {
    name: "Dr. Rajesh Sharma",
    specialty: "General Physician",
    date: "22nd May 2025",
    time: "4:30 PM – 4:45 PM",
    status: "Completed",
    action: "Book Again",
    image: Doctor3Img,
    note: "",
    qualification: "MBBS – KMC Manipal",
    experience: "12+ Years",
    languages: "English, Marathi, Hindi",
  },
  {
    name: "Dr. Kunal Deshmukh",
    specialty: "General Physician",
    date: "18th May 2025",
    time: "2:15 PM – 2:30 PM",
    status: "Cancelled",
    action: "",
    image: Doctor4Img,
    note: "Cancelled due to change in schedule",
    qualification: "MBBS – JJ Hospital",
    experience: "7+ Years",
    languages: "English, Hindi",
  },
];

const MyConsultationTab = () => {
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  if (selectedDoctor) {
    return (
      <ConsultationDetailsPage
        doctor={selectedDoctor}
        onBack={() => setSelectedDoctor(null)}
      />
    );
  }

  return (
    <div className="consultation-container">
      <div className="consultation-header mt-3 d-flex justify-content-between align-items-center">
        <h2 className="order-heading mb-0 pb-3">My Consultation</h2>
        <button className="consultation-filter-btn">
          <Image src={filter} alt="filter" /> Filters
        </button>
      </div>

      {Consultations.map((item, index) => (
        <div className="order-display" key={index}>
          <div className={`consultation-card ${item.status.toLowerCase()}`}>
            <Image
              src={item.image}
              alt={item.name}
              className="consultation-doctor-img"
              width={60}
              height={60}
            />
            <div className="consultation-info">
              <div className="consultation-title-row">
                <div>
                  <Link
                    href="#"
                    className="text-dark text-decoration-none"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedDoctor(item);
                    }}
                  >
                    <strong>{item.name}</strong>
                  </Link>
                  <div className="consultation-specialty">{item.specialty}</div>
                </div>
              </div>

              <div className="consultation-details">
                <div>
                  <Image src={calendar} alt="calendar" width={14} height={14} /> {item.date}
                </div>
                <div>
                  <Image src={clock} alt="clock" width={14} height={14} /> {item.time}
                </div>
                <div>
                  <Image src={online} alt="online" width={14} height={14} /> Online
                </div>
              </div>
            </div>

            {item.note && (
              <div className="consultation-note">
                <span className="dott"></span>
                {item.note}
              </div>
            )}

            {item.action && (
              <div>
                <div className={`consultation-status ${item.status.toLowerCase()}`}>
                  <div className="dot">
                    {item.status === "Booked" && " Booked"}
                    {item.status === "Completed" && " Completed"}
                    {item.status === "Cancelled" && " Cancelled"}
                    {item.status === "JoinSoon" && <span className="blue-dot">•</span>}
                  </div>
                </div>
                <button className="consultation-action-btn">{item.action}</button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default MyConsultationTab;
