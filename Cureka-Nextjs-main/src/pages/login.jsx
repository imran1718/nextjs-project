'use client';
import { useState } from "react";
import { useFormik } from "formik";
import _ from "lodash";
import { useDispatch } from "react-redux";
import Image from "next/image";
import Link from "next/link";
import logo from "../assets/images/logo.svg";
import { setAccessToken, setUserDetails } from "../redux/slices/auth.slice";
import api from "../utils/api.utils";
import { apiUrls } from "../utils/constants/api.constants";
import { initialValues, validationSchema } from "../views/UserLogin/helper";

const UserLogin = ({ handleCloseLoginModel }) => {
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [msg, setMsg] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [useMobileLogin, setUseMobileLogin] = useState(false);
  const dispatch = useDispatch();

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values) => {
      if (isSignUp) await handleSignUp(values);
      else if (useMobileLogin) await handleOtpLogin(values);
      else await handleEmailPasswordLogin(values);
    },
  });

  const handleEmailPasswordLogin = async (values) => {
    try {
      setLoading(true);
      const res = await api.post(apiUrls.userLogin, {
        email: values.email,
        password: values.password,
      });
      const token = res.data?.data?.access_token;
      if (res.status === 200 && token) {
        dispatch(setAccessToken(token));
        localStorage.setItem("auth", JSON.stringify({
          isLoggedIn: true,
          accessToken: token,
          adminEmail: values.email,
        }));
        const accRes = await api.get(apiUrls.getAccountDetails);
        const user = _.get(accRes, "data.userDetails");
        if (user) dispatch(setUserDetails(user));
        setMsg("Login successful!");
        setTimeout(() => handleCloseLoginModel(), 300);
      } else setMsg("Login failed. Try again.");
    } catch (err) {
      setMsg(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpLogin = async (values) => {
    try {
      setLoading(true);
      if (!showOtpInput) {
        const res = await api.post(apiUrls.sendOtp, { mobile_number: values.mobile_number });
        if (res.status === 200) setShowOtpInput(true);
        setMsg(res.data.message);
      } else {
        const res = await api.post(apiUrls.verifyOtp, {
          mobile_number: values.mobile_number,
          otp: values.otp,
        });
        if (res.status === 200) {
          const token = res.data?.data?.access_token;
          dispatch(setAccessToken(token));
          localStorage.setItem("auth", JSON.stringify({
            isLoggedIn: true,
            accessToken: token,
          }));
          const acc = await api.get(apiUrls.getAccountDetails);
          const user = _.get(acc, "data.userDetails");
          if (user) dispatch(setUserDetails(user));
          setMsg("Login successful!");
          setTimeout(() => handleCloseLoginModel(), 300);
        } else setMsg(res.data.message);
      }
    } catch (err) {
      setMsg(err?.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (values) => {
    try {
      setLoading(true);
      const res = await api.post(apiUrls.userRegister, {
        username: values.name,
        email: values.email,
        password: values.password,
        mobile_number: values.mobile_number,
      });
      if (res.status === 200 || res.status === 201) {
        setMsg("Registration successful. Please login.");
        setIsSignUp(false);
        formik.resetForm();
      } else setMsg(res.data?.message || "Signup failed.");
    } catch (err) {
      setMsg(err?.response?.data?.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setLoading(true);
      const res = await api.post(apiUrls.sendOtp, {
        mobile_number: formik.values.mobile_number,
      });
      setMsg(res.data.message);
    } catch (err) {
      setMsg(err?.response?.data?.message || "Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  // Handle popup close when clicking links
  const handleLinkClick = () => {
    if (handleCloseLoginModel) handleCloseLoginModel();
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "0", margin: "0" }}>
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          padding: "20px",
          borderRadius: "6px",
          background: "#fff",
          boxShadow: "0 1px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          <Image src={logo} alt="Logo" width={180} />
        </div>

        {msg && (
          <div
            style={{
              fontSize: "13px",
              color: msg.toLowerCase().includes("success") ? "green" : "red",
              textAlign: "center",
              marginBottom: "10px",
            }}
          >
            {msg}
          </div>
        )}

        <form onSubmit={formik.handleSubmit} style={{ margin: "0", padding: "0" }}>
          <fieldset style={{ border: "none", padding: "0", margin: "0" }}>
            {isSignUp ? (
              <>
                <label style={{ fontSize: "13px" }}>User Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Enter username"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  style={inputStyle}
                  required
                />

                <label style={{ fontSize: "13px" }}>Email</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  style={inputStyle}
                  required
                />

                <label style={{ fontSize: "13px" }}>Mobile Number</label>
                <input
                  type="number"
                  name="mobile_number"
                  placeholder="Enter mobile number"
                  value={formik.values.mobile_number}
                  onChange={(e) => {
                    const numeric = e.target.value.replace(/[^0-9]/g, "");
                    e.target.value = numeric.slice(0, 10);
                    formik.handleChange(e);
                  }}
                  style={inputStyle}
                  required
                />

                <label style={{ fontSize: "13px" }}>Password</label>
                <input
                  type="password"
                  name="password"
                  placeholder="Enter password"
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  style={inputStyle}
                  required
                />

                <button type="submit" style={btnStyle} disabled={loading}>
                  {loading ? "Signing Up..." : "Sign Up"}
                </button>

                <p style={{ fontSize: "13px", marginTop: "10px", textAlign: "center" }}>
                  Already have an account?{" "}
                  <button
                    type="button"
                    style={linkStyle}
                    onClick={() => setIsSignUp(false)}
                  >
                    Sign In
                  </button>
                </p>
              </>
            ) : (
              <>
                {!showOtpInput ? (
                  !useMobileLogin ? (
                    <>
                      <label style={{ fontSize: "13px" }}>Email</label>
                      <input
                        type="email"
                        name="email"
                        placeholder="Enter email"
                        value={formik.values.email}
                        onChange={formik.handleChange}
                        style={inputStyle}
                        required
                      />
                      <label style={{ fontSize: "13px" }}>Password</label>
                      <input
                        type="password"
                        name="password"
                        placeholder="Enter password"
                        value={formik.values.password}
                        onChange={formik.handleChange}
                        style={inputStyle}
                        required
                      />
                    </>
                  ) : (
                    <>
                      <label style={{ fontSize: "13px" }}>Mobile Number</label>
                      <input
                        type="number"
                        name="mobile_number"
                        placeholder="Enter mobile number"
                        value={formik.values.mobile_number}
                        onChange={(e) => {
                          const numeric = e.target.value.replace(/[^0-9]/g, "");
                          e.target.value = numeric.slice(0, 10);
                          formik.handleChange(e);
                        }}
                        style={inputStyle}
                        required
                      />
                    </>
                  )
                ) : (
                  <>
                    <label style={{ fontSize: "13px" }}>Enter OTP</label>
                    <input
                      type="tel"
                      name="otp"
                      inputMode="numeric"
                      placeholder="Enter OTP"
                      value={formik.values.otp}
                      pattern="\d*"
                      onChange={(e) => {
                        const numeric = e.target.value.replace(/[^0-9]/g, "");
                        e.target.value = numeric.slice(0, 6);
                        formik.handleChange(e);
                      }}
                      style={inputStyle}
                      autoComplete="one-time-code"
                      required
                    />
                  </>
                )}

                <button type="submit" style={btnStyle} disabled={loading}>
                  {loading ? "Signing In..." : "Sign In"}
                </button>

                {showOtpInput && (
                  <button
                    type="button"
                    style={{ ...linkStyle, marginTop: "6px" }}
                    onClick={handleResend}
                    disabled={loading}
                  >
                    Resend OTP
                  </button>
                )}

                <p style={{ fontSize: "13px", marginTop: "10px", textAlign: "center" }}>
                  {useMobileLogin ? "Already have an account?" : "Or"}{" "}
                  <button
                    type="button"
                    style={linkStyle}
                    onClick={() => setUseMobileLogin(!useMobileLogin)}
                  >
                    {useMobileLogin
                      ? "Login with Email & Password"
                      : "Login with Mobile OTP"}
                  </button>
                </p>

                <p style={{ fontSize: "13px", textAlign: "center" }}>
                  Don't have an account?{" "}
                  <button
                    type="button"
                    style={linkStyle}
                    onClick={() => setIsSignUp(true)}
                  >
                    Sign Up
                  </button>
                </p>
              </>
            )}
          </fieldset>
        </form>

        {/* ✅ Popup closes when clicking these links */}
        <p style={{ fontSize: "12px", marginTop: "12px", textAlign: "center" }}>
          By continuing, you agree to our{" "}
          <Link href="/privacy-policy-2" style={linkStyle} onClick={handleLinkClick}>
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms-and-conditions" style={linkStyle} onClick={handleLinkClick}>
            Terms & Conditions
          </Link>.
        </p>
      </div>
    </div>
  );
};

// ====== INLINE STYLES ======
const inputStyle = {
  width: "100%",
  padding: "8px",
  margin: "4px 0 10px 0",
  borderRadius: "4px",
  border: "1px solid #ccc",
  fontSize: "14px",
};

const btnStyle = {
  width: "100%",
  background: "#007bff",
  color: "#fff",
  padding: "8px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontSize: "14px",
  marginTop: "8px",
};

const linkStyle = {
  color: "#007bff",
  background: "none",
  border: "none",
  cursor: "pointer",
  fontSize: "13px",
  padding: 0,
  textDecoration: "none",
};

export default UserLogin;
