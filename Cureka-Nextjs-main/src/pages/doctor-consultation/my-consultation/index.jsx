import { useEffect, useState } from "react";
import Alert from "react-bootstrap/Alert";
//import "react-caroussel/dist/index.css";
import Head from "next/head";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import Link from "next/link";
import { useRouter } from "next/router";
// import "../../../css/header.css";
// import "../../../css/offers.css";
import {
  fetchCoupons,
  fetchMultipleAdds,
  fetchNestedCategories,
  fetchSingleAdds,
} from "../../../redux/action";
import { pagePaths } from "../../../routes/constant";
import useCustomerLoggedIn from "../../../utils/hooks/useCustomerLoggedIn";
import Footer from "../../../views/Footer";
import ScrollToTop from "../../../views/ScrollToTop";
// import {
//   Category,
//   MultiImgs,
//   Symptoms,
//   WhyChoose,
//   WhyChooseus,
//   leftFAQ,
//   rightFAQs,
// } from "./CategoryData";
import Header from "../../../views/Header";
// import "./consultation.scss";
import Image from "next/image";
import { Accordion } from "react-bootstrap";
import DermatologistImg from "../../../assets/images/consultation/category/Dermatologist.svg";
import GeneralImg from "../../../assets/images/consultation/category/General.svg";
import GynecologistImg from "../../../assets/images/consultation/category/Gynecologist.svg";
import OrthopedicImg from "../../../assets/images/consultation/category/Orthopedic.svg";
import PediatricianImg from "../../../assets/images/consultation/category/Pediatrician.svg";
import PsychiatristImg from "../../../assets/images/consultation/category/Psychiatrist.svg";
import ENTImg from "../../../assets/images/consultation/category/ENT.svg";
import DentistImg from "../../../assets/images/consultation/category/Dentist.svg";
import NeurologyImg from "../../../assets/images/consultation/category/Neurology.svg";
import NephrologyImg from "../../../assets/images/consultation/category/Nephrology.svg";
import UrologyImg from "../../../assets/images/consultation/category/Urology.svg";
import PulmonologyImg from "../../../assets/images/consultation/category/Pulmonology.svg";
import InfectiousImg from "../../../assets/images/consultation/category/Infectious.svg";
import MedicalImg from "../../../assets/images/consultation/category/Medical.svg";
import DiabetologyImg from "../../../assets/images/consultation/category/Diabetology.svg";
import GastroenterologyImg from "../../../assets/images/consultation/category/Gastroenterology.svg";
import OphthalmologyImg from "../../../assets/images/consultation/category/Ophthalmology.svg";
import RheumatologyImg from "../../../assets/images/consultation/category/Rheumatology.svg";
import EndocrinologyImg from "../../../assets/images/consultation/category/Endocrinology.svg";
import PsychologyImg from "../../../assets/images/consultation/category/Psychology.svg";

import hairfallImg from "../../../assets/images/consultation/hairfall.svg";
import acidityImg from "../../../assets/images/consultation/acidity.svg";
import SleepAnxietyImg from "../../../assets/images/consultation/SleepAnxiety.svg";

import feverImg from "../../../assets/images/consultation/symptoms/Fever.svg";
import skinImg from "../../../assets/images/consultation/symptoms/Skin.svg";
import stomachImg from "../../../assets/images/consultation/symptoms/stomach.svg";
import jointImg from "../../../assets/images/consultation/symptoms/joint.svg";
import hairfalImg from "../../../assets/images/consultation/symptoms/hairfall.svg";
import earImg from "../../../assets/images/consultation/symptoms/earpain.svg";
import ThyroidImg from "../../../assets/images/consultation/symptoms/thyroid.svg";
import ToothacheImg from "../../../assets/images/consultation/symptoms/toothache.svg";
import FrequentImg from "../../../assets/images/consultation/symptoms/infection.svg";
import SleepIssuesImg from "../../../assets/images/consultation/symptoms/sleepissues.svg";

