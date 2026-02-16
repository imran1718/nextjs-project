'use client';
import { faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import omit from "lodash/omit";
import { useEffect, useState, useMemo, useCallback , useRef} from "react";
import Accordion from "react-bootstrap/Accordion";
import Button from "react-bootstrap/Button";
import Col from "react-bootstrap/Col";
import Dropdown from "react-bootstrap/Dropdown";
import DropdownButton from "react-bootstrap/DropdownButton";
import Modal from "react-bootstrap/Modal";
import Nav from "react-bootstrap/Nav";
import Spinner from "react-bootstrap/Spinner";
import Tab from "react-bootstrap/Tab";
// import "react-caroussel/dist/index.css";
import toast from "react-hot-toast";
import ReactPaginate from "react-paginate";
import { Range } from 'react-range';
import { useDispatch, useSelector } from "react-redux";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import Link from 'next/link';
import { usePathname, useSearchParams, useRouter, useParams } from 'next/navigation';
import bars_filter from "../assets/images/bars_filter.svg";
import eye from "../assets/images/eye.svg";
import filterImage from "../assets/images/filter.svg";
import houseChimney from "../assets/images/house-chimney.png";
import skinbanner from "../assets/images/skinbanner.png";
import LikeIcon from "../assets/svg-components/LikeIcon";
import useCustomerLoggedIn from "../utils/hooks/useCustomerLoggedIn";
import { Helmet } from 'react-helmet-async';
import noproduct from "../assets/images/noimageavailable.png";
import {
  addProductToCart,
  addProductToWishlist,
  deleteProductFromWishlist,
  fetchProducts,
  fetchProductsForBrand,
  fetchCartProducts
} from "../redux/action";
import { pagePaths } from "../routes/constant";
import { snakeCaseToTitleCase, sortFilterData } from "../utils/common.utils";
import { generateUrl } from "../utils/constants/common.constants";
import Footer from "../views/Footer";
import Header from "../views/Header";
import CategoryPopup from "../views/Header/HomePopup";
import ScrollToTop from '../views/ScrollToTop';

import age1 from "../assets/images/0-5.png";
import age3 from "../assets/images/18-50.png";
import age2 from "../assets/images/5-18.png";
import age4 from "../assets/images/50+.png";
import Image from "next/image";
import Head from "next/head";
// ---------- helpers ----------
function omitKeys(obj, keys) {
  const copy = { ...obj };
  keys.forEach((k) => delete copy[k]);
  return copy;
}
 const fullUrl =
        typeof window !== "undefined" ? window.location.href : "";
        console.log(fullUrl,"fullUrl");
        
function capitalizeFirstLetter(str) {
  if (!str || !str.length) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
export default function ProductList() {


  // ------- routing / params -------
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams(); // ReadonlyURLSearchParams
  const { categorySlug, subCategorySlug, subSubCategorySlug, brandSlug, productSlug } =
    useParams() || {};
   const effectRan = useRef(false);
  // console.log(brandSlug, 'brandSlugbrandSlugbrandSlug')
  // ------- redux -------
  const dispatch = useDispatch();
  const {
    nestedCategories,
    wishlistProducts,
    cartProducts,
    products = [],
    filter = {},
    loading,
    catadata,
    categoryPopup,
    productPaginationData: { totalItems, totalPages } = {},
  } = useSelector((state) => state.customer || {});
  const { isLoggedIn } = useCustomerLoggedIn();

  // ------- local state -------
  const [categoryData, setCategoryData] = useState({
    category: null,
    subCategory: null,
    subSubCategory: null,
  });
  const [filterData, setFilterData] = useState();
  const [paginate, setPaginate] = useState(1);
  const [searchBrand, setSearchBrand] = useState("");
  const [modalCategoryPopupShow, setmodalCategoryPopupShow] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);
  const [priceRange, setPriceRange] = useState([0, 10000]);
  const [isFixed, setIsFixed] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [showSortBy, setShowSortBy] = useState(false);

  // ------- read from URL -------
  const sortByValue = searchParams.get("sortBy") || "popularity";
  const min = searchParams.get("min");
  const max = searchParams.get("max");

  // turn ReadonlyURLSearchParams into a stable POJO for deps
  const queryObject = useMemo(() => {
    const obj = {};
    for (const [k, v] of searchParams.entries()) obj[k] = v;
    return obj;
  }, [searchParams]);

  // central helper to update URL (since searchParams is read-only)
  const updateSearchParams = useCallback(
    (mutator, { replace = false } = {}) => {
      const sp = new URLSearchParams(searchParams.toString());
      mutator(sp);
      const qs = sp.toString();
      const url = qs ? `${pathname}?${qs}` : pathname;
      replace ? router.replace(url, { scroll: false }) : router.push(url, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // ------- images -------
  const getAgeImage = () => {
    if (min === "0" && max === "5") return age1.src || age1;
    if (min === "5" && max === "18") return age2.src || age2;
    if (min === "18" && max === "50") return age3.src || age3;
    if (min === "50" && max === "100") return age4.src || age4;
    return catadata?.bannerImage?.trim?.() ? catadata.bannerImage : (skinbanner.src || skinbanner);
  };
  const getImage = () => {
    if (pathname?.includes("shop-by-age")) return getAgeImage();
    return catadata?.bannerImage?.trim?.() ? catadata.bannerImage : (skinbanner.src || skinbanner);
  };

  // ------- UI: sticky + back-to-top -------
  const handleScroll = useCallback(() => {
    const y = window.scrollY;
    setIsFixed(y > 300);
    setIsVisible(y > 200);
  }, []);
  useEffect(() => {
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // ------- price slider -------
  const handlePriceRangeChange = (newValues) => setPriceRange(newValues);
  const handlePriceRangeFinalChange = (newValues) => {
    const [minPrice, maxPrice] = newValues;
    updateSearchParams(
      (sp) => {
        if (minPrice !== 0) sp.set("minPrice", String(minPrice));
        else sp.delete("minPrice");
        if (maxPrice !== 10000) sp.set("maxPrice", String(maxPrice));
        else sp.delete("maxPrice");
        sp.delete("page"); // reset pagination on filter change
      },
      { replace: true } // avoid history spam while sliding
    );
  };

const [searchTerms, setSearchTerms] = useState({});
const [originalFilterData, setOriginalFilterData] = useState({});

useEffect(() => {
  // if (
  //   filterData &&
  //   Object.keys(filterData).length > 0 &&
  //   (!originalFilterData || Object.keys(originalFilterData).length === 0)
  // ) {
  //   setOriginalFilterData(filterData);
  // }
  setOriginalFilterData(filter);
  let filterKeys = Object.keys(filter);
  if( filterKeys?.length > 0){
    const searchTerms = Object.fromEntries(filterKeys.map(key => [key, '']));
    setSearchTerms(searchTerms);
  }
}, [filter]);

const handleSearchChange = (categoryName, term) => {
  setSearchTerms((prev) => ({ ...prev, [categoryName]: term }));

  // When search is empty — restore original list
  if (!term.trim()) {
    setFilterData((prev) => ({
      ...prev,
      [categoryName]: originalFilterData[categoryName],
    }));
    return;
  }

  // Filter from the original dataset directly
  const filteredList = (originalFilterData[categoryName] || []).filter(({ value }) =>
    value.toLowerCase().includes(term.toLowerCase())
  );

  // ✅ Always update even if empty
  setFilterData((prev) => ({
    ...prev,
    [categoryName]: filteredList,
  }));
};

const handleClearAll = (categoryName) => {
  updateSearchParams((sp) => {
    sp.delete(categoryName);
    sp.delete("page");
  });
};

const handleCategorySelect = (categoryName, value) => () => {
  if (typeof categoryName !== "string" || typeof value !== "string") return;
  updateSearchParams((sp) => {
    const current = sp.get(categoryName);
    const list = current ? current.split(",").filter(Boolean) : [];
    if (list.includes(value)) {
      const next = list.filter((v) => v !== value).join(",");
      if (next) sp.set(categoryName, next);
      else sp.delete(categoryName);
    } else {
      sp.set(categoryName, [...list, value].join(","));
    }
    sp.delete("page");
  });
  setTimeout(()=>{
    setSearchTerms((prev) => ({ ...prev, [categoryName]: '' }));
   },3000);
};

const isFilterSet = useCallback(
  (categoryName, value) => {
    const values = searchParams.get(categoryName) || "";
    return values.split(",").includes(String(value));
  },
  [searchParams]
);

  // ------- sort & pagination controls -------
  const firstFilterKey = useMemo(() => Object.keys(filter || {})[0], [filter]);
  const handleCloseFilter = () => setShowFilter(false);
  const handleShowFilter = () => setShowFilter(true);
  const handleCloseSortBy = () => setShowSortBy(false);
  const handleShowSortBy = () => setShowSortBy(true);

  const setFilterSortBy = (opt) => {
    updateSearchParams((sp) => {
      if (opt?.sortBy) sp.set("sortBy", opt.sortBy);
      else sp.delete("sortBy");
      sp.delete("page");
    });
  };
  const handleSelectFilter = (opt) => {
    setFilterSortBy(opt);
    handleCloseSortBy();
  };
  const handlePageClick = (event) => {
    const nextPage = (event?.selected ?? 0) + 1;
    updateSearchParams((sp) => {
      sp.set("page", String(nextPage));
    });
  };

  // ------- categoryData from slugs -------
  useEffect(() => {
    if (!nestedCategories.length) return;
    const category = nestedCategories.find((i) => i?.category_slug === categorySlug);
    console.log(category,"=-=-Category=-=-=-=-");
    
    let subCategory = null;
    let subSubCategory = null;
    if (category?.sub_categories?.length) {
      subCategory = category.sub_categories.find((i) => i.sub_category_slug === subCategorySlug);
      if (subCategory?.sub_sub_categories?.length) {
        subSubCategory = subCategory.sub_sub_categories.find((i) => i.sub_sub_category_slug === subSubCategorySlug);
      }
    }
    setCategoryData({ category, subCategory, subSubCategory });
  }, [nestedCategories, categorySlug, subCategorySlug, subSubCategorySlug]);

  // ------- FETCH WHEN URL OR SLUGS CHANGE -------
  useEffect(() => {
    const slugParams = { categorySlug, subCategorySlug, subSubCategorySlug, productSlug };
    const queryParamsObject = omitKeys(queryObject, [
      "category_name",
      "sub_category_name",
      "sub_sub_category_name",
      "sub_sub_sub_category_name",
    ]);

    if (pathname?.includes("product-brands")) {
      if (brandSlug) dispatch(fetchProductsForBrand({ brandSlug, ...queryParamsObject }));
      return;
    }
    if (pathname?.includes("top-picks")) {
      dispatch(fetchProducts({ ...queryParamsObject, slugParams, url: "top-picks" }));
      return;
    }
    if (pathname?.includes("new-arrivals")) {
      dispatch(fetchProducts({ ...queryParamsObject, slugParams, url: "new-arrivals" }));
      return;
    }
    if (pathname?.includes("shop-by-age")) {
      dispatch(fetchProducts({ ...queryParamsObject, slugParams, url: "shop-by-age" }));
      return;
    }

    dispatch(fetchProducts({ ...queryParamsObject, slugParams }));
  }, [
    dispatch,
    pathname,
    brandSlug,
    categorySlug,
    subCategorySlug,
    subSubCategorySlug,
    productSlug,
    queryObject, // fires on any search param change
  ]);

  useEffect(() => {
      dispatch(fetchCartProducts());
    }, [dispatch])

  // ------- client-side preview (range + sort) -------
  useEffect(() => {
    const filtered = priceRange.length
      ? products.filter(
        (p) =>
          Number(p?.final_price ?? 0) >= priceRange[0] &&
          Number(p?.final_price ?? 0) <= priceRange[1]
      )
      : products;

    const sorted = [...filtered].sort((a, b) => {
      const A = Number(a?.final_price ?? 0);
      const B = Number(b?.final_price ?? 0);
      if (sortByValue === "price-high-to-low") return B - A;
      if (sortByValue === "price-low-to-high") return A - B;
      return 0;
    });

    setFilterProducts(sorted);
  }, [products, sortByValue, priceRange]);

  // ------- long filter pagination (e.g., brands list) -------
  const handlePaginationFilter = (type, filterKey) => {
    const source = searchBrand
      ? (filter[filterKey] || []).filter((v) =>
        String(v?.value || "").toLowerCase().includes(searchBrand.toLowerCase())
      )
      : filter[filterKey] || [];

    if (type === "next") {
      const next = source.slice(paginate * 10, paginate * 10 + 10);
      setFilterData((pre) => ({ ...pre, [filterKey]: next }));
      setPaginate((p) => p + 1);
    }
    if (type === "prev") {
      const prevIndex = Math.max(0, (paginate - 2) * 10);
      const prev = source.slice(prevIndex, prevIndex + 10);
      setFilterData((pre) => ({ ...pre, [filterKey]: prev }));
      setPaginate((p) => Math.max(1, p - 1));
    }
  };

  // keep local copy of filter for the modal
  useEffect(() => {
    setFilterData(filter);
  }, [filter]);

  const closeCategoryPopupModal = () => setmodalCategoryPopupShow(false);

  // ------- wishlist/cart -------
  const isProductPresentInWishlist = (product) =>
    !!wishlistProducts?.find?.((item) => item.product_id == product.product_id);

  const isProductPresentInCart = (product) =>
    !!cartProducts?.find?.((item) => item.product_id === product.product_id);

  const addItemToCart = (e, product) => {
    e.preventDefault();
    if (!product?._id) return;
    if (isProductPresentInCart(product)) {
      router.push("/cart");
    } else {
      dispatch(addProductToCart({ product_id: product.product_id, quantity: 1 }));

    }
  };

  const addItemToWishlist = async (e, product) => {
    e.preventDefault();
    if (isLoggedIn) {
      const id = product?.product_id;
      if (!id) return;

      try {

        if (!isProductPresentInWishlist(product)) {
          await addProductToWishlist(id);
        } else {
          await deleteProductFromWishlist(id);
        }
      } catch (err) {
        console.error(err);
        toast?.error?.("Something went wrong. Please try again.");
      }
    } else {
      toast.error("Please log in first to add items to your wishlist.");
    }
  };
  const category = nestedCategories.find((i) => i?.category_slug === categorySlug);
  const categorySchema = {
    "@context": "https://schema.org",
    "@type": "CategoryPage",
    name: category?.category_name || "",
    description: category?.category_description || "",
    url: `https://beta.cureka.com/product-category/${category?.category_slug}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products?.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "Product",
          name: p.vendor_article_name,
          image: p?.product_images?.[0]?.image || "",
          url: `https://beta.cureka.com/shop/${p.url}`,
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: p.final_price,
            availability: p.stock_status > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
          },
        },
      })),
    },
  };

  return (
    <>
    <Head>
                <title>{category?.category_name}</title>
                <meta name="title" content={category?.name} />
                <meta name="description" content={category?.category_description || 'Cureka'} />
                <link rel="canonical" href={fullUrl} />
                <meta property="og:url" content={fullUrl} />
                <link rel="icon" href="/fav.png" />
                <meta property="og:title" content={category?.name || 'Cureka'} />
                <meta property="og:description" content={category?.category_description || 'Cureka Info'} />
                <meta property="og:type" content="website" />
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(categorySchema),
                    }}
                />
            </Head>
      <div className="container-fluid px-0">
        <div className="bottom-border"></div>
        <Header />
        <div className="container">
          <div className="d-flex home-back-section">
            <Link href="/">
              <Image
                className="img-fluid d-block"
                src={houseChimney}
                width={16}
                height={16}
                alt="home-icon"
              />
            </Link>
            <Link
              href={`/product-category/${categoryData?.category?.category_slug}`}
              className="section mb-0 ml-2"
            >

              / <span className="ml-2">{capitalizeFirstLetter(categoryData?.category?.name) || "Search result"}</span>
            </Link>
            {categoryData.subCategory?.sub_category_slug && (
              <Link
                href={`/product-category/${categoryData?.category?.category_slug}/${categoryData?.subCategory?.sub_category_slug}`}
                className="section mb-0 ml-2"
              >
                /<span className="ml-2">{capitalizeFirstLetter(categoryData?.subCategory?.name) || "Search result"}</span>
              </Link>
            )}
            {categoryData.subSubCategory?.sub_sub_category_slug && (
              <Link
                href={`/product-category/${categoryData?.category?.category_slug}/${categoryData?.subCategory?.sub_category_slug}/${categoryData?.subSubCategory?.sub_sub_category_slug}`}
                className="section mb-0 ml-2"
              >
                /
                <span className="ml-2">{capitalizeFirstLetter(categoryData?.subSubCategory?.name) || "Search result"}</span>
              </Link>
            )}
          </div>
        </div>

        <div className="bottom-border"></div>

        <div className="container">
          {/* {!loading ? ( */}
          <div className="skin-care">
            <div className="d-lg-flex">
              <div
                className={`col-lg-2 px-lg-0 order-2 order-lg-1 d-lg-block d-none ${isFixed ? 'category-section fixed' : 'category-section'}`}
                id="category-section"
              >
                <div className="price-range-slider px-3 mb-4">
                  <p className="product-price mb-3">Price Range</p>
                  <Range
                    values={priceRange}
                    step={1}
                    min={0}
                    max={10000}
                    onChange={handlePriceRangeChange}
                    onFinalChange={handlePriceRangeFinalChange}
                    renderTrack={({ props, children }) => (
                      <div
                        onMouseDown={props.onMouseDown}
                        onTouchStart={props.onTouchStart}
                        ref={props.ref}
                        style={{
                          ...props.style,
                          height: '6px',
                          width: '100%',
                          borderRadius: '3px',
                          backgroundColor: '#d7d7d7',
                          alignSelf: 'center',
                        }}
                      >
                        {children}
                      </div>
                    )}
                    renderThumb={({ props, isDragged }) => (
                      <div
                        {...props}
                        style={{
                          ...props.style,
                          height: '24px',
                          width: '24px',
                          borderRadius: '50%',
                          backgroundColor: '#004a98',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          cursor: 'pointer',
                          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.3)',
                        }}
                      >
                        <div
                          style={{
                            height: '10px',
                            width: '10px',
                            borderRadius: '50%',
                            backgroundColor: '#FFF',
                          }}
                        />
                      </div>
                    )}
                  />
                  <div className="range-labels d-flex justify-content-between mt-3">
                    <span>₹{priceRange[0]}</span>
                    <span>₹{priceRange[1]}</span>
                  </div>
                </div>
                {!!Object.keys(filter || {})?.length &&
                  Object.keys(filter)
                    .filter((item) => filter[item]?.length)
                    .map((filterKey) => {
                      const filterStaging = filterKey === "staging" ? "stages" : filterKey;
                      return (
                        <div key={filterStaging}>
                          <Accordion defaultActiveKey="{null}" className="p-0">
                            <Accordion.Item eventKey="0">
                              <Accordion.Header as="div" className="collapsible-link heading-button">
                                {snakeCaseToTitleCase(filterStaging)}
                              </Accordion.Header>
<Accordion.Body className="p-0">
  {/* Search + Clear All Row */}
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "8px 10px",
    }}
  >
    <input
      type="text"
      placeholder={`Search ${filterKey}...`}
      value={searchTerms[filterKey] || ""}
      onChange={(e) => handleSearchChange(filterKey, e.target.value)}
      className="form-control form-control-sm"
      style={{ width: "70%" }}
    />
    <button
      type="button"
      className="btn btn-sm btn-link text-danger p-0"
      onClick={() => handleClearAll(filterKey)}
    >
      Clear All
    </button>
  </div>

  {/* All items shown — no pagination */}
  <ul className="accor-space list-unstyled mt-3" style={{ maxHeight: "300px", overflowY: "auto" }}>
    {filterData && filterData[filterKey]?.length > 0 ? (
      filterData[filterKey].map(({ value, count }) => (
        <li key={value}>
          <a
            className="text-decoration-none"
            href="#"
            data-toggle="tooltip"
            data-placement="right"
            title={value}
          >
            <label className="selectall">
              <input
                type="checkbox"
                checked={isFilterSet(filterKey, value)}
                onClick={handleCategorySelect(filterKey, value)}
                className="select-input"
              />
              <span className="category-input">{value}</span>
              <div className="selectall-num">{count}</div>
            </label>
          </a>
        </li>
      ))
    ) : (
      <p className="px-3">No data available</p>
    )}
  </ul>
</Accordion.Body>

                            </Accordion.Item>
                          </Accordion>
                        </div>
                      );
                    })}
              </div>
              {/* web filter */}
              <div className="col-lg-12 order-2 d-lg-none d-block" id="category-filter">
                {!!Object.keys(filter || {})?.length &&
                  Object.keys(filter)
                    .filter((item) => filter[item]?.length)
                    .map((filterKey) => {
                      return (
                        <div key={filterKey}>
                          <div className="filter-wrapper">
                            <div className="filter" id="filters">
                              <Button variant="primary" onClick={handleShowFilter}>
                                <Image
                                  className="img-fluid mr-2"
                                  src={filterImage}
                                  width={20}
                                  height={20}
                                  alt="filter-icon"
                                />
                                Filters
                              </Button>
                            </div>

                            <div className="filter" id="sortbrands">
                              <Button variant="primary" onClick={handleShowSortBy}>
                                <Image
                                  className="img-fluid mr-2"
                                  src={bars_filter}
                                  width={20}
                                  height={20}
                                  alt="filter-icon"
                                />
                                Sort by
                              </Button>
                            </div>
                          </div>

                          <div className="modal" id="filtermodal" >
                            <div className="modal-dialog">
                              <div className="modal-content">
                                <Modal
                                  show={showFilter}
                                  onHide={handleCloseFilter}
                                  id="filtermodal"
                                >
                                  <Modal.Header className="filter-text">
                                    Filters
                                  </Modal.Header>
                                  <Tab.Container id="filtermodal" defaultActiveKey={firstFilterKey}>
                                    <div className="tab-vertical p-2">
                                      <Col sm={2} className="px-0">
                                        <Nav variant="pills" className="flex-column">
                                          {!!Object.keys(filter || {})?.length &&
                                            Object.keys(filter)
                                              .filter((item) => filter[item]?.length)
                                              .map((filterKey) => {
                                                const filterStaging = filterKey === "staging" ? "stages" : filterKey;

                                                return (
                                                  <Nav.Item key={filterStaging}>
                                                    <Nav.Link eventKey={filterKey}>
                                                      {snakeCaseToTitleCase(filterStaging)}
                                                    </Nav.Link>
                                                  </Nav.Item>
                                                );
                                              })}
                                        </Nav>
                                      </Col>
<Col sm={10} className="px-1">
  <Tab.Content className="mb-4">
    {filterData &&
      typeof filterData === "object" &&
      Object.keys(filterData).map((filterKey) => (
        <Tab.Pane eventKey={filterKey} key={filterKey} className="mt-0">
          {/* Search + Clear All Row */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "8px 10px",
            }}
          >
            <input
              type="text"
              placeholder={`Search ${filterKey}...`}
              value={searchTerms[filterKey] || ""}
              onChange={(e) => handleSearchChange(filterKey, e.target.value)}
              className="form-control form-control-sm"
              style={{ width: "70%" }}
            />
            <button
              type="button"
              className="btn btn-sm btn-link text-danger p-0"
              onClick={() => handleClearAll(filterKey)}
            >
              Clear All
            </button>
          </div>

          {/* Results */}
          <ul
            className="list-unstyled mt-2 mb-0 px-0"
            style={{ maxHeight: "300px", overflowY: "auto" }}
          >
            {filterData[filterKey]?.length > 0 ? (
              filterData[filterKey].map(({ value, count }) => (
                <li key={value} style={{ marginBottom: "8px" }}>
                  <a
                    className="text-decoration-none"
                    href="#"
                    data-toggle="tooltip"
                    data-placement="right"
                    title={value}
                    style={{
                      display: "block",
                      width: "100%",
                      textDecoration: "none",
                    }}
                  >
                    <label
                      className="selectall"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        textTransform: "capitalize",
                        color: "#4a4a4a",
                        font: "normal 400 15px Rubik, sans-serif",
                        cursor: "pointer",
                        minHeight: "42px",
                        padding: "2px 0",
                        marginBottom: "10px",
                        position: "relative",
                      }}
                    >
                      {/* Checkbox + Label */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          flex: 1,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isFilterSet(filterKey, value)}
                          onClick={handleCategorySelect(filterKey, value)}
                          style={{
                            marginRight: "5px",
                            flexShrink: 0,
                            transform: "scale(1.1)",
                          }}
                        />
                        <span
                          style={{
                            flex: 1,
                            maxWidth: "160px",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            lineHeight: "1.4",
                          }}
                        >
                          {value}
                        </span>
                      </div>

                      {/* Count Badge */}
                      <div
                        style={{
                          flexShrink: 0,
                          backgroundColor: "#f0f2f5",
                          borderRadius: "959px",
                          padding: "3px 8px",
                          fontSize: "13px",
                          fontWeight: 500,
                          color: "#555",
                          marginLeft: "8px",
                          lineHeight: "1.1",
                        }}
                      >
                        {count}
                      </div>
                    </label>
                  </a>
                </li>
              ))
            ) : (
              <p className="px-3 mb-0">No data available</p>
            )}
          </ul>
        </Tab.Pane>
      ))}
  </Tab.Content>
</Col>
                                    </div>
                                  </Tab.Container>
                                  <div className="filter-wrappers-buttons cancel-wrapper d-flex justify-content-end">
                                    <Button className="cancel-btn mr-3" onClick={handleCloseFilter}>
                                      Cancel
                                    </Button>
                                    <Button className="apply-btn" onClick={handleCloseFilter}>
                                      Apply
                                    </Button>
                                  </div>
                                </Modal>
                              </div>
                            </div>
                          </div>

                          <div className="modal" id="sortmodal">
                            <div className="modal-dialog">
                              <div className="modal-content">
                                <Modal
                                  show={showSortBy}
                                  onHide={handleCloseSortBy}
                                  id="filtermodal"
                                >
                                  <Modal.Header closeButton className="filter-text">
                                    Sort by
                                  </Modal.Header>
                                  <Modal.Body>
                                    <div className="modal-body">
                                      <ul className="list-unstyled">
                                        <li >
                                          {sortFilterData?.map((filter) => {
                                            return (
                                              <Dropdown.Item
                                                onClick={() => handleSelectFilter(filter)}                                              >
                                                {filter.label}
                                              </Dropdown.Item>
                                            );
                                          })}
                                        </li>
                                      </ul>
                                    </div>
                                  </Modal.Body>
                                </Modal>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
              </div>
              {/* mobile filter */}
              <div
                className={`col-lg-10 skin-banners order-1 order-lg-2 ${isFixed ? 'skin-banners with-margin' : 'skin-banners'}`} id="skin-banners">
                { !loading && (
                                  <div className="d-flex justify-content-between">
                  <div className="skin">
                    <h1 className="skin-heading">{capitalizeFirstLetter(catadata?.name) || "Search result"}</h1>
                    <p className="mb-2 skin-para">
                      {
                        products && products.length > 0
                          ? `(Showing ${products.length} Products of ${totalItems})`
                          : ''
                      }
                    </p>
                  </div>
                  <div className="d-lg-block d-none">
                    <DropdownButton id="dropdown-toggle" title={`Sort by : ${sortByValue || ''}`}>
                      {sortFilterData?.map((filter) => {
                        return (
                          <Dropdown.Item onClick={() => setFilterSortBy(filter)}>
                            {filter.label}
                          </Dropdown.Item>
                        );
                      })}
                    </DropdownButton>
                  </div>

                </div>

                )}
                <div className="product-carousel">
                  <div className="product-carousel">
                    <div className="row text-right">
                      <a className="text-decoration-none" href="#" >
                      </a>
                    </div>

                    <div className="row">
                      {
                        !loading && products && products.length > 0 && (
                          products?.map((product, index) => {
                            let product_front_image = noproduct;

                            if (product?.product_images?.length > 0) {
                              const firstImage = product.product_images[0];

                              // Case 1: String
                              if (typeof firstImage === "string" && firstImage.trim() !== "" && !firstImage.includes("[object Object]")) {
                                product_front_image = firstImage.trim();
                              }
                              // Case 2: Object with "image" or "url"
                              else if (typeof firstImage === "object" && (firstImage?.image || firstImage?.url)) {
                                const candidate = firstImage.image || firstImage.url;
                                if (typeof candidate === "string" && candidate.trim() !== "" && !candidate.includes("[object Object]")) {
                                  product_front_image = candidate.trim();
                                }
                              }
                            }
                            return (

                              <>
                                <div className="col-lg-4  col-md-4 col-6 mb-3 px-0">
                                  <div className="arrivals card">
                                    <div className="d-flex flex-nowrap justify-content-between">
                                      <div className="d-lg-block d-none">
                                        {/* {product.discount_percent > 0 ? (
                                          <h2 className="sale-heading">-{Number(product.discount_percent)} % </h2>

                                        ) : (
                                          <div style={{ backgroundColor: product.discount_amount !== 0 ? 'sale-heading' : 'white' }}>
                                            {product.discount_amount !== 0 ? (
                                              <h2 className="sale-heading">{product.discount_amount} ₹</h2>
                                            ) : (
                                              <h2 className="sale-heading">{product.discount_amount}</h2>
                                            )}
                                          </div>

                                        )} */}
                                        {(product.discount_percent > 0 || product.discount_amount !== 0) && (
                                          <div className="sale d-lg-block d-none">
                                            {product.discount_percent > 0 ? (
                                              <h2 className="sale-heading">-{Number(product.discount_percent)}%</h2>
                                            ) : (
                                              <h2 className="sale-heading">{product.discount_amount} ₹</h2>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                      <a
                                        href={generateUrl(product)}
                                        key={product.id}
                                        className=""
                                      >
                                        <div 
  style={{
    paddingTop : '14px',
    width: "100%",
    height: "180px",
    overflow: "hidden",
    borderTopLeftRadius: "10px",
    borderTopRightRadius: "10px",
    background: "#fff",
  }}
>
<Image
    style={{
      width: "100%",
      height: "100%",
      transform: "scale(1.2)",
      objectFit: "cover",
      transition: "transform 0.4s ease",
    }}
    src={
      typeof product_front_image === "string"
        ? product_front_image.trim()
        : noproduct
    }
    width={170}
    height={180}
    alt="Product"
    className="img-fluid"
  />                                        
  </div>
                                      </a>

                                      <div className="cart-icons align-self-start">
                                        <div className="watch position-relative">
                                          <a href={generateUrl(product)} >
                                            <Image
                                              src={eye}
                                              width={10}
                                              height={10}
                                              className="d-block mx-auto eye"
                                              alt="eye"
                                            />
                                          </a>
                                        </div>

                                        {/* <button
                                          onClick={(e) => addItemToWishlist(e, product)}
                                          className="watch"
                                        >
                                          <LikeIcon
                                            stroke={
                                              isProductPresentInWishlist(product) ? "red" : "#627284"
                                            }
                                            fill={isProductPresentInWishlist(product) ? "red" : "#627284"}
                                            className="d-block mx-auto eye"
                                          />
                                        </button> */}
                                        <button
                                          // type="button"                     // avoid submit in a <form>
                                          onClick={(e) => addItemToWishlist(e, product)}
                                          className="watch"
                                        // aria-pressed={isProductPresentInWishlist(product)}
                                        >
                                          <LikeIcon
                                            stroke={isProductPresentInWishlist(product) ? "red" : "#627284"}
                                            fill={isProductPresentInWishlist(product) ? "red" : "#627284"}
                                            className="d-block mx-auto eye"
                                          />

                                        </button>

                                      </div>
                                    </div>

                                    <div className="product-text">
                                      <a
                                        className="text-decoration-none"
                                        href={generateUrl(product)}

                                        data-toggle="tooltip"
                                        data-placement="right"
                                        title={product.vendor_article_name}
                                      >
                                        <p className="product-name text-truncate">
                                          {product.vendor_article_name}
                                        </p>
                                      </a>
                                      <div className="rating  d-lg-flex d-none">
                                        <p className="rating-number">
                                          {product && product.product_reviews && product.product_reviews.length > 0 ? (
                                            (product && product.product_reviews.length > 0
                                              ? (product.product_reviews.reduce((acc, review) => acc + (review.rating || 0), 0) / product.product_reviews.length)
                                              : "0")) : (
                                            "0"
                                          )}
                                        </p>
                                      </div>

                                      <p className="product-author d-lg-block d-none">
                                        By:{" "}
                                        <a
                                          className="product-author-className"
                                          href={`/product-brands/${product.brand_name}`}
                                          rel="noreferrer">
                                          {product.brand_name}
                                        </a>
                                      </p>
                                    </div>

                                    <div className="d-lg-flex d-flex-column justify-content-between align-items-center">
                                      <div className="price d-flex d-lg-block">
                                        {product.mrp == product.final_price ? (
                                          <>
                                      {/* <span style={{ display: "inline", marginRight: "5px" }}>MRP:</span>
                                      <p className="discount" style={{ display: "inline", margin: 0 }}>
                                       &#8377; {product.mrp}
                                      </p> */}
                                        <p className="product-categorytwo">
                                                    MRP:<span className="strike" style={{ textDecoration: "none" }}>₹ {product.mrp}</span>
                                        </p>
                                        <p className="product-price">&#8377; {product.final_price}</p>
                                          </>
                                        ) : (
                                          <>
                                            <p className="product-categorytwo">
                                                    MRP:<span className="strike">₹ {product.mrp}</span>
                                                </p>
                                            <p className="product-price">&#8377; {product.final_price}</p>
                                          </>
                                        )}
                                      </div>
                                      {
                                        product?.stock_status === "Out Stock" && product?.back_order_quantity == 0 ? (
                                          <div className="d-flex-column pb-0 pb-lg-5">
                                            <p className="text-center mb-0" style={{ color: 'red', fontSize: "10px" }}>
                                              Out Of Stock
                                            </p>
                                            <button
                                              className="text-decoration-none align-items-center justify-content-center jus w-100 d-flex cart"
                                              disabled
                                            >
                                              <FontAwesomeIcon className="mr-2" icon={faShoppingCart} size="lg" />
                                              {isProductPresentInCart(product) ? "Add to Cart" : "Add to Cart"}
                                            </button>
                                          </div>
                                        ) : (
                                          <div className="d-flex-column pb-0 pb-lg-5">
                                            <p className="text-center mb-0" style={{ fontSize: "10px" }}>
                                              &nbsp;
                                            </p>
                                            <button
                                              onClick={(e) => addItemToCart(e, product)}
                                              className="text-decoration-none align-items-center justify-content-center jus w-100 d-flex cart"
                                            >
                                              <FontAwesomeIcon className="mr-2" icon={faShoppingCart} size="lg" />
                                              {isProductPresentInCart(product) ? "Checkout" : "Add to Cart"}
                                            </button>
                                          </div>
                                        )
                                      }
                                    </div>
                                  </div>
                                </div>


                                {products?.length > 5 && index === 5 && <div className="mb-3">
                                  <Image
                                    className="w-100 d-block img-fluid mx-auto"
                                    itemID={2}
                                    src={getAgeImage()}
                                    width={880}
                                    height={284}
                                    alt="homebanner"
                                  />
                                </div>}
                              </>
                            );
                          })
                        ) 
                      }
                      { loading && (
<div className="d-flex justify-content-center" style={{ height: "100vh" }}>
  <Spinner animation="border" role="status">
    <span className="visually-hidden">Loading...</span>
  </Spinner>
</div>
                      )} 

                      { !loading && products.length === 0 && (
                        <span className="d-flex justify-content-center">No Products found.</span>
                      )}

                    </div>
                  </div>
                  {!loading && products.length > 0 && (
                  <div className="products-pagination" id="products-pagination">
                    <ReactPaginate
                      className="pagination justify-content-center"
                      pageClassName="page-item page-link"
                      nextClassName="page-item page-link"
                      breakClassName="page-item page-link"
                      previousClassName="page-item page-link"
                      activeClassName="active"
                      breakLabel="..."
                      nextLabel=">"
                      onPageChange={handlePageClick}
                      pageRangeDisplayed={2}
                      marginPagesDisplayed={1}
                      pageCount={totalPages}
                      forcePage={parseInt(searchParams?.get("page") || 1) - 1}
                      previousLabel="<"
                      renderOnZeroPageCount={null}
                    />
                  </div>
                  )} 
                </div>
                { !loading && products.length > 0 && (
                <div className="foot-section order-3">
                  <div className="bottom-border"></div>
                  <div className="dynamic-content" dangerouslySetInnerHTML={{ __html: catadata?.description }}></div>
                </div>
                )}
              </div>
            </div>
          </div>
          {/* ) : (
            <div
              style={{
                textAlign: "center",
                position: "absolute",
                left: "50%",
                transform: "translate(-50%, -50%)",
                top: "50%",
              }}
            >
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
            </div>
          )} */}
        </div>

        <Footer />
        <div className="">
          <ScrollToTop isVisible={isVisible} />
        </div>
        {categoryPopup && categoryPopup.length > 0 &&
          <CategoryPopup
            show={modalCategoryPopupShow}
            onHide={closeCategoryPopupModal}
            popupData={categoryPopup}
          />
        }
      </div>
    </>
  );
}


