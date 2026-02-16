"use client";
import React, { useState } from "react";
import Link from "next/link";

const dates = [
  { day: "MON", date: "26", month: "May" },
  { day: "TUE", date: "27", month: "May" },
  { day: "WED", date: "28", month: "May" },
  { day: "THU", date: "29", month: "May" },
  { day: "FRI", date: "30", month: "May" },
  { day: "SAT", date: "31", month: "May" },
  { day: "SUN", date: "01", month: "JUN" },
];

const slots = [
  "10:00 AM – 10:15 AM",
  "10:15 AM – 10:30 AM",
  "10:30 AM – 10:45 AM",
  "10:45 AM – 11:00 AM",
  "11:00 AM – 11:15 AM",
  "11:15 AM – 11:30 AM",
  "11:30 AM – 11:45 AM",
  "11:45 AM – 12:00 PM",
];

const TimeSlotBooking = () => {
  const [selectedDate, setSelectedDate] = useState("27");
  const [selectedSlot, setSelectedSlot] = useState("10:00 AM – 10:15 AM");

  return (
    <div className="booking-card">
      <div className="booking-header">
        <h3>
          Book your <span>time slot</span>
        </h3>
        <div className="price-info">
          <span className="mrp">
            MRP <del>₹1000</del>
          </span>
          <span className="discounted">₹899</span>
        </div>
      </div>

      {/* Horizontal Date Selector */}
      <div className="section">
        <p className="section-title">Select Date</p>
        <div className="horizontal-scroll hide-scrollbar">
          {dates.map((date, index) => {
            const isActive = selectedDate === date.date;
            return (
              <button
                key={index}
                onClick={() => setSelectedDate(date.date)}
                className={`date-btn ${isActive ? "active" : ""}`}
              >
                <div className="day">{date.day}</div>
                <div className="date">{date.date}</div>
                <div className="month">{date.month}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slot Selection */}
      <div className="section">
        <p className="section-title">Select Slot</p>
        <div className="slots-grid">
          {slots.map((slot, idx) => (
            <button
              key={idx}
              className={`slot-btn ${selectedSlot === slot ? "selected" : ""}`}
              onClick={() => setSelectedSlot(slot)}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      <Link
        href="/doctor-consultation/general-physician/patient-details"
        className="booking-confirm-btn"
      >
        Confirm & Continue Booking
      </Link>
    </div>
  );
};

export default TimeSlotBooking;