import doctorsImg from "../../../assets/images/consultation/whychoose/Doctors.svg";
import ConsultationImg from "../../../assets/images/consultation/whychoose/Consultation.svg";
import PrivacyImg from "../../../assets/images/consultation/whychoose/Privacy.svg";
import SupportImg from "../../../assets/images/consultation/whychoose/Support.svg";
import priceImg from "../../../assets/images/consultation/whychoose/Privacy.svg";
import RebookingImg from "../../../assets/images/consultation/whychoose/Rebooking.svg";
import AccessImg from "../../../assets/images/consultation/whychoose/Access.svg";
const Category = [
  { id: 1, label: "General Physician", img: GeneralImg, link: "/doctor-consultation/general-physician", alt:"General Physician" },
];
const MultiImgs = [
  { id: 1, img: hairfallImg },
  { id: 2, img: acidityImg },
  { id: 3, img: SleepAnxietyImg },
];

const Symptoms = [
  { id: 1, label: "Fever & Cold", img: feverImg },
  { id: 2, label: "Skin Rashes / Acne", img: skinImg },
  { id: 3, label: "Stomach Pain", img: stomachImg },
  { id: 4, label: "Joint / Back Pain", img: jointImg },
  { id: 5, label: "Hair Fall", img: hairfalImg },
  { id: 6, label: "Ear Pain / Hearing Issues", img: earImg },
  { id: 7, label: "Thyroid Symptoms", img: ThyroidImg },
  { id: 8, label: "Toothache", img: ToothacheImg },
  { id: 9, label: "Frequent  Infections", img: FrequentImg },
  { id: 10, label: "Sleep Issues", img: SleepIssuesImg },
];

const WhyChoose = [
  { id: 1, img: doctorsImg, text: "Verified Doctors", subtext: "All doctors are certified, experienced & background-verified.", bgColor: "#EADBFF", borderColor: "#5F21B5", textColor: "#5F21B5" },
  { id: 2, img: ConsultationImg, text: "Instant Consultation", subtext: "Connect with a doctor within minutes – anytime, anywhere.", bgColor: "#DEFFF3", borderColor: "#1D976C", textColor: "#1D976C" },
  { id: 3, img: PrivacyImg, text: "100% Privacy", subtext: "Your consultations are confidential and fully encrypted.", bgColor: "#FFF0E8", borderColor: "#E75204", textColor: "#E75204" },
  { id: 4, img: SupportImg, text: "Multilingual Support", subtext: "Talk to doctors in your preferred language.", bgColor: "#FDEEFF", borderColor: "#C247CE", textColor: "#C247CE" },
];

const WhyChooseus = [
  { id: 1, img: priceImg, label: "Affordable Priced", subtext: "Consult top specialists starting at just ₹299." },
  { id: 2, img: RebookingImg, label: "Easy Rebooking", subtext: "Revisit previously consulted doctors in one tap." },
  { id: 3, img: AccessImg, label: "24x7 Access", subtext: "Day or night, medical help is always available." },
];

const leftFAQ = [
  { question: "How do I book a consultation with a doctor?", answer: "You can search for a doctor by name, specialty, or symptoms and tap on 'Book Consultation.' Choose your preferred time and complete the booking." },
  { question: "Can I talk to a doctor immediately?", answer: "Yes, based on doctor availability." },
  { question: "Are the doctors verified?", answer: "All doctors are certified, experienced & background-verified." },
  { question: "Will I receive a prescription after consultation?", answer: "Yes, you will receive a valid digital prescription." },
  { question: "Is my information kept private?", answer: "All consultations are confidential and encrypted." },
  { question: "What if I miss my appointment?", answer: "You can reschedule from your dashboard." },
  { question: "Can I consult again with the same doctor?", answer: "Yes, you can revisit doctors from your history." },
  { question: "Which payment methods are accepted?", answer: "All major credit/debit cards, UPI, and wallets are supported." },
];

