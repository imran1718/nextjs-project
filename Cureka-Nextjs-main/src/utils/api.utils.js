import axios from "axios";
import Cookies from "js-cookie";
import { env } from "../config/env.config";
import { logoutCustomer } from "../redux/action/auth.action";
import store from "../redux/store";
import { apiUrls } from "../utils/constants/api.constants";
const getTheCookie = Cookies.get('cookieValue');

const getClientIdFromCookie = () => {
  if (typeof document !== "undefined") {
    const gaCookie = document.cookie
      .split("; ")
      .find((row) => row.startsWith("_ga="));

    if (gaCookie) {
      const gaValue = gaCookie.split("=")[1];
      const parts = gaValue.split(".");
      if (parts.length > 2) {
        return `${parts[2]}.${parts[3]}`;
      }
    }
  }
  return null;
};


var tempData;
let gg = getClientIdFromCookie();
console.log(gg, 'Google')
if (getTheCookie) {
  // sending exsting value cookie
  tempData = getTheCookie ? parseInt(getTheCookie) : Date.now();
}
else {
  // creating new cookie
  tempData = getTheCookie ? parseInt(getTheCookie) : Date.now();
  Cookies.set('cookieValue', tempData, { expires: 2 }); //expires in 2 days
}


const api = axios.create({
  withCredentials: true,
  baseURL: env.REACT_SERVER_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      logoutCustomer();
      const customError = new Error("Please log in first");
      customError.response = error.response;
      return Promise.reject(customError);
    }

    return Promise.reject(error);
  },
);

api.interceptors.request.use(
  (config) => {
    const accessToken = store.getState().auth.accessToken;

    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    const specificApiUrls = [apiUrls.cart];
    if (specificApiUrls.some(apiUrl => config.url.includes(apiUrl))) {
      config.headers['Tempdata'] = tempData;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// api.interceptors.request.use(
//   (config) => {
//     const state = store.getState();
//     console.log("Auth state:", state.auth);
//     console.log("Admin Token in store:", state.auth?.adminAccessToken);
 
//     // ✅ Tokens from Redux / storage
//     const adminToken =
//       state.auth.adminAccessToken || localStorage.getItem("adminToken");
//     const customerToken =
//       state.auth.accessToken ||
//       JSON.parse(localStorage.getItem("auth") || "{}")?.accessToken;
 
//     console.log("Admin token:", state.auth.adminAccessToken);
 
//     let token = null;
 
//     // ✅ Always prefer admin if available
//     if (adminToken) {
//       token = adminToken;
//       console.log("🔑 Using ADMIN token for:", config.url);
//     } else if (customerToken) {
//       token = customerToken;
//       console.log("🔑 Using CUSTOMER token for:", config.url);
//     }
 
//     // ✅ Decode JWT payload for debug (only if adminToken exists)
//     if (adminToken) {
//       try {
//         console.log("Decoded admin JWT:", JSON.parse(atob(adminToken.split(".")[1])));
//       } catch (err) {
//         console.warn("⚠️ Failed to decode admin token", err);
//       }
//     }
 
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//       console.log("✅ Token attached:", token.substring(0, 20) + "...");
//     } else {
//       console.warn("⚠️ No token found for:", config.url);
//       delete config.headers.Authorization; // avoid sending empty
//     }
 
//     return config;
//   },
//   (error) => Promise.reject(error)
// );
 

export default api;
