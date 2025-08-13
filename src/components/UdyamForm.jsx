"use client";

import { useState } from "react";
import schema from "../data/udyam-schema.json";

export default function UdyamForm() {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [step2Fields, setStep2Fields] = useState(null);

  // Validation for Step 1 fields
  const validateStep1 = () => {
    const newErrors = {};
    const aadhaar = formData["ctl00$ContentPlaceHolder1$txtadharno"] || "";
    const name = formData["ctl00$ContentPlaceHolder1$txtownername"] || "";

    if (!/^\d{12}$/.test(aadhaar)) {
      newErrors["ctl00$ContentPlaceHolder1$txtadharno"] = "Aadhaar must be exactly 12 digits";
    }
    if (!name.trim()) {
      newErrors["ctl00$ContentPlaceHolder1$txtownername"] = "Name is required";
    }

    setErrors(newErrors);

    // Return true if no errors
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear error for this field on change
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy[field];
      return copy;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setErrors({});

    try {
      if (!step2Fields) {
        // Step 1 submission with validation
        if (!validateStep1()) {
          setLoading(false);
          return; // stop if validation failed
        }

        const res = await fetch("/api/udyam-step1", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            aadhaar: formData["ctl00$ContentPlaceHolder1$txtadharno"],
            name: formData["ctl00$ContentPlaceHolder1$txtownername"],
          }),
        });

        const data = await res.json();

        if (data.fields) {
          setStep2Fields(data.fields);
          setSuccess("Step 1 submitted successfully! Please fill Step 2.");
        } else {
          alert("Error: " + (data.error || "Unknown error"));
        }
      } else {
        // Step 2 submission
        const res = await fetch("/api/udyam-step2", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
          setSuccess("Registration successful!");
          setFormData({});
          setStep2Fields(null);
          setErrors({});
        } else {
          alert("Error: " + (data.error || "Unknown error"));
        }
      }
    } catch (error) {
      alert("Submission failed: " + error.message);
    }

    setLoading(false);
  };

  // Render Step 2 form dynamically, filtering out hidden/internal fields if needed
  if (step2Fields) {
    return (
      <form onSubmit={handleSubmit} className="max-w-lg mx-auto p-4 space-y-4">
        <h2 className="text-lg font-bold mb-4">Step 2 - Udyam Registration Form</h2>

        {step2Fields
          .filter(
            (field) =>
              field.type !== "hidden" &&
              !field.name.startsWith("__") &&
              field.name !== "ctl00$ContentPlaceHolder1$btnValidateAadhaar"
          )
          .map((field) => (
            <div key={field.name}>
              <label className="block font-semibold mb-1">{field.label || field.name}</label>
              {field.type === "checkbox" ? (
                <input
                  type="checkbox"
                  checked={!!formData[field.name]}
                  onChange={(e) => handleChange(field.name, e.target.checked)}
                />
              ) : (
                <input
                  type={field.type || "text"}
                  className="border p-2 rounded w-full"
                  value={formData[field.name] || ""}
                  onChange={(e) => handleChange(field.name, e.target.value)}
                />
              )}
              {errors[field.name] && (
                <p className="text-red-500 text-sm mt-1">{errors[field.name]}</p>
              )}
            </div>
          ))}

        <button
          type="submit"
          disabled={loading}
          className={`px-4 py-2 rounded text-white ${
            loading ? "bg-gray-400" : "bg-blue-600"
          }`}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>

        {success && <p className="text-sm mt-2">{success}</p>}
      </form>
    );
  }

  // Render Step 1 form
  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto p-4 space-y-4">
      {schema.fields.map((field) => (
        <div key={field.name}>
          <label className="block font-semibold mb-1">{field.label || field.name}</label>
          <input
            type={field.type || "text"}
            className="border p-2 rounded w-full"
            value={formData[field.name] || ""}
            onChange={(e) => handleChange(field.name, e.target.value)}
          />
          {errors[field.name] && (
            <p className="text-red-500 text-sm mt-1">{errors[field.name]}</p>
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={loading}
        className={`px-4 py-2 rounded text-white ${
          loading ? "bg-gray-400" : "bg-blue-600"
        }`}
      >
        {loading ? "Submitting..." : "Submit"}
      </button>

      {success && <p className="text-sm mt-2">{success}</p>}
    </form>
  );
}