const rightFAQs = [
  { question: "Can I talk to a doctor immediately without booking a slot?", answer: "Some doctors offer 'Instant Consult' based on availability." },
  { question: "What devices can I use for online consultation?", answer: "Smartphones, tablets, or computers with internet access." },
  { question: "Will the doctor be able to diagnose without physical tests?", answer: "Yes, based on your symptoms, but some cases may need offline tests." },
  { question: "Can I upload past reports or prescriptions before the call?", answer: "Yes, there's an option to upload reports before starting the call." },
  { question: "Are video calls mandatory for consultation?", answer: "Not always. Some doctors offer audio/text consultations too." },
  { question: "Will the doctor follow up after the consultation?", answer: "Follow-ups are available based on the doctor’s settings." },
  { question: "Is language support available for consultations?", answer: "Yes, many doctors offer multilingual consultations." },
  { question: "Can I book consultations for chronic disease management?", answer: "Yes, we offer packages for long-term management." },
];

export default function Consultation() {
  const dispatch = useDispatch();
  const { coupons } = useSelector((state) => state.admin);
  const [localStateCoupons, setLocalStateCoupons] = useState([]);
  const [showLoadMore, setShowLoadMore] = useState(false);
  const {
    multipleAdds,
    singleAdds,
    curatedAdds: { CURATED, YOURSELF },
  } = useSelector((state) => state.admin);
  const [isVisible, setIsVisible] = useState(false);
  const { isLoggedIn, name } = useCustomerLoggedIn();
  const [items, setItems] = useState([]);
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState(router.query.search_term || "");
  const { nestedCategories, cartProducts } = useSelector(
    (state) => state.customer
  );
  const [show, setShow] = useState(false);
  const [category, setCategory] = useState(null);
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

  useEffect(() => {
    dispatch(fetchCoupons());
    dispatch(fetchSingleAdds("isActive"));
    dispatch(fetchMultipleAdds("isActive"));
  }, [dispatch]);

  const loadMoreReviews = () => {
    setLocalStateCoupons(coupons);
    setShowLoadMore(false);
  };

  useEffect(() => {
    dispatch(fetchNestedCategories());
  }, [dispatch]);

  const onSearchFormSubmit = (e) => {
    e.preventDefault();
    onSearchClicked();
  };

  const copyToClipboard = (couponCode) => {
    navigator.clipboard.writeText(couponCode);
    toast.success("Coupon code copied successfully");
  };

  const handleScroll = () => {
    if (window.scrollY > 200) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const handleAlert = () => {
    setMarginTop(marginTop - 39);
    setShowLoginModel(false);
  };

  useEffect(() => {
    const categoryId = router.query.category_id || "";
    if (nestedCategories?.length && categoryId) {
      const category = nestedCategories.find(
        (item) => item.id === Number(categoryId)
      );
      setCategory(category || null);
    }
  }, [nestedCategories, router.query]);

  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);
  const [showCurekaAlert, setShowCurekaAlert] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (scrollPosition > 150) {
        setShowCurekaAlert(false);
      } else {
        setShowCurekaAlert(true);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleSearch(event) {
    setSearchTerm(event.target.value);
  }

  const fetchItems = async (searchTerm) => {
    const response = await api.get(
      apiUrls.productsSuggestions + "?search_term=" + searchTerm
    );
    return [
      response.data.brands,
      response.data.categories,
      response.data.products,
      response.data.concerns,
    ];
  };

  const handleInputChange = async (event) => {
    const newValue = event.target.value;
    setSearchTerm(newValue);
    if (newValue.length < 3) {
      setItems([]);
      return;
    }
    const fetchedItems = await fetchItems(newValue);
    setItems([fetchedItems]);
  };

  const handleSelect = (value) => {
    setSearchTerm(value);
  };

  const onSearchClicked = () => {
    let searchPageUrl = `${pagePaths.products}?search_term=${searchTerm}`;
    if (category?.name) {
      searchPageUrl += `&category_id=${category?.id}`;
    }
    router.push(encodeURI(searchPageUrl));
  };

  const handleShowLoginModel = () => dispatch(setShowLoginModel(true));

  return (
    <>
      {" "}
      <Head>
        {" "}
        <title>Offers - Cureka - Online Health Care Products Shop</title>{" "}
        <meta
          name="description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />
        <Link
          rel="canonical"
          href={typeof window !== "undefined" ? window.location.href : ""}
        />
        <meta
          property="og:url"
          content={typeof window !== "undefined" ? window.location.href : ""}
        />{" "}
        <meta property="og:type" content="website" />{" "}
        <meta property="og:title" content="Cureka" />{" "}
        <meta
          property="og:description"
          content="Offers - Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts"
        />{" "}
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />{" "}
      </Head>
      <div id="main-window" style={{ position: "relative" }}>
        {/* <div class="overflow-auto" style="position: fixed; z-index: 9999; inset: 16px; pointer-events: none;"></div> */}
        {/* <div className="container-fluid header-border header-fixed px-0"> */}
        <div className="px-0">
          {showCurekaAlert && (
            <>
              <div className="blue-wrapper" id="cureka-alert">
                <Alert variant="" onClose={handleAlert} dismissible>
                  <p className="india-heading mb-0">
                    <strong>Cureka: </strong>
                    <span className="india-color">{"India's"}</span> No.1
                    Preventive Healthcare Store.
                  </p>
                </Alert>
              </div>
              <div className="offers-wrapper" id="offers-alert">
                <Alert variant="" onClose={handleAlert} dismissible>
                  <p className="offers-heading mb-0">
                    Limited Period Offer:{" "}
                    <span className="get-offers">
                      Get 10% off + extra 8% off on Nutrition Products &amp;
                      more offers.
                    </span>
                    &nbsp;
                    <Link href="/" className="explore">
                      Explore
                    </Link>
                  </p>
                </Alert>
              </div>
            </>
          )}

          <Header showCategoryNavbar={false}/>
        </div>

        {/* <div className="d-lg-block d-none" style={{ marginTop: "155px" }}> */}
        <div className="d-lg-block d-none" >
          {null}
        </div>

        <div className="container">
          <div className="row home-section">
            <div className="col-lg-9 px-lg-0">
              <div id="home-carousel">
                {multipleAdds.length > 0 && (
                  <Carousel
                    showStatus={false}
                    showThumbs={false}
                    autoPlay
                    infiniteLoop
                  >
                    {multipleAdds.map((MultipleAdd, i) => (
                      <div key={i}>
                        <Link
                          href={MultipleAdd.url}
                          className="text-decoration-none"
                        >
                          <Image
                            className="img-fluid mx-auto d-block"
                            itemID={MultipleAdd.id}
                            src={MultipleAdd.image}
                            width={880}
                            height={284}
                            alt="homebanner"
                          />
                        </Link>
                      </div>
                    ))}
                  </Carousel>
                )}
              </div>
            </div>

            <div className="col-lg-3 d-lg-block d-none">
              {singleAdds.map((singleAdds, item) => (
                <div key={item}>
                  <Link href={singleAdds.url} className="text-decoration-none">
                    <Image
                      src={singleAdds.image}
                      width={320}
                      height={284}
                      className="img-fluid woman women-height mx-auto"
                      alt={singleAdds.url}
                    />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="doctors-heading">Find a Doctor by Category</h2>
            <div className="d-flex flex-wrap">
              {Category.map((Category, i) => (
                <div className="doctor-category" key={i}>
                  <Link
                    href={Category.link}
                    className="text-decoration-none category-widget" >
                    <Image
                      src={Category.img}
                      width={64}
                      height={64}
                      className="img-fluid mx-auto d-block"
                      alt={Category.alt}
                    />
                  </Link>
                  <Link href="#" className="categorylable">
                    {Category.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div className="row mt-4">
            <div className="d-flex">
              {MultiImgs.map((MultiImgs, i) => (
                <div className="col-xl-4" key={i}>
                  <Link href="#">
                    <Image
                      src={MultiImgs.img}
                      className="img-fluid mx-auto d-block"
                      alt="monsoon"
                      //   width={}
                      // height={}
                    />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="doctors-heading">Consult by Symptoms</h2>
            <div className="d-flex flex-wrap">
              {Symptoms.map((Symptoms, i) => (
                <div className="doctor-category" key={i}>
                  <Link
                    href="#"
                    className="text-decoration-none category-widget"
                  >
                    <Image
                      src={Symptoms.img}
                      className="img-fluid mx-auto d-block"
                      alt="monsoon"
                      //   width={64}
                      //   height={64}
                    />
                  </Link>
                  <Link href="#" className="categorylable">
                    {Symptoms.label}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-2 bg-section">
          {/* <div className="container row px-4 py-4"> */}
          <div className="container">
            <h2 className="doctors-heading mb-4">Why Choose Us?</h2>
            <div className="d-flex flex-wrap">
              {WhyChoose.map((item) => (
                <div className="col-xl-3 col-lg-4 col-md-6 mb-4" key={item.id}>
                  <div
                    className="p-3 rounded-4 shadow-sm h-100"
                    style={{
                      backgroundColor: item.bgColor,
                      border: `2px solid ${item.borderColor}`,
                    }}
                  >
                    <Link href="#">
                      <Image
                        src={item.img}
                        className="img-fluid d-block mb-3"
                        alt={item.text}
                        width={64}
                        height={64}
                      />
                    </Link>
                    <Link
                      href="#"
                      className="fw-semibold fs-5"
                      style={{ color: item.textColor }}
                    >
                      {item.text}
                    </Link>
                    <p className="text-muted">{item.subtext}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap px-0">
              {WhyChooseus.map((item) => (
                <div className="col-xl-4 col-lg-4 col-md-6 mb-4" key={item.id}>
                  <div className="choose-widget d-flex align-items-center">
                    <Link href="#">
                      <Image
                        src={item.img}
                        className="img-fluid d-block me-2"
                        alt={item.text}
                        width={50}
                        height={50}
                      />
                    </Link>
                    <div>
                      <Link href="#" className="fw-semibold text-color">
                        {item.label}
                      </Link>
                      <p className="text-muted">{item.subtext}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="container faqs-section my-5">
          <h2 className="text-center fw-bold mb-4">FAQ’s</h2>
          <div className="row">
            {/* {[leftFAQ, rightFAQs].map((column, colIndex) => (
              <div className="col-md-6" key={`col-${colIndex}`}>
                <div className="accordion" id={`faqAccordion-${colIndex}`}>
                  {column.map((faq, index) => {
                    const id = `accordion-${colIndex}-${index}`;
                    return (
                      <div className="accordion-item" key={id}>
                        <h2 className="accordion-header" id={`heading-${id}`}>
                          <button
                            className="accordion-button collapsed"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target={`#collapse-${id}`}
                            aria-expanded="false"
                            aria-controls={`collapse-${id}`}
                          >
                            {index + 1 + colIndex * 8}. {faq.question}
                          </button>
                        </h2>
                        <div
                          id={`collapse-${id}`}
                          className="accordion-collapse collapse"
                          aria-labelledby={`heading-${id}`}
                          data-bs-parent={`#faqAccordion-${colIndex}`}
                        >
                          <div className="accordion-body">{faq.answer}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))} */}
            {[leftFAQ, rightFAQs].map((column, colIndex) => (
              <div className="col-md-6" key={`col-${colIndex}`}>
                <Accordion defaultActiveKey="" flush>
                  {column.map((faq, index) => {
                    const id = `${colIndex}-${index}`;
                    return (
                      <Accordion.Item eventKey={id} key={id}>
                        <Accordion.Header>
                          {index + 1 + colIndex * 8}. {faq.question}
                        </Accordion.Header>
                        <Accordion.Body>{faq.answer}</Accordion.Body>
                      </Accordion.Item>
                    );
                  })}
                </Accordion>
              </div>
            ))}
          </div>
        </div>

        <Footer />
        <div>
          <ScrollToTop isVisible={isVisible} />
        </div>
      </div>
    </>
  );
}
