import { useEffect, useState } from "react";
import Alert from "react-bootstrap/Alert";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import homeSearch from "../../assets/images/homesearch.png";
import logo from "../../assets/images/logo.svg";
import { fetchNestedCategories } from "../../redux/action";
import { setShowLoginModel } from "../../redux/slices/auth.slice";
import { pagePaths } from "../../routes/constant";
import { blogHeaderFixedHeight } from "../../utils/constants/common.constants";
import style from "./style.module.css";
import Image from "next/image";


export default function BlogsHeader() {
  const dispatch = useDispatch();
  const { nestedCategories } = useSelector((state) => state.customer);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams?.get("search_term") || "";
  const navigate = useRouter();
  const [marginTop, setMarginTop] = useState(blogHeaderFixedHeight);

  useEffect(() => {
    dispatch(fetchNestedCategories());
  }, [dispatch]);

  function handleSearch(event) {
    if (event.target.value) {
      searchParams.set("search_term", event.target.value);
    } else {
      searchParams.delete("search_term");
    }
    setSearchParams(searchParams);
  }

  const onSearchClicked = () => {
    navigate(`${pagePaths.blogs}?search_term=${searchTerm}`);
  };

  const [show, setShow] = useState(false);

  const onFormSubmit = (e) => {
    e.preventDefault();
    onSearchClicked();
  };

  const handleAlert = () => {
    setMarginTop(marginTop - 32);
    setShowLoginModel(false);
  }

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
  return (
    <>
      <div className="container-fluid header-border header-fixed px-0">
        {showCurekaAlert &&
          <>
            <div className="blue-wrapper" id="cureka-alert">
              <Alert variant="" onClose={handleAlert} dismissible>
                <p className="india-heading mb-0">
                  <strong>Cureka: </strong>
                  <span className="india-color">{"India's"}</span> No.1 Preventive Healthcare Store.
                </p>
              </Alert>
            </div>

            <div className="offers-wrapper" id="offers-alert">
              <Alert variant="" onClose={handleAlert} dismissible>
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
        <div className="container px-0" id="header">
          <nav className="navbar navbar-expand-lg navbar-light bg-white pb-3 px-lg-0 justify-content-between align-items-center">
            <div className="mobilelogo">
              {/* <button
                className="navbar-toggler"
                type="button"
                data-target="#mySidenav"
                aria-controls="navbarNav"
                aria-expanded="false"
                aria-label="Toggle navigation"
                onClick={() => {}}
              >
                <span className="navbar-toggler-icon"></span>
              </button> */}
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "60px",
              }}>
                <Link className="navbar-brand" href="/">
                  <Image
                    className="img-responsive d-block"
                    src={logo}
                    width={112}
                    height={47}
                    alt="cureka-logo"
                  />
                </Link>

                <div className="nav-item d-lg-block d-none">
                  <div className="form-group mb-0">
                    <form onSubmit={onFormSubmit} className="d-flex search">
                      <input
                        type="search"
                        value={searchTerm}
                        className="form-control border-0"
                        placeholder="Search Blog"
                        aria-label="search"
                        name="search"
                        onChange={handleSearch}
                        aria-describedby="search"
                      />

                      <Image
                        onClick={onSearchClicked}
                        className="img-fluid search-icon"
                        src={homeSearch}
                        width={16}
                        height={16}
                        alt="search"
                      />
                    </form>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <ul className={style.navbarItems}>
                <div>
                  <Link href="/trLinkck-order" className="text-decoration-none reorder-btn">
                    Track Your Order
                  </Link>

                  <Link
                    href="/"
                    className="text-decoration-none rate-btn"
                    data-toggle="modal"
                    data-target="#rateproductModal"
                  >
                    Shop On Cureka
                  </Link>
                </div>
              </ul>
            </div>
          </nav>
        </div>
      </div>
      <div className="d-lg-block d-none" style={{ marginTop: 170 + "px" }}>{null}</div>
    </>
  );
}
