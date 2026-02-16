"use client";
import { useState } from "react";

const FilterSection = ({ title, options, onOptionChange }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  const handleOptionChange = (option) => {
    let updatedOptions;

    if (selectedOptions.includes(option)) {
      updatedOptions = selectedOptions.filter((item) => item !== option);
      if (option === "Select date") setSelectedDate(null);
      console.log(`Deselected "${option}" from ${title}`);
    } else {
      updatedOptions = [...selectedOptions, option];
      console.log(`Selected "${option}" from ${title}`);
    }

    setSelectedOptions(updatedOptions);
    onOptionChange(title, updatedOptions, selectedDate);
  };

  const handleDateChange = (e) => {
    const date = e.target.value;
    setSelectedDate(date);
    console.log(`Selected date: ${date}`);
    onOptionChange(title, selectedOptions, date);
  };

  return (
    <div className="filter-section">
      <div className="filter-header" onClick={() => setIsOpen(!isOpen)}>
        <span>{title}</span>
        <span className="arrow">{isOpen ? "▲" : "▼"}</span>
      </div>
      {isOpen && (
        <div className="filter-options">
          {options.map((option, index) => (
            <label key={index} className="filter-option">
              <input
                type="checkbox"
                checked={selectedOptions.includes(option)}
                onChange={() => handleOptionChange(option)}
              />
              <span>{option}</span>
            </label>
          ))}

          {selectedOptions.includes("Select date") && (
            <div className="ms-3">
              <input
                type="date"
                value={selectedDate || ""}
                onChange={handleDateChange}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Filters = () => {
  const [selectedFilters, setSelectedFilters] = useState({});

  const handleFilterChange = (section, selectedOptions, selectedDate = null) => {
    const updated = {
      ...selectedFilters,
      [section]: selectedOptions,
    };

    if (section === "Availability" && selectedOptions.includes("Select date")) {
      updated["SelectedDate"] = selectedDate;
    } else {
      delete updated["SelectedDate"];
    }

    setSelectedFilters(updated);
    console.log("All selected filters:", updated);
  };

  return (
    <div className="filters-container">
      <div className="filters-header">
        <h4>Filters</h4>
        <span
          className="clear-all"
          onClick={() => {
            setSelectedFilters({});
            console.log("Cleared all filters");
          }}
          style={{ cursor: "pointer", color: "blue" }}
        >
          Clear All
        </span>
      </div>

      <FilterSection
        title="Availability"
        options={["Today", "Tomorrow", "This Week", "Select date"]}
        onOptionChange={handleFilterChange}
      />
      <FilterSection
        title="Consultation Fee"
        options={["Under ₹199", "₹200 – ₹499", "₹500 and above"]}
        onOptionChange={handleFilterChange}
      />
      <FilterSection
        title="Experience"
        options={["1–5 Years", "6–10 Years", "10+ Years"]}
        onOptionChange={handleFilterChange}
      />
      <FilterSection
        title="Language Spoken"
        options={["English", "Hindi", "Telugu", "Tamil", "Kannada"]}
        onOptionChange={handleFilterChange}
      />
    </div>
  );
};

export default Filters;
