
"use client"; // if you're on Next.js 13+ app router, keep this; remove if using pages router
import { faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect } from "react";
import Spinner from "react-bootstrap/Spinner";
// import "react-caroussel/dist/index.css";
import toast from "react-hot-toast";
import ReactPaginate from "react-paginate";
import { useDispatch, useSelector } from "react-redux";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import Link from "next/link"; // ✅ replace react-router-dom Link
import { useRouter } from "next/router"; // ✅ replaces useNavigate + useParams
import eye from "../../assets/images/eye.svg";
import houseChimney from "../../assets/images/house-chimney.png";
import skinbanner from "../../assets/images/skinbanner.png";
import LikeIcon from "../../assets/svg-components/LikeIcon";
// import "../css/skin.css";
import {
  addProductToCart,
  addProductToWishlist,
  deleteProductFromWishlist,
  fetchCuratedProducts
} from "../../redux/action";
import { pagePaths } from "../../routes/constant";
import { generateUrl } from "../../utils/constants/common.constants";
import useCustomerLoggedIn from "../../utils/hooks/useCustomerLoggedIn";
import Footer from "../../views/Footer";
import Header from "../../views/Header";
import Image from "next/image";

export default function CuratedProducts() {
  const router = useRouter();
  const { curatedSlug } = router.query; // ✅ replaces useParams()
  const { isLoggedIn } = useCustomerLoggedIn();

  const dispatch = useDispatch();
  const {
    curatedProducts,
    wishlistProducts,
    cartProducts,
    loading,
    catadata,
    productPaginationData: { totalPages } = {},
  } = useSelector((state) => state.customer);

  useEffect(() => {
    if (curatedSlug) {
      dispatch(fetchCuratedProducts(curatedSlug));
    }
  }, [dispatch, curatedSlug]);
  console.log(curatedProducts, 'curatedProducts')
  const handlePageClick = (event) => {
    router.push({
      pathname: `/curated-products/${curatedSlug}`,
      query: { page: event.selected + 1 },
    });
  };

  const isProductPresentInWishlist = (product) =>
    !!wishlistProducts?.find?.((item) => item.product_id === product.product_id);

  const isProductPresentInCart = (product) =>
    !!cartProducts?.find?.((item) => item.product_id === product.product_id);

  const addItemToCart = (e, product) => {
    e.preventDefault();
    if (!product?._id) return;
    if (isProductPresentInCart(product)) {
      router.push("/cart");
    } else {
      // dispatch(addProductToCart(product.id, 1));
      dispatch(addProductToCart({ product_id: product.product_id, quantity: 1 }));

    }
  };

  const addItemToWishlist = async (e, product) => {
    // stop the click from triggering parent handlers (e.g., <Link> on the card)
    e.preventDefault();
    // e.stopPropagation();
    if (isLoggedIn) {
      const id = product?.product_id;           // or product?._id — make sure this matches your data!
      if (!id) return;

      try {

        if (!isProductPresentInWishlist(product)) {
          await addProductToWishlist(id);   // await if this hits an API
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
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.href.includes("session_")) {
      router.push(pagePaths.cart);
    }
  }, [router]);



  return (
    <div className="container-fluid px-lg-0">
      <div className="bottom-border"></div>
      <Header />
      <div className="container">
        <div className="d-flex home-back-section">
          <Link href={pagePaths.home}>
            <Image
              className="img-fluid d-block"
              src={houseChimney}
              width={16}
              height={16}
              alt="home-icon"
            />
          </Link>
          <Link href={`/`} className="section mb-0 ml-3" style={{ textDecoration : 'none'}}>
           / <span className="ml-3">curated-products</span>
          </Link>
          <Link href={`/curated-products/${curatedSlug}`} className="section mb-0 ml-3">
            / <span className="ml-3">{curatedSlug || "Search result"}</span>
          </Link>
        </div>
      </div>

      <div className="bottom-border"></div>

      <div className="container">
        {/* <!-- Skincare section starts --> */}
        {!loading ? (
          <div className="skin-care">
            <div className="row">
              <div className="col-lg-12 order-1 order-lg-2" id="skin-banners">
                <div className="product-carousel">
                  <div className="product-carousel">
                    <div className="row text-right">
                      <a className="text-decoration-none" href="#"></a>
                    </div>

                    <div className="row">
                      {!!curatedProducts?.length &&
                        curatedProducts?.map((product, index) => {
                          let product_front_image;
                          if (product?.product_images) {
                            product_front_image = product?.product_images[0].image;
                          } else {
                            product_front_image = product?.front_image;
                          }

                          return (
                            <>
                              <div className="col-lg-3  col-md-6 col-6 mb-3" key={product.id}>
                                <div className="arrivals card">
                                  <div className="d-flex flex-nowrap justify-content-between">
                                    <div className="d-lg-block d-none">
                                      {/* {product.discount_percent > 0 ? (
                                        <p className="sale-heading">-{Number(product.discount_percent)} % </p>
                                      ) : (
                                        <div
                                          style={{
                                            backgroundColor: product.discount_amount !== 0 ? "sale-heading" : "white",
                                          }}
                                        >
                                          {product.discount_amount !== 0 ? (
                                            <p className="sale-heading">{product.discount_amount} ₹</p>
                                          ) : (
                                            <p className="sale-heading">{product.discount_amount}</p>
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
                                    <a href={generateUrl(product)} className="">
                                      <div className="product">
                                        <Image
                                          src={product_front_image}
                                          width={218}
                                          height={172}
                                          className="img-fluid"
                                          alt="product11"
                                        />
                                      </div>
                                    </a>
                                    <div className="cart-icons align-self-end align-self-lg-start">
                                      <div className="watch">
                                        <a href={generateUrl(product)}>
                                          <Image
                                            src={eye}
                                            width={10}
                                            height={10}
                                            className="d-block mx-auto eye"
                                            alt="eye"
                                          />
                                        </a>
                                      </div>
                                      <button onClick={(e) => addItemToWishlist(e, product)} className="watch">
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
                                      <p className="rating-number">4.7</p>
                                    </div>

                                    <p className="product-author d-lg-block d-none">
                                      By:{" "}
                                      <a
                                        className="product-author-className"
                                        href={`/product-brands/${product.brand_name}`}
                                        rel="noreferrer"
                                      >
                                        {product.brand_name}
                                      </a>
                                    </p>
                                  </div>

                                  <div className="d-lg-flex d-flex-column justify-content-between align-items-center">
                                    <div className="price d-flex d-lg-block">
                                      <p className="discount">&#8377; {product.mrp}</p>
                                      <p className="product-price">&#8377; {product.final_price}</p>
                                    </div>

                                    <button
                                      onClick={(e) => addItemToCart(e, product)}
                                      className="text-decoration-none align-items-center justify-content-center jus w-100 d-flex cart"
                                    >
                                      <FontAwesomeIcon className="mr-2" icon={faShoppingCart} size="lg" />{" "}
                                      {isProductPresentInCart(product) ? "Checkout" : "Add to Cart"}
                                    </button>
                                  </div>
                                </div>
                              </div>
                              {curatedProducts?.length > 5 && index === 5 && (
                                <div className="mb-3">
                                  <Image
                                    className="w-100 d-block img-fluid mx-auto"
                                    itemID={2}
                                    src={skinbanner}
                                    width="880px"
                                    height="284px"
                                    alt="homebanner"
                                  />
                                </div>
                              )}
                            </>
                          );
                        })}
                    </div>
                  </div>
                  <div className="curatedProducts-pagination" id="curatedProducts-pagination">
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
                      pageRangeDisplayed={5}
                      pageCount={totalPages}
                      forcePage={parseInt(router.query.page || 1) - 1}
                      previousLabel="<"
                      renderOnZeroPageCount={null}
                    />
                  </div>
                </div>
              </div>

              <div className="foot-section order-3">
                <div className="bottom-border"></div>
                <h2 className="foot-text">{catadata?.name}</h2>
                <div
                  className="dynamic-content"
                  dangerouslySetInnerHTML={{ __html: catadata?.description }}
                ></div>
              </div>
            </div>
          </div>
        ) : (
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
        )}
      </div>
      <Footer />
    </div>
  );
}
