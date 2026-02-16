"use client";
import { useEffect, useState, useRef } from "react";
import Col from "react-bootstrap/Col";
import Nav from "react-bootstrap/Nav";
import Row from "react-bootstrap/Row";
import Tab from "react-bootstrap/Tab";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Link from "next/link";
import PopupModal from "../views/Header/HomePopup";
// import "../styles/header.module.css";
import { fetchActiveConcerns, fetchConcernsProducts } from "../redux/action";
import Image from "next/image";
import noproduct from "../assets/images/noimageavailable.png";

export default function Navbar() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { concerns, concernsProduct } = useSelector((state) => state.admin);
  const { nestedCategories } = useSelector((state) => state.customer);

  const [hoveredCategory, setHoveredCategory] = useState("");
  const [modalCategoryPopupShow, setmodalCategoryPopupShow] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const effectRan = useRef(false);

  // useEffect(() => {
  //   setHoveredCategory(nestedCategories[0]);
  // }, [nestedCategories]);

  useEffect(() => {
    if (nestedCategories?.length) {
      setHoveredCategory(nestedCategories[0]);
    }
  }, [nestedCategories]);

  const onChangeHoveredCategory = (category) => () => {
    setHoveredCategory(category);
  };
  const handleConcernsProducts = (item) => {
    dispatch(fetchConcernsProducts({ item }));
  };
  useEffect(() => {
    if (effectRan.current === false) {
      console.log("Fetching active concerns...");
      dispatch(fetchActiveConcerns());
      effectRan.current = true;
    }
  }, [dispatch]);

  const closeCartegoryPopupModal = () => {
    setmodalCategoryPopupShow(false);
  };
  useEffect(() => {
    const handleClickOutside = (e) => {
      const menu = document.getElementById("has-megamenu");
      if (menu && !menu.contains(e.target)) {
        setShowMegaMenu(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // useEffect(() => {
  //   const handleChange = (e) => {
  //     try{
  //       localStorage.setItem("search_term", e.target.value)
  //     }catch(err){
  //       console.log(err);
  //     }
  //     }
  //   document.addEventListener('change', handleChange);
  //   return () => {
  //     document.removeEventListener('change', handleChange);
  //   };
  // }, []);

  return (
    <>
      <div className="categories">
        <div className="border-bottom">
          <div className="container">
            <div className="row">
              <div className="col-lg-2 px-lg-0 d-none d-lg-block">
                <nav
                  className="navbar navbar-expand-lg navbar-dark"
                  id="hover_category_btn"
                >
                  <div className="container-fluid">
                    <button
                      className="navbar-toggler"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target="#main_nav"
                    >
                      <span className="navbar-toggler-icon"></span>
                    </button>
                    <div className="collapse navbar-collapse" id="main_nav">
                      <ul className="navbar-nav">
                        {/* <li className="nav-item dropdown" id="has-megamenu">
                          <a
                            className="nav-link dropdown-toggle"
                            href="#"
                            data-bs-toggle="dropdown"
                          >
                            All Categories{" "}
                          </a>
                          <div className="dropdown-menu megamenu" role="menu" id="megamenutabs"> */}
                        <li
                          className="nav-item dropdown position-static"
                          id="has-megamenu"
                          onClick={() => setShowMegaMenu((prev) => !prev)}

                        >
                          <a className="nav-link dropdown-toggle">
                            All Categories{" "}
                          </a>
                          {/* {showMegaMenu && (
                            <div
                              className="dropdown-menu megamenu show"
                              role="menu"
                              id="megamenutabs"
                            >
                              <Tab.Container
                                id="left-tabs-example"
                                activeKey={hoveredCategory?.slug}
                                defaultActiveKey={hoveredCategory?.slug}
                              >
                                <Row>
                                  <Col lg={2} className="left-megamenu">
                                    <Nav
                                      variant="pills"
                                      className="flex-column megamenutabs"
                                    >
                                      {!!nestedCategories?.length &&
                                        nestedCategories?.map((item) => {
                                          return (
                                            <Nav.Item
                                              key={item.id}
                                              onMouseEnter={onChangeHoveredCategory(
                                                item
                                              )}
                                            >
                                              <Link
                                                href={`/product-category/${hoveredCategory?.slug}`}
                                              >
                                                <Nav.Link
                                                  onClick={() =>
                                                    navigate(
                                                      `/product-category/${hoveredCategory?.slug}`
                                                    )
                                                  }
                                                  eventKey={item.category_name}
                                                >
                                                  {item.category_name}
                                                </Nav.Link>
                                              </Link>
                                            </Nav.Item>
                                          );
                                        })}
                                    </Nav>
                                  </Col>
                                  <Col lg={10}>
                                    <Tab.Content className="p-0">
                                      <Tab.Pane
                                        eventKey={hoveredCategory?.slug}
                                        className="m-0"
                                      >
                                        <div className="menu-container">
                                          {!!hoveredCategory?.sub_categories
                                            ?.length &&
                                            hoveredCategory?.sub_categories.map(
                                              (subCategory) => {
                                                return (
                                                  <div
                                                    key={subCategory.id}
                                                    className="menu-column"
                                                  >
                                                    <Link
                                                      href={`/product-category/${hoveredCategory?.slug}/${subCategory.slug}`}
                                                    >
                                                      <h2 className="items-title">
                                                        {subCategory.sub_category_name}
                                                      </h2>
                                                    </Link>
                                                    <ul className="category-list">
                                                      {!!subCategory
                                                        ?.sub_sub_categories
                                                        ?.length &&
                                                        subCategory?.sub_sub_categories?.map(
                                                          (subSubCategory) => {
                                                            return (
                                                              <li
                                                                key={
                                                                  subSubCategory.id
                                                                }
                                                                className="items"
                                                              >
                                                                <Link
                                                                  href={`/product-category/${hoveredCategory?.slug}/${subCategory.slug}/${subSubCategory.slug}`}
                                                                >
                                                                  {
                                                                    subSubCategory.sub_sub_category_name
                                                                  }
                                                                </Link>
                                                              </li>
                                                            );
                                                          }
                                                        )}
                                                    </ul>
                                                    <div className="end-category"></div>
                                                  </div>
                                                );
                                              }
                                            )}
                                        </div>
                                      </Tab.Pane>
                                    </Tab.Content>
                                  </Col>
                                </Row>
                              </Tab.Container>
                            </div>
                          )} */}
                          {showMegaMenu && (
                            <div
                              className="dropdown-menu megamenu show"
                              role="menu"
                              id="megamenutabs"
                            >
                              <Tab.Container
                                id="left-tabs-example"
                                activeKey={hoveredCategory?.category_slug}
                                defaultActiveKey={hoveredCategory?.category_slug}
                              >
                                <Row>
                                  <Col lg={2} className="left-megamenu">
                                    <Nav variant="pills" className="flex-column megamenutabs">
                                      {!!nestedCategories?.length &&
                                        nestedCategories?.map((item) => {
                                          return (
                                            <Nav.Item
                                              key={item._id}
                                              onMouseEnter={onChangeHoveredCategory(item)}
                                            >
                                              <Link href={`/product-category/${item.category_slug}`}>
                                                <Nav.Link
                                                  onClick={() =>
                                                    router.push(`/product-category/${item.category_slug}`)
                                                  }
                                                  eventKey={item.category_slug}
                                                >
                                                  {item.category_name}
                                                </Nav.Link>
                                              </Link>
                                            </Nav.Item>
                                          );
                                        })}
                                    </Nav>
                                  </Col>

                                  <Col lg={10}>
                                    <Tab.Content className="p-0">
                                      <Tab.Pane
                                        eventKey={hoveredCategory?.category_slug}
                                        className="m-0"
                                      >
                                        <div className="menu-container">
                                          {!!hoveredCategory?.sub_categories?.length &&
                                            hoveredCategory?.sub_categories.map((subCategory) => {
                                              return (
                                                <div key={subCategory._id} className="menu-column">
                                                  <Link
                                                    href={`/product-category/${hoveredCategory?.category_slug}/${subCategory.sub_category_slug}`}
                                                  >
                                                    <h2 className="items-title">
                                                      {subCategory.sub_category_name}
                                                    </h2>
                                                  </Link>

                                                  <ul className="category-list">
                                                    {!!subCategory?.sub_sub_categories?.length &&
                                                      subCategory?.sub_sub_categories?.map(
                                                        (subSubCategory) => {
                                                          return (
                                                            <li
                                                              key={subSubCategory._id}
                                                              className="items"
                                                            >
                                                              <Link
                                                                href={`/product-category/${hoveredCategory?.category_slug}/${subCategory.sub_category_slug}/${subSubCategory.sub_sub_category_slug}`}
                                                              >
                                                                {subSubCategory.sub_sub_category_name}
                                                              </Link>
                                                            </li>
                                                          );
                                                        }
                                                      )}
                                                  </ul>
                                                  <div className="end-category"></div>
                                                </div>
                                              );
                                            })}
                                        </div>
                                      </Tab.Pane>
                                    </Tab.Content>
                                  </Col>
                                </Row>
                              </Tab.Container>
                            </div>
                          )}

                        </li>
                        {/* </div>
                        </li> */}
                      </ul>
                    </div>
                  </div>
                </nav>
              </div>
              <div className="col-lg-10 d-flex justify-content-start justify-content-xl-between category-banners">
                <Nav defaultActiveKey="/home" as="ul">
                  {!!concerns?.length &&
                    concerns.map((item) => {
                      return (
                        <Nav.Item
                          as="li"
                          key={item.id}
                          onClick={() => handleConcernsProducts(item.slug)}
                        >
                          <Link href={`/concern/${item.slug}`}>
                            <div className="category-images">
                              {/* <Image
                                src={item?.image || noproduct}
                                width={80}
                                height={80}
                                alt={item.name}
                              /> */}
                              <Image
                                src={item?.image && item.image.trim() !== "" ? item.image : noproduct}
                                width={80}
                                height={80}
                                alt={item.name || "No Product"}
                              />
                              <Nav.Link
                                className="category-text text-truncate"
                                href="/skin"
                                data-toggle="tooltip"
                                data-placement="right"
                                title={item.name}
                              >
                                {item.name}
                              </Nav.Link>
                            </div>
                          </Link>
                        </Nav.Item>
                      );
                    })}
                </Nav>
              </div>
            </div>
          </div>
        </div>
      </div>
      {concernsProduct && concernsProduct.popups && (
        <PopupModal
          show={modalCategoryPopupShow}
          onHide={closeCartegoryPopupModal}
          popupData={concernsProduct.popups}
        />
      )}
    </>
  );
}


