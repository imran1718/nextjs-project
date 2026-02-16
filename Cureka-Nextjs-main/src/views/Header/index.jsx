"use client";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import Autocomplete from 'react-autocomplete';
import { DropdownItem } from "react-bootstrap";
import Alert from "react-bootstrap/Alert";
import Button from "react-bootstrap/Button";
import Collapse from "react-bootstrap/Collapse";
import Dropdown from "react-bootstrap/Dropdown";
import DropdownButton from "react-bootstrap/DropdownButton";
import Modal from "react-bootstrap/Modal";
import Offcanvas from "react-bootstrap/Offcanvas";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Navbar from "../../Navbar/Navbar";
import badgePercent from "../../assets/images/badgepercent.svg";
import home from "../../assets/images/home.svg";
import homeSearch from "../../assets/images/homesearch.png";
import logo from "../../assets/images/logo.svg";
import phone from "../../assets/images/phone-call.svg";
import shoppingCart from "../../assets/images/shoppingcarth.svg";
import user from "../../assets/images/user.svg";
import chat from "../../assets/svg-components/chat.svg";
import email from "../../assets/svg-components/email.svg";
import experts from "../../assets/svg-components/experts.svg";
// import "../../pages/styles/aboutus.module.css";
// import "../../pages/styles/bootstrap.module.css";
// import "../../pages/styles/cart.module.css";
// import "../../pages/styles/common-styles.module.css";
// import "../../pages/styles/contactus.module.css";
// import "../../pages/styles/faq.module.css";
// import "../../pages/styles/font-awesome.min.css";
// import "../../pages/styles/fonts.module.css";
// import "../../pages/styles/footer.module.css";
// import "../../pages/styles/header.module.css";
// import "../../pages/styles/home.module.css";
// import "../../pages/styles/loginmodal.module.css";

