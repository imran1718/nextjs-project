// import { setAccessToken, setShowLoginModel, setUserDetails } from "../slices/auth.slice";
// import { setCartProducts, setWishlistProducts } from "../slices/customer.slice";
// import { dispatch } from "../store";
// import { pagePaths } from "../../routes/constant";
// export const logoutCustomer = () => {
//   dispatch(setAccessToken(""));
//   dispatch(setCartProducts([]));
//   dispatch(setWishlistProducts([]));
//   dispatch(setShowLoginModel(false));
//   dispatch(setUserDetails({}));
//   // navigate.push(pagePaths.home);
// };
// auth.action.js
import { setAccessToken, setShowLoginModel, setUserDetails } from "../slices/auth.slice";
import { setCartProducts, setWishlistProducts } from "../slices/customer.slice";
import Cookies from "js-cookie";

export const logoutCustomer = () => (dispatch) => {
  // console.log("Logout triggered");
  dispatch(setAccessToken(""));
  dispatch(setCartProducts([]));
  dispatch(setWishlistProducts([]));
  dispatch(setShowLoginModel(false));
  dispatch(setUserDetails({}));
  localStorage.removeItem("auth");
  localStorage.removeItem("userToken");
  Cookies.remove("cookieValue");
  window.location.reload();
};