import {
  fetchCartProducts,
  fetchConcernsProductsForBrand,
  fetchNestedCategories,
  fetchWishlistProducts,
} from "../../redux/action";
import { logoutCustomer } from "../../redux/action/auth.action";
import { setShowLoginModel } from "../../redux/slices/auth.slice";
import { pagePaths } from "../../routes/constant";
import api from "../../utils/api.utils";
import { apiUrls } from "../../utils/constants/api.constants";
import { commonHeaderFixedHeight, generateUrl } from "../../utils/constants/common.constants";
import useCustomerLoggedIn from "../../utils/hooks/useCustomerLoggedIn";
import UserLogin from "../../pages/login";
import style from "./style.module.scss";
import Image from "next/image";
import SearchAutocomplete from "./SearchAutocomplete";
export default function Header({ showCategoryNavbar = true }) {
  // const [searchParams] = useSearchParams();
    const searchParams = useSearchParams(); // <- NOT array destructuring
  const [category, setCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search_term") || "");
  const [items, setItems] = useState([]);
  const { isLoggedIn, name } = useCustomerLoggedIn();
  const router = useRouter();
  const dispatch = useDispatch();
  const { nestedCategories, cartProducts } = useSelector((state) => state.customer);

  const { showLoginModel } = useSelector((state) => state.auth);
  const [curekaAlert, setCurekaAlert] = useState(true );
  const [offerAlert, setOfferAlert] = useState(true );

  const [openMenus, setOpenMenus] = useState([]);
  const [openSubMenus, setOpenSubMenus] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const handleToggle = (index) => {
    setOpenMenus((prevOpenMenus) => {
      setIsExpanded(!isExpanded);
      const newOpenMenus = [...prevOpenMenus];
      newOpenMenus[index] = !newOpenMenus[index];
      return newOpenMenus;
    });
  };
  const handleToggleSubcat = (subcategoryIndex) => {
    setOpenSubMenus((prevOpenSubMenus) => {
      setIsExpanded(!isExpanded);
      const newOpenSubMenus = [...prevOpenSubMenus];
      newOpenSubMenus[subcategoryIndex] = !newOpenSubMenus[subcategoryIndex];
      return newOpenSubMenus;
    });
  };

  // useEffect(()=>{
  //   if( localStorage.getItem("cureka-alert")){
  //     setCurekaAlert(false)
  //   }
  //   if( localStorage.getItem("offer-alert")){
  //     setOfferAlert(false)
  //   }
  // },[]);

  useEffect(() => {
    const categoryId = searchParams?.get("category_id") || "";
    if (nestedCategories?.length && categoryId) {
      const category = nestedCategories.find((item) => item.id === Number(categoryId));
      setCategory(category || null);
    }
  }, [nestedCategories, searchParams]);

  useEffect(() => {
    dispatch(fetchNestedCategories());
  }, [dispatch]);

  useEffect(() => {
    if (isLoggedIn) {
      dispatch(fetchCartProducts(1));
      dispatch(fetchWishlistProducts(1));
    }
  }, [dispatch, isLoggedIn]);

  const onCategoryChange = (category) => () => {
    setCategory(category);
  };

  function handleSearch(event) {
    setSearchTerm(event.target.value);
  }

  const fetchItems = async (searchTerm) => {
    // Simulate async data fetching, replace with your actual API call
    const response = await api.get(apiUrls.productsSuggestions + "?search_term=" + searchTerm);
    return [
      response.data.brands,
      response.data.categories,
      response.data.subcategories,
      response.data.subsubcategories,
      response.data.products,
      response.data.concerns
    ]
  };
  const handleInputChange = async (event) => {
    const newValue = event.target.value;
    setSearchTerm(newValue);

    if (newValue.length < 3) {
      setItems([]);
      return
    }

    const fetchedItems = await fetchItems(newValue);
    setItems([fetchedItems]);
  };
  const handleSelect = (value) => {
    setSearchTerm(value);
    // Optionally, do something with the selected value
  };


  const onSearchClicked = () => {
    let searchPageUrl = `${pagePaths.products}?search_term=${searchTerm}`;
    if (category?.name) {
      // searchPageUrl += `&category_name=${category?.name}`;
      searchPageUrl += `&category_id=${category?.id}`;
    }
    router.push(encodeURI(searchPageUrl));
  };

  const onSearchFormSubmit = (e) => {
    e.preventDefault();
    onSearchClicked();
  };

  const handleCloseLoginModel = () => dispatch(setShowLoginModel(false));
  const handleShowLoginModel = () => dispatch(setShowLoginModel(true));

  // const [showRightSliderModal, setShowRightSliderModal] = useState(false);

  // const handleShowRightSliderModal = () => setShowRightSliderModal(true);
  // const handleCloseRightSliderModal = () => setShowRightSliderModal(false);

  const navigateTo = (path) => () => {
    router.push(path);
  };
  const [open, setOpen] = useState(false);
  const [nutrition, setNutrition] = useState(false);
  const [protein, setProtein] = useState(false);
  const [gainers, setGainers] = useState(false);
  const [foods, setFoods] = useState(false);
  const [acids, setAcids] = useState(false);
  const [vitamins, setVitamins] = useState(false);
  const [minerals, setMinerals] = useState(false);
  const [health, setHealth] = useState(false);
  const [supplements, setSupplements] = useState(false);
  const [weight, setWeight] = useState(false);
  const [workout, setWorkout] = useState(false);
  const [devices, setDevices] = useState(false);
  const [herbal, setHerbal] = useState(false);
  const [wellness, setWellness] = useState(false);
  const [relief, setRelief] = useState(false);
  const [hair, setHair] = useState(false);
  const [skin, setSkin] = useState(false);
  const [elderly, setEldery] = useState(false);
  const [sexual, setSexual] = useState(false);
  const [protein1, setProtein1] = useState(false);
  const [protein2, setProtein2] = useState(false);
  const [protein3, setProtein3] = useState(false);
  const [protein4, setProtein4] = useState(false);
  const [protein5, setProtein5] = useState(false);
  const [protein6, setProtein6] = useState(false);
  const [protein7, setProtein7] = useState(false);
  const [protein8, setProtein8] = useState(false);
  const [show, setShow] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [marginTop, setMarginTop] = useState(commonHeaderFixedHeight);

  const handleConcernsProducts = (item) => {
    dispatch(fetchConcernsProductsForBrand({ item })); // this is function copy from concerns 
    router("/product-brands/" + item)
    // dispatch(fetchConcerns());
  }

  const handleAlert = (name) => {
    // if( name == "cureka-alert"){
    //   setCurekaAlert(false);
    //   localStorage.setItem("cureka-alert", false);
    // }
    // if( name == "offer-alert"){
    //   setOfferAlert(false);
    //   localStorage.setItem("offer-alert", false);
    // }
    setMarginTop(marginTop - 39);
    setShowLoginModel(false);
  }

  // // Function to preprocess and encode concern names
  // const preprocessConcernName = (name) => {
  //   // Replace spaces and slashes with hyphens
  //   let formattedName = name.replace(/\s+/g, '-').replace(/\//g, '-');
  //   // Collapse multiple hyphens into one
  //   formattedName = formattedName.replace(/-+/g, '-');

  //   return encodeURIComponent(formattedName);
  // };
  const preprocessConcernName = (name) => {
    if (!name) return '';

    // Convert to lowercase and replace spaces/special chars with hyphens
    return name.toString().toLowerCase()
      .replace(/\s+/g, '-')       // Replace spaces with hyphens
      .replace(/[^\w-]+/g, '')    // Remove all non-word chars except hyphens
      .replace(/--+/g, '-')       // Replace multiple hyphens with single
      .replace(/^-+/, '')         // Trim hyphens from start
      .replace(/-+$/, '');        // Trim hyphens from end
  };

  const [showCurekaAlert, setShowCurekaAlert] = useState(true);
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 150) { // Adjust this value as needed
        setShowCurekaAlert(false);
      } else {
        setShowCurekaAlert(true);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);


  const handleLogout = () => {
    // Call your logout action
    dispatch(logoutCustomer());
    // Close the login modal
    setShowLoginModel(false);
    // Navigate to the home page
    router.push("/");
  };

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) return null; // avoid mismatch

  return (
    <>
      <div className="container-fluid header-border header-fixed px-0" >
        {showCurekaAlert &&
          <>
            <div className="blue-wrapper" id="cureka-alert">
              <Alert variant="" onClose={()=> handleAlert("cureka-alert")} dismissible>
                <p className="india-heading mb-0">
                  <strong>Cureka: </strong>
                  <span className="india-color">{"India's"}</span> No.1 Preventive Healthcare Store.
                </p>
              </Alert>
            </div>

            <div className="offers-wrapper" id="offers-alert">
              <Alert variant="" onClose={()=> handleAlert("offer-alert")} dismissible>
                <p className="offers-heading mb-0">
                  Limited Period Offer:{" "}
                  <span className="get-offers">
                    Get 10% off + extra 8% off on Nutrition Products &amp; more offers.
                  </span>
                  &nbsp;
                  <a href="/" className="explore">
                    Explore
                  </a>
                </p>
              </Alert>
            </div>
          </>
        }

        <div className="container" id="header">
          <nav className="navbar navbar-expand-lg navbar-light bg-white justify-content-between align-items-center px-0">
            <div className="mobilelogo">
              <Button className="navbar-toggler" data-target="#mySidenav" onClick={handleShow}>
                <FontAwesomeIcon icon={faBars} size="lg" style={{ color: "#696f72" }} />
              </Button>
              <Link className="navbar-brand" href="/">
                <Image
                  className="img-responsive d-block"
                  src={logo}
                  width={112}
                  height={47}
                  alt="cureka-logo"
                />
              </Link>
            </div>
           {/* ✅ Wrap all nav-items inside a proper <ul> */}
            <div className="cart-icon">
              <ul className="pl-0 d-flex">
                <li className="nav-item d-lg-none d-block">
                  {!isLoggedIn ? (
                    <a className="nav-link " data-toggle="modal" onClick={handleShowLoginModel}>
                      <Image
                        className="img-fluid mr-2"
                        src={user}
                        width={20}
                        height={20}
                        alt="badge"
                      />
                      Hello, Login
                    </a>
                  ) : (
                    <div className={style.userDropdown}>
                      <Image
                        className="img-fluid mr-2"
                        src={user}
                        width={20}
                        height={20}
                        alt="badge"
                      />
                      <DropdownButton
                        menuVariant="dark"
                        title={name}
                        className={style.userDropdownBtn}
                        style={{ zIndex: "100000" }}
                      >
                        <Dropdown.Item onClick={navigateTo(pagePaths.myAccount)}>
                          My Account
                        </Dropdown.Item>
                        <Dropdown.Item onClick={navigateTo(pagePaths.myOrders)}>
                          My Orders
                        </Dropdown.Item>
                        <Dropdown.Item onClick={navigateTo(pagePaths.myWishlist)}>
                          My Wishlist
                        </Dropdown.Item>
                        <Dropdown.Item onClick={handleLogout}>Log Out</Dropdown.Item>
                      </DropdownButton>
                    </div>
                  )}
                </li>
                <li className="nav-item d-lg-none d-block">
                  <Link className="nav-link" href={pagePaths.cart}>
                    <div className={style.cartItemBadge}>
                      <Image
                        className="img-fluid mr-2"
                        src={shoppingCart}
                        width={20}
                        height={20}
                        alt="cart"
                      />
                      <div className={style.cartItemBadgeCount}>
                        {typeof cartProducts?.length === "number" ? cartProducts.length : 0}
                      </div>
                    </div>
                  </Link>
                </li>
              </ul>
            </div>
            <div className="d-none d-lg-block">
              <ul className="navbar-nav align-items-center">
                <li className="nav-item">
                  <div className="form-group mb-0">
                   
                    <SearchAutocomplete
                      searchTerm={searchTerm}
                      onInputChange={handleInputChange}
                      onSearchClicked={onSearchClicked}
                      items={items}
                      showCurekaAlert={showCurekaAlert}
                      preprocessConcernName={preprocessConcernName}
                      router={router}
                      inputProps={{
                        id: "search-key",
                        placeholder: 'Search For "Skin Care"',
                        className: "form-control border-0",
                      }}
                    />
                  </div>
                </li>
 
                <li className="nav-item">
                  <Link className="nav-link" href="/offers">
                    <Image
                      className="img-fluid mr-2 d-lg-block d-none"
                      src={badgePercent}
                      width={20}
                      height={20}
                      alt="badge"
                    />
                    Offers
                  </Link>
                </li>
                {/* <li className="nav-item">
                  <Link className="nav-link" href="/doctor-consultation/my-consultation">
                    My Consultation
                  </Link>
                </li> */}
 
                <li className="nav-item">
                  {!isLoggedIn ? (
                    <a
                      className="nav-link"
                      data-toggle="modal"
                      style={{ cursor: "pointer" }}
                      onClick={handleShowLoginModel}
                    >
                      <Image
                        className="img-fluid mr-2"
                        src={user}
                        width={20}
                        height={20}
                        alt="login"
                      />
                      Hello, Login
                    </a>
                  ) : (
                    <div className={style.userDropdown}>
                      <Image
                        className="img-fluid mr-2"
                        src={user}
                        width={20}
                        height={20}
                        alt="user"
                      />
                      <DropdownButton
                        menuVariant="dark"
                        title={name}
                        className={style.userDropdownBtn}
                      >
                        <Dropdown.Item onClick={navigateTo(pagePaths.myAccount)}>
                          My Account
                        </Dropdown.Item>
                        <Dropdown.Item onClick={navigateTo(pagePaths.myOrders)}>
                          My Orders
                        </Dropdown.Item>
                        <Dropdown.Item onClick={navigateTo(pagePaths.myWishlist)}>
                          My Wishlist
                        </Dropdown.Item>
                        <Dropdown.Item onClick={handleLogout}>Log Out</Dropdown.Item>
                      </DropdownButton>
                    </div>
                  )}
                </li>
 
                <li className="nav-item">
                  <Link className="nav-link" href={pagePaths.cart}>
                    <div className={style.cartItemBadge}>
                      <Image
                        className="img-fluid mr-2"
                        src={shoppingCart}
                        width={20}
                        height={20}
                        alt="cart"
                      />
                      {/* <div className={style.cartItemBadgeCount}>
                        {typeof cartProducts?.length === "number" ? cartProducts.length : 0}
                      </div> */}
                      {cartProducts?.length > 0 && (
  <div className={style.cartItemBadgeCount}>
    {cartProducts.length}
  </div>
)}
                    </div>
                    Cart
                  </Link>
                </li>
 
                <li className="nav-item">
                  <div id="helpdesk">
                    <DropdownButton title="Help Desk">
                      <div className="d-flex">
                      {/* <div className="row"> */}
                        {/* <div className="col-sm-6"> */}
                        <div className="col-sm-6">
                          <h2 className="section">Contact Us</h2>
                          <Dropdown.Item href="https://api.whatsapp.com/send?phone=917200150536" className="d-flex">
                            <Image className="img-fluid mr-2 d-lg-block d-none" src={chat} width={20} height={20} alt="chat" />
                            Chat with Us
                          </Dropdown.Item>
                          <Dropdown.Item href="mailto:care@cureka.com" className="d-flex">
                            <Image className="img-fluid mr-2 d-lg-block d-none" src={email} width={20} height={20} alt="email" />
                            Email
                          </Dropdown.Item>
                          <Dropdown.Item href="https://api.whatsapp.com/send?phone=917200150536" className="d-flex">
                            <Image className="img-fluid mr-2 d-lg-block d-none" src={experts} width={20} height={20} alt="experts" />
                            Ask our Experts
                          </Dropdown.Item>
                        </div>
                        <div className="col-sm-6 border-left ml-2">
                          <h2 className="section">Helpful Links</h2>
                          <Dropdown.Item href="/track-order" className="d-flex">Track your order</Dropdown.Item>
                          <Dropdown.Item href="/privacy-policy" className="d-flex">Privacy Policy</Dropdown.Item>
                          <Dropdown.Item href="/faq" className="d-flex">FAQ's</Dropdown.Item>
                        </div>
                      </div>
                      <div className="contactus p-3 mx-2 mt-3">
                        <p className="section mb-2">For Support & Order Enquiries</p>
                        <a className="review-heading" href="tel:+91 9655928004">Call Us at: +91 9655928004</a>
                        <p className="review-heading">Mon to Sat - 10:00 AM to 06:00 PM</p>
                      </div>
                    </DropdownButton>
                  </div>
                </li>
              </ul>
            </div>

          </nav>
          <div className="container px-0 d-block d-lg-none">
            <ul className="list-unstyled mobile-dropdown border-0 d-flex-column">

              <div
                className="text-links d-lg-flex d-flex-column sidenav"
                id="mySidenav"
                style={{}}
              >
                <Offcanvas show={show} onHide={handleClose} className="sidenav-body">
                  <div className="blue-wrapper" style={{ padding: '10px' }}></div>
                  <Offcanvas.Body>
                    {" "}

                    <li className="nav-item">
                      <div
                        className="panel-group border-bottom"
                        id="accordion"
                        role="tablist"
                        aria-multiselectable="true"
                      >
                        <Button
                          title={category?.name || "All"}
                          className="category-btn accord"
                          onClick={() => setOpen(!open)}
                          aria-controls="collapse-allcategory"
                          aria-expanded={open}
                        >
                          All Categories
                          <i className={open ? "fas fa-minus" : "fas fa-plus"}></i>
                        </Button>
                        <Collapse in={open}>
                          <div
                            id="collapse-allcategory"
                            className="panel-collapse collapse in"
                            role="tabpanel"
                            aria-labelledby="heading-category"
                          >
                            <div
                              className="panel-group"
                              id="accordion"
                              role="tablist"
                              aria-multiselectable="true"
                            >
                              {!!nestedCategories.length &&
                                nestedCategories?.map((cat, index) => {
                                  const isMenuOpen = openMenus[index];
                                  return (
                                    <div key={cat.id}>
                                      <div className="panel panel-default">
                                        <div className="d-flex justify-content-between">
                                          <DropdownItem
                                            className="category-btns"
                                            key={cat.id}
                                            onClick={() => handleToggle(index)}
                                          >
                                            <Link href={`/product-category/${cat.category_slug}`}>
                                              <h2 className="items-title">{cat.name}</h2>
                                            </Link>
                                            {cat.sub_categories.length > 0 && (
                                              <i
                                                className={
                                                  isMenuOpen ? "fas fa-minus" : "fas fa-plus"
                                                }
                                              ></i>
                                            )}
                                          </DropdownItem>
                                        </div>

                                        {cat.sub_categories.length > 0 &&
                                          cat.sub_categories?.map((subcat, subcategoryIndex) => {
                                            const isSubMenuOpen = openSubMenus[subcategoryIndex];
                                            return (
                                              <div key={subcat.id}>
                                                <Collapse
                                                  style={{ display: isMenuOpen ? "block" : "none" }}
                                                >
                                                  <div
                                                    id="collapse-subcategory"
                                                    className="panel-collapse collapse in"
                                                    role="tabpanel"
                                                    aria-labelledby="heading-category"
                                                  >
                                                    <div
                                                      className="panel-group"
                                                      id="accordion"
                                                      role="tablist"
                                                      aria-multiselectable="true"
                                                    >
                                                      <div className="panel panel-default panel-title">
                                                        <div className="d-flex justify-content-between">
                                                          <DropdownItem
                                                            className="category-btns"
                                                            key={subcat.id}
                                                            aria-controls="collapse-subcategory"
                                                            onClick={() =>
                                                              handleToggleSubcat(subcategoryIndex)
                                                            }
                                                          >
                                                            <Link
                                                              href={`/product-category/${cat.category_slug}/${subcat.sub_category_slug}`}
                                                            >
                                                              <h2 className="items-title">
                                                                {subcat.name}
                                                              </h2>
                                                            </Link>
                                                            {subcat.sub_sub_categories.length >
                                                              0 && (
                                                                <i
                                                                  className={
                                                                    isSubMenuOpen
                                                                      ? "fas fa-minus"
                                                                      : "fas fa-plus"
                                                                  }
                                                                ></i>
                                                              )}
                                                          </DropdownItem>
                                                        </div>

                                                        {subcat.sub_sub_categories.length > 0 &&
                                                          subcat.sub_sub_categories?.map(
                                                            (subsubcat) => {
                                                              return (
                                                                <Collapse
                                                                  style={{
                                                                    display: openSubMenus[
                                                                      subcategoryIndex
                                                                    ]
                                                                      ? "block"
                                                                      : "none",
                                                                  }}
                                                                >
                                                                  <div
                                                                    id="collapse-subsubcategory"
                                                                    className="panel-collapse collapse in"
                                                                    role="tabpanel"
                                                                    aria-labelledby="heading-category"
                                                                  >
                                                                    <div
                                                                      className="panel-group"
                                                                      id="accordion"
                                                                      role="tablist"
                                                                      aria-multiselectable="true"
                                                                    >
                                                                      <div className="panel panel-default panel-title">
                                                                        <DropdownItem
                                                                          className="category-btns"
                                                                          key={subsubcat.name}
                                                                          onClick={() =>
                                                                            setShow(!show)
                                                                          }
                                                                          aria-controls="collapse-subsubcategory"
                                                                        >
                                                                          <Link
                                                                            className="mobile-items"
                                                                            href={`/product-category/${cat.category_slug}/${subcat.sub_category_slug}/${subsubcat.sub_sub_category_slug}`}
                                                                          >
                                                                            {subsubcat.name}
                                                                          </Link>
                                                                        </DropdownItem>
                                                                      </div>
                                                                    </div>
                                                                  </div>
                                                                </Collapse>
                                                              );
                                                            },
                                                          )}
                                                      </div>
                                                    </div>
                                                  </div>
                                                </Collapse>
                                              </div>
                                            );
                                          })}
                                      </div>
                                    </div>
                                  );
                                })}
                            </div>
                          </div>
                        </Collapse>
                      </div>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link-item border-bottom" href="/offers">
                        Offers
                      </Link>
                    </li>
                    <li className="nav-item">
                      <div id="helpdesk">
                        <div className="col-12">
                          <div className="row">
                            <a
                              href="https://api.whatsapp.com/send?phone=917200150536"
                              className="nav-link-item border-bottom"
                            >
                              <Image
                                className="img-fluid mr-2 d-lg-block d-none"
                                src={chat}
                                width={20}
                                height={20}
                                alt="chat"
                              />
                              Chat with Us
                            </a>

                            <a
                              href="https://api.whatsapp.com/send?phone=917200150536"
                              className="nav-link-item border-bottom"
                            >
                              <Image
                                className="img-fluid mr-2 d-lg-block d-none"
                                src={experts}
                                width={20}
                                height={20}
                                alt="experts"
                              />
                              Ask our Experts
                            </a>
                            <a href="/track-order" className="nav-link-item border-bottom">
                              Track your order
                            </a>
                            <a href="/privacy-policy" className="nav-link-item border-bottom">
                              Privacy Policy
                            </a>
                            <a href="/faq" className="nav-link-item border-bottom">
                              FAQ's
                            </a>
                          </div>
                          <div class="row">
                            <h2 className="nav-link-item border-bottom fw-bold">Contact Us</h2>
                            <div className="row justify-content-center align=items-center px-0 border-bottom">
                              <div className="col py-3 px-2 border-right">
                                <Image
                                  className="img-fluid mx-auto d-block"
                                  src={phone}
                                  width={17}
                                  height={17}
                                  alt="phone"
                                />
                                <a className="sidenavicons" href="tel:+91 9655928004">
                                  Call/Text
                                </a>
                              </div>
                              <div className="py-3 px-2 col border-right">
                                <Image
                                  className="img-fluid mx-auto d-block"
                                  src={email}
                                  width={17}
                                  height={17}
                                  alt="email"
                                />
                                <a
                                  href="mailto:care@cureka.com"
                                  className="sidenavicons"
                                >
                                  Email Us
                                </a>
                              </div>
                              <div className="py-3 px-2 col">
                                <Image
                                  className="img-fluid mx-auto d-block"
                                  src={home}
                                  width={17}
                                  height={17}
                                  alt="home"
                                />
                                <a className="sidenavicons" href="/">
                                  Home
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  </Offcanvas.Body>
                  <Offcanvas.Header closeButton>
                    <span>CLOSE</span>
                  </Offcanvas.Header>
                </Offcanvas>
              </div>
              <li className="nav-item">
                <div className="form-group mb-0">
                  <SearchAutocomplete
                    searchTerm={searchTerm}
                    onInputChange={handleInputChange}
                    onSearchClicked={onSearchClicked}
                    items={items}
                    showCurekaAlert={showCurekaAlert}
                    preprocessConcernName={preprocessConcernName}
                    router={router}
                    inputProps={{
                      id: "search-key",
                      placeholder: 'Search For "Skin Care"',
                      className: "form-control border-0",
                    }}
                  />
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="d-lg-block d-none" style={{ marginTop: "155px" }}>{null}</div>
      {showCategoryNavbar && <Navbar />}

      <Modal
        show={showLoginModel}
        onHide={handleCloseLoginModel}
        dialogClassName="right_slidemodal-slider"
        id="loginModal"
        backdrop="static"
        keyboard={false}
      >
        <div className="blue-wrapper" style={{ padding: 15 }}></div>
        <Modal.Body>
          <UserLogin handleCloseLoginModel={handleCloseLoginModel} />
        </Modal.Body>
        <Modal.Header closeButton></Modal.Header>
      </Modal>
    </>
  );
}
