// import React from 'react';
// import Head from 'next/head';

// export default function ConcernPage({ productSlug }) {
//   return (
//     <>
//       <Head>
//         <title>Concern Page</title>
//       </Head>
//       <div className="p-6">
//         <h1 className="text-xl font-bold">Slug: {productSlug}</h1>
//       </div>
//     </>
//   );
// }

// export async function getServerSideProps(context) {
//   const { productSlug } = context.params;
//   console.log("✅ SSR Slug:", productSlug);

//   return {
//     props: {
//       productSlug,
//     },
//   };
// }


import { faGem, faShoppingCart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Rating from "@mui/material/Rating";
import _ from "lodash";
import { useEffect, useMemo, useRef, useState } from "react";
import Accordion from "react-bootstrap/Accordion";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import Modal from "react-bootstrap/Modal";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
// import "react-caroussel/dist/index.css";
import Head from "next/head";
import ReactImageMagnify from "react-image-magnify";
import { useSelector, useDispatch } from "react-redux";
import { useMediaQuery } from "react-responsive";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import Link from "next/link";
import { useRouter } from "next/router";
import PopupModal from "@/views/Header/HomePopup";
import cash from "../../assets/images/cash.svg";
import shipping from "../../assets/images/Shipping.svg"
import curated from "../../assets/images/curated.svg";
import eye from "../../assets/images/eye.svg";
import houseChimney from "../../assets/images/house-chimney.png";
import map from "../../assets/images/map.svg";
import noproduct from "../../assets/images/noimageavailable.png";
import copydata from "../../assets/images/productCopy.svg";
import mail from "../../assets/images/productEmail.svg";
import facebook from "../../assets/images/productfacebook.svg";
import linkedin from "../../assets/images/productlinkedin.svg";
import share from "../../assets/images/productshare.svg";
import Return from "../../assets/images/return.svg";
import twitter from "../../assets/images/twitter.svg";
import whatsapp from "../../assets/images/whatsapp.svg";
import LikeIcon from "../../assets/svg-components/LikeIcon";
import CarouselSlider from "../../components/CarouselSlider";
// import "../../css/product_details.css";
import {
    addProductToCart,
    addProductToWishlist,
    deleteProductFromWishlist,
    fetchProductBySlug,
    getpossibleDeliveryData,
    fetchCartProducts
} from "../../redux/action";
import { pagePaths } from "../../routes/constant";
import api from "../../utils/api.utils";
import { addDays, zipCodePattern } from "../../utils/common.utils";
import { apiUrls, httpCode } from "../../utils/constants/api.constants";
import { generateUrl } from "../../utils/constants/common.constants";
import { env } from "../../config/env.config";
import axios from "axios";
import Dropdown from "react-bootstrap/Dropdown";
import toast from "react-hot-toast";
import CryptoJS from "crypto-js";
import useCustomerLoggedIn from "../../utils/hooks/useCustomerLoggedIn";
import Footer from "../../views/Footer";
import Header from "../../views/Header";
import CategoryPopup from "../../views/Header/HomePopup";
import ScrollToTop from '../../views/ScrollToTop';
import Image from "next/image";

export default function Productdetails() {
    const router = useRouter();
    const { slug } = router.query;
    // const productSlug = slug ? slug.join("/") : "";
    const productSlug = Array.isArray(slug) ? slug[slug.length - 1] : slug;
    const dispatch = useDispatch();

    const [newArrivals, setNewArrivals] = useState([]);
    const { wishlistProducts, cartProducts } = useSelector(
        (state) => state.customer
    );
    const [key, setKey] = useState("details");
    const [product, setProduct] = useState({});
    const [selectedImage, setSelectedImage] = useState("");
    const [possibleDeliveryData, setPossibleDeliveryData] = useState("");
    const [pinCode, setPinCode] = useState("");
    const isMobile = useMediaQuery({ maxWidth: 767 });
    // ✅ Detect if it's a desktop screen (width ≥ 992px)
    const isDesktop = useMediaQuery({ minWidth: 992 });
    const [removedProductReview, setRemovedProductReview] = useState([]);
    const [modalProductPopupShow, setmodalProductPopupShow] = useState(false);
    const [openShippingCharges, setIsOpenShippingCharges] = useState(false);
    const openShippingChargesModal = () => setIsOpenShippingCharges(!openShippingCharges);
    const closeShippingChargesModal = () => setIsOpenShippingCharges(false);
    const [isVisible, setIsVisible] = useState(false);
    const [shiprocketToken, setShiprocketToken] = useState("");
    const { isLoggedIn } = useCustomerLoggedIn();

    const fullUrl =
        typeof window !== "undefined" ? window.location.href : "";
    const productUrl = fullUrl;
    const productName = "Product Details";

    // ------- your existing share functions remain unchanged -------
    const shareViaWhatsApp = () => {
        const message = `${productUrl}`;
        const encodedMessage = encodeURIComponent(message);
        const url = `https://api.whatsapp.com/send?text=${encodedMessage}`;
        window.open(url, "_blank");
    };

    const shareContent = () => {
        const message = `${productUrl}`;
        if (navigator.share) {
            navigator
                .share({
                    title: productName,
                    text: message,
                    url: productUrl,
                })
                .catch(() => shareViaWhatsApp()); // fallback
        } else {
            shareViaWhatsApp(); // fallback
        }
    };

    const shareViaEmail = () => {
        const url = `mailto:?subject=Check out this product&body=${encodeURIComponent(
            `${productUrl}`
        )}`;
        window.open(url, "_blank");
    };

    const copyToClipboard = () => {
        navigator.clipboard
            .writeText(productUrl)
            .then(() => toast.success("Product URL copied to clipboard!"))
            .catch((err) => console.error("Failed to copy: ", err));
    };

    const shareViaFacebook = () => {
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            productUrl
        )}`;
        window.open(url, "_blank");
    };

    const shareViaLinkedIn = () => {
        const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
            productUrl
        )}`;
        window.open(url, "_blank", "width=600,height=400");
    };

    const shareViaTwitter = () => {
        const text = `${productUrl}`;
        const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
            text
        )}`;
        window.open(url, "_blank", "width=600,height=400");
    };

    // ------- rest of your logic stays the same -------
    useEffect(() => {
        if (!productSlug) return;
        fetchProductBySlug(productSlug).then((blogRes) => {
            if (blogRes) {
                const { product_reviews } = blogRes;
                if (product_reviews && product_reviews.length > 10) {
                    const removedProductReviewCopy = product_reviews.slice(
                        10,
                        product_reviews.length
                    );
                    product_reviews.splice(10, product_reviews.length);
                    setRemovedProductReview(removedProductReviewCopy);
                }
                setProduct(blogRes);
                console.log("==============", blogRes)
            }
        });
    }, [productSlug]);

    const capitalizeFirstLetter = (str) => {
        if (!str || typeof str !== "string") return "";
        return str.charAt(0).toUpperCase() + str.slice(1);
    };
    const isProductPresentInWishlist = (product) =>
        !!wishlistProducts?.find?.((item) => item.product_id === product.product_id);

    const isProductPresentInCart = (product) =>
        !!cartProducts?.find?.((item) => item.product_id === product.product_id);


    // const addItemToCart = (e, product) => {
    //     e.preventDefault();
    //     if (!product?._id) return;
    //     if (isProductPresentInCart(product)) {
    //         router.push("/cart");
    //     } else {
    //         dispatch(addProductToCart({ product_id: product.product_id, quantity: 1 }));

    //     }
    // };

    const addItemToCart = (e, product, quantity) => {
        e.preventDefault();
        if (product?._id) {
            //if (isProductPresentInCart(product)) {
            //navigate("/cart");
            //} else {
            dispatch(addProductToCart({ product_id: product.product_id, quantity }));
            //}
        }
    };

    useEffect(() => {
        dispatch(fetchCartProducts());
    }, [dispatch])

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
    const { accessToken } = useSelector((state) => state.auth);
    const [activeKey, setActiveKey] = useState(null);

    // Toggle the active key for each accordion item
    const handleToggle = (key) => {
        setActiveKey(activeKey === key ? null : key);
    };

    const loadScript = (src) => {
        return new Promise((resolve, reject) => {
            const script = document.createElement("script");
            script.src = src;
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error(`Failed to load script: ${src}`));
            document.body.appendChild(script);
        });
    };

    // -------------------- SHIPROCKET SDK LOADING (COMMENTED) --------------------
    // useEffect(() => {
    //     const link = document.createElement("link");
    //     link.rel = "stylesheet";
    //     link.href = "https://checkout-ui.shiprocket.com/assets/styles/shopify.css";
    //     document.head.appendChild(link);

    //     loadScript("https://checkout-ui.shiprocket.com/assets/js/channels/shopify.js")
    //         .then(() => {
    //             const button = document.getElementById("buyNow");
    //             if (button) {
    //                 button.addEventListener("click", addBuynow);
    //             }
    //         })
    //         .catch((error) => console.error(error));

    //     return () => {
    //         const button = document.getElementById("buyNow");
    //         if (button) {
    //             button.removeEventListener("click", addBuynow);
    //         }
    //     };
    // }, []);
    // ------------------------------------------------------------------------

    // -------------------- GOKWIK SDK LOADING --------------------
    useEffect(() => {
        // Load GoKwik SDK script
        loadScript("https://sandbox.pdp.gokwik.co/v4/build/gokwik.js")
            .then(() => {
                console.log("GoKwik SDK loaded successfully");
            })
            .catch((error) => {
                console.error("Failed to load GoKwik SDK:", error);
            });
    }, []);
    // ------------------------------------------------------------------------

    const [timestamp, setTimestamp] = useState('');
    const getCurrentTimestamp = () => {
        const now = new Date();
        return now.toISOString(); // Returns the ISO string with 'Z' suffix for UTC
    };
    useEffect(() => {
        const currentTimestamp = getCurrentTimestamp();
        setTimestamp(currentTimestamp);
    }, []);


    // -------------------- SHIPROCKET CHECKOUT (COMMENTED) --------------------
    // const addBuynow = async (event, product, quantity = 1) => {
    //     const variant_id = product.product_id.toString();
    //     const data = {
    //         cart_data: {
    //             items: [
    //                 {
    //                     variant_id: variant_id,
    //                     quantity: quantity
    //                 }
    //             ]
    //         },
    //         redirect_url: "https://beta.cureka.com/faster-order",
    //         timestamp: timestamp
    //     };

    //     const key = 'AVaEd0C6xJsgW5PYdL5WPkbSh8GHHE9b'
    //     const payload = JSON.stringify(data);
    //     const hmac = CryptoJS.HmacSHA256(payload, key).toString(CryptoJS.enc.Base64);
    //     // console.log(payload, 'payload')
    //     try {
    //         const response = await axios.post('https://checkout-api.shiprocket.com/api/v1/access-token/checkout', payload, {
    //             headers: {
    //                 'Content-Type': 'application/json',
    //                 'X-Api-Key': '1OXaKLiBm7r3OVKI',
    //                 'X-Api-HMAC-SHA256': hmac
    //             },
    //         });
    //         //console.log(response.data.result.token, 'response')
    //         // shiprocketToken = response.data.result.token
    //         const token = response.data.result.token;
    //         setShiprocketToken(token)
    //         if (window.HeadlessCheckout) {
    //             // Assuming addToCart accepts product data and token
    //             window.HeadlessCheckout.addToCart(event, token);
    //         } else {
    //             console.error('HeadlessCheckout is not available.');
    //         }
    //     } catch (error) {
    //         console.error('shiprocket error:', error);
    //         // toast.error('Something went to wrong');
    //     }
    // };
    // ------------------------------------------------------------------------

    // -------------------- GOKWIK CHECKOUT --------------------
    // Helper function to wait for SDK to be ready
    const waitForGoKwikSDK = (maxAttempts = 10, delay = 200) => {
        return new Promise((resolve, reject) => {
            let attempts = 0;
            const checkSDK = () => {
                if (window.gokwikSdk && typeof window.gokwikSdk.initCheckout === 'function') {
                    resolve(window.gokwikSdk);
                } else if (attempts < maxAttempts) {
                    attempts++;
                    setTimeout(checkSDK, delay);
                } else {
                    reject(new Error("GoKwik SDK failed to load"));
                }
            };
            checkSDK();
        });
    };

    const initiateGoKwikCheckout = async (event, product, quantity = 1) => {
        try {
            // Wait for SDK to be fully ready
            const gokwikSdk = await waitForGoKwikSDK();

            // Get merchant ID from environment
            const merchantId = env.NEXT_PUBLIC_GOKWIK_MID || process.env.NEXT_PUBLIC_GOKWIK_MID;

            // Debug: Log environment values
            console.log("Environment check - env.NEXT_PUBLIC_GOKWIK_MID:", env.NEXT_PUBLIC_GOKWIK_MID);
            console.log("Environment check - process.env.NEXT_PUBLIC_GOKWIK_MID:", process.env.NEXT_PUBLIC_GOKWIK_MID);

            // Validate merchant ID exists
            if (!merchantId || merchantId.trim() === "") {
                console.error("GoKwik Merchant ID is not configured. Please set NEXT_PUBLIC_GOKWIK_MID in environment variables.");
                toast.error("Checkout configuration error. Please contact support.");
                return;
            }

            // Validate merchant ID format (should not be empty after trim)
            const trimmedMerchantId = merchantId.trim();
            if (trimmedMerchantId.length === 0) {
                console.error("GoKwik Merchant ID is empty after trimming.");
                toast.error("Checkout configuration error. Please contact support.");
                return;
            }

            // Generate unique checkout ID (you can use cart_id or generate one)
            const merchantCheckoutId = `CHK_${Date.now()}_${product.product_id}`;

            console.log("Initializing GoKwik checkout with merchant ID:", merchantId);
            console.log("Merchant Checkout ID:", merchantCheckoutId);
            console.log("Product:", product);

            // Note: CORS errors from GoKwik SDK are expected in development
            // These are suppressed globally in _app.js

            // Prepare checkout configuration
            const checkoutConfig = {
                environment: "sandbox", // Change to "production" for live
                type: "merchantInfo",
                mid: merchantId.trim(), // Ensure no whitespace
                phoneNumber: "", // Optional - can be populated from user data
                merchantParams: {
                    merchantCheckoutId: merchantCheckoutId,
                    // customerToken: "USER_TOKEN_IF_AVAILABLE" // Optional
                },
                origin_referrer: window.location.href,
                ad_source: "?utm_source=bio&utm_medium=instagram",
                landing_page: window.location.origin
            };

            console.log("GoKwik Checkout Config:", JSON.stringify(checkoutConfig, null, 2));

            gokwikSdk.initCheckout(checkoutConfig);
        } catch (error) {
            console.error("GoKwik checkout error:", error);

            // Provide specific error messages
            if (error.message && error.message.includes("failed to load")) {
                toast.error("Checkout is loading. Please wait a moment and try again.");
            } else {
                // Note: CORS and 400 errors from SDK are expected in development
                // These will be resolved when domain is whitelisted with GoKwik
                console.warn("GoKwik SDK error (this is expected in development until domain is whitelisted):", error.message || error);
                toast.error("Checkout initialization failed. Please ensure your domain is whitelisted with GoKwik or contact support.");
            }
        }
    };

    // Alias for backward compatibility
    const addBuynow = initiateGoKwikCheckout;
    // ------------------------------------------------------------------------

    const allProductImages = _.get(product, 'product_images', []);
    // to show the images on product details api 
    useEffect(() => {
        if (allProductImages.length > 0) {
            setSelectedImage(allProductImages[0]);
        }
        else {
            setSelectedImage(noproduct);

        }
    }, [allProductImages]);

    // useEffect(() => {
    //     if (product?.category_id) {
    //         const query = {};
    //         query.pageSize = 8;
    //         query.page = 1;
    //         query.sortBy = "created_at";
    //         query.category_id = product?.category_id;
    //         api.get(apiUrls.products, { params: query }).then((res) => {
    //             console.log("query",query);

    //             if (res.status === httpCode.SUCCESS) {
    //                 setNewArrivals(res.data?.products || []);
    //                 console.log("========",newArrivals);

    //             }
    //         });
    //     }
    // }, [product?.category_id]);

    useEffect(() => {
        if (product?.product_id) {
            console.log("Product ID:", product.product_id);

            api
                .get(apiUrls.relatedProducts, {
                    params: { product_id: product.product_id }, // ✅ send as query param
                })
                .then((res) => {
                    console.log("Related products response:", res.data);
                    if (res.status === httpCode.SUCCESS) {
                        setNewArrivals(res.data?.products || []);
                        console.log("newArrivals", newArrivals);

                    }
                })
                .catch((err) => {
                    console.error("Error fetching related products:", err);
                });
        }
    }, [product?.product_id]);



    const [show, setShow] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);
    /*const allProductImages = [
      product?.back_image,
      product?.side_image,
      product?.detail_angle,
      product?.look_shot_image,
      product?.additional_image_1,
      product?.additional_image_2,
    ];*/
    const [quantity, setQuantity] = useState(1);
    const [inputValue, setInputValue] = useState("1");

    const handleQuantityChange = (e) => {
        const enteredValue = e.target.value;
        setInputValue(enteredValue); // Update the input value state

        const parsedValue = parseInt(enteredValue); // Parse the entered value
        const minQuantity = (product.min_order_quantity > 0) ? product.min_order_quantity : 1;
        // const maxQuantity = (product.max_order_quantity > 0) ? product.max_order_quantity : 20; // Example maximum value
        const maxQuantity = 20
        if (!isNaN(parsedValue) && parsedValue >= minQuantity && parsedValue <= maxQuantity) {
            // If entered value is a valid number within the allowed range
            setQuantity(parsedValue);
        }
    };
    const increaseQuantity = () => {
        if (quantity < 20) {
            setQuantity(quantity + 1);
        }
    };

    const decreaseQuantity = () => {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    };

    const handleBlur = () => {
        // Reset to valid quantity if the input value is invalid on blur
        setInputValue(quantity.toString());
    };
    const handlePinCode = () => {
        // Validation: Check if pincode is empty or invalid
        if (!pinCode || !/^\d{6}$/.test(pinCode)) {
            toast.error("Please enter a valid 6-digit pincode containing only numbers.");
            return;
        }
        const zipCodes = product.packer_name_and_address_with_pincode.match(zipCodePattern);
        const request = {
            pickup_postcode: zipCodes[0],
            delivery_postcode: pinCode,
            weight: product.weight_kg,
            cod: 1 // TODO
        }
        getpossibleDeliveryData(request).then((rep) => {
            if (rep) {
                const obj = {
                    date: addDays(rep.estimated_delivery_days),
                    shipping: "Shippping Charges"
                }
                setPossibleDeliveryData(obj);
            }
        });
    }

    const slidesToShow = useMemo(() => {
        return allProductImages?.length > 3 ? 3 : allProductImages?.length;
    }, [allProductImages?.length]);

    const loadMoreReviews = () => {
        const productCopy = _.cloneDeep(product);
        const addRemovedItems = [...productCopy.product_reviews, ...removedProductReview];
        productCopy.product_reviews = addRemovedItems;
        setProduct(productCopy);
        setRemovedProductReview([]);
    }
    const closeCartegoryPopupModal = () => {
        setmodalProductPopupShow(false);
    }
    const videoRef = useRef(null);

    const handleScroll = () => {
        if (window.scrollY > 200) {
            setIsVisible(true);
        } else {
            setIsVisible(false);
        }
    };

    useEffect(() => {
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // State to track when to scroll to the Review section
    const [scrollToReview, setScrollToReview] = useState(false);

    // Function to handle opening and scrolling to the "Review" tab
    const handleOpenReviewTab = () => {
        setKey("reviews"); // Set active tab to "Review"
        setScrollToReview(true); // Set flag to scroll after tab is switched
    };

    // Effect to handle smooth scroll after the tab is switched to "Review"
    useEffect(() => {
        if (scrollToReview && key == "reviews") {
            const reviewTabElement = document.getElementById("reviews");
            if (reviewTabElement) {
                reviewTabElement.scrollIntoView({ behavior: "smooth" });
            }
            setScrollToReview(false); // Reset the flag after scrolling
        }
    }, [scrollToReview, key]); // Dependency on scrollToReview and key to trigger the scroll
    console.log(product?.product_images?.[0]?.image || "", "product?.product_images");
    const firstImage = product?.product_images?.length > 0 ? product.product_images[0].image : noproduct;
    console.log(firstImage);

    const productSchema = {
        "@context": "https://schema.org/",
        "@type": "Product",
        name: product?.vendor_article_name,
        image: product?.product_images?.length
            ? product.product_images.map((img) => img.image)
            : [],
        description: product?.metaDescription,
        sku: product?.sku,
        brand: {
            "@type": "Brand",
            name: product?.brandName,
        },
        offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product?.final_price,
            availability: "https://schema.org/InStock",
            url: `https://beta.cureka.com/${product?.url}`,
        },
    };


    return (
        <>
            <Head>
                <title>{product?.meta_title || product?.vendor_article_name}</title>
                <meta name="title" content={product?.meta_title || product?.vendor_article_name} />
                <meta name="description" content={product?.metaDescription || 'Cureka'} />
                <link rel="canonical" href={fullUrl} />
                <meta property="og:url" content={fullUrl} />
                <link rel="icon" href="/fav.png" />
                <meta property="og:title" content={product?.metaTitle || 'Cureka'} />
                <meta property="og:description" content={product?.metaDescription || 'Cureka Info'} />
                <meta property="og:type" content="website" />
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(productSchema),
                    }}
                />
            </Head>

            <Header />
            {product && (
                <div className="container-fluid px-0 navbar-margin">
                    <div className="container">
                        <div className="d-flex home-back-section">
                            <Link href="/" style={{ width: "30px" }}>
                                <Image
                                    className="img-fluid d-block"
                                    src={houseChimney}
                                    width={16}
                                    height={16}
                                    alt="home-icon"
                                />
                            </Link>

                            <p className="section mb-0 ml-2">
                                <Link
                                    className="section"
                                    href={`/product-category/${product?.category_slug}`}
                                >
                                    {console.log(`/product-category/${product?.category_slug}`, '1')}
                                    {`/ Shop / ${capitalizeFirstLetter(product.category_name)}`}
                                </Link>

                                {product.sub_category_slug && product.sub_category_slug !== "null" && (
                                    <Link
                                        href={`/product-category/${(
                                            product?.category_slug
                                        )}/${(product?.sub_category_slug)}`}
                                        className="section"
                                    >
                                        {` / ${capitalizeFirstLetter(product.sub_category_name)} `}
                                    </Link>
                                )}

                                {product.sub_sub_category_slug &&
                                    product.sub_sub_category_slug !== "null" && (
                                        <Link
                                            href={`/product-category/${(
                                                product?.category_slug
                                            )}/${(
                                                product?.sub_category_slug
                                            )}/${(product?.sub_sub_category_slug)}`}
                                            className="section"
                                        >
                                            {` / ${capitalizeFirstLetter(product.sub_sub_category_name)}`}
                                        </Link>
                                    )}

                                <Link href={generateUrl(product)} className="section">
                                    {`/ ${capitalizeFirstLetter(product.vendor_article_name)}`}
                                </Link>
                            </p>
                        </div>
                    </div>

                    <div className="bottom-border"></div>
                    <div className="container">
                        <div className="row d-flex-column d-lg-flex position-relative" style={{ overflow: "visible" }}>
                            <div className="col-lg-4 mt-3" style={{ zIndex: "1" }}>
                                <div className="product-img">
                                    <ReactImageMagnify
                                        style={{ position: "absolute", zIndex: 9999 }}
                                        {...{
                                            smallImage: {
                                                alt: "Wristwatch by Ted Baker London",
                                                isFluidWidth: true,
                                                src: selectedImage?.image,
                                            },
                                            largeImage: {
                                                src: selectedImage?.image,
                                                width: 1100,
                                                height: 1800,
                                            },
                                            cursorOffsetX: 10
                                        }}
                                    />
                                </div>

                                <div className="" id="product-details">
                                    {
                                        slidesToShow < 3 ?
                                            <>
                                                {allProductImages.map((src) => {
                                                    if (!src) {
                                                        return null;
                                                    }
                                                    return (
                                                        <div
                                                            key={src}
                                                            className="item cursor-pointer"
                                                            onClick={() => setSelectedImage(src)}
                                                        >
                                                            <Image
                                                                src={src?.image?.trimStart()}
                                                                width={100}
                                                                height={101}
                                                                className="img-fluid"
                                                                alt="product_detail_2"
                                                            />
                                                        </div>
                                                    )
                                                })}
                                            </> :
                                            <CarouselSlider
                                                settings={{
                                                    dots: false,
                                                    slidesToShow: slidesToShow,
                                                    slidesToScroll: 1,
                                                    beforeChange: (currentSlide, nextSlide) => {
                                                        //console.log("Slide changed to", currentSlide, nextSlide, allProductImages);
                                                        setSelectedImage(allProductImages[nextSlide]);
                                                    },
                                                }}
                                            >
                                                {allProductImages.map((src) => {
                                                    if (!src) {
                                                        return null;
                                                    }
                                                    return (
                                                        <div
                                                            key={src}
                                                            className="item cursor-pointer"
                                                            onClick={() => setSelectedImage(src)}
                                                        >
                                                            <Image
                                                                src={src?.image?.trimStart()}
                                                                width={100}
                                                                height={101}
                                                                className="img-fluid"
                                                                alt="product_detail_2"
                                                            />
                                                        </div>
                                                    );
                                                })}
                                            </CarouselSlider>
                                    }
                                </div>
                            </div>
                            <div className="col-lg-8 row " >
                                <h1 className="product-heading p-0 mt-5">{product.vendor_article_name}</h1>

                                <div className="col-lg-6 pl-lg-0 mt-5">
                                    <h2 className="highlights">Highlights</h2>
                                    <div className="dynamic-content" dangerouslySetInnerHTML={{ __html: product.product_highlights }}></div>
                                    <div className="col-lg-12 pl-lg-0 mt-2 position-sticky" >
                                        {product.expert_advice && product.expert_advice !== 'null' && product.expert_advice !== 'undefined' && (
                                            <div>
                                                <h2 className="highlights">
                                                    Expert Advice
                                                </h2>
                                                <div className="dynamic-content" dangerouslySetInnerHTML={{ __html: product.expert_advice }}></div>
                                            </div>
                                        )}
                                    </div>
                                    {/* <
                                    > */}

                                </div>
                                <div className="col-lg-6">
                                    <div className="d-flex justify-content-end">
                                        <div>
                                            <Dropdown>
                                                <Dropdown.Toggle as="span" variant="link" style={{ textAlign: 'center' }} className="watch productcustom-dropdown-toggle">
                                                    <Image src={share} width={10} height={10} alt="share" style={{ cursor: 'pointer', marginLeft: "4px" }} />
                                                </Dropdown.Toggle>

                                                <Dropdown.Menu>
                                                    <Dropdown.Item onClick={shareViaEmail}>
                                                        <Image className="img-fluid mr-2" src={mail} width={20} height={20} alt="sad" /> Mail
                                                    </Dropdown.Item>
                                                    <Dropdown.Item onClick={shareContent}>
                                                        <Image className="img-fluid mr-2" src={whatsapp} width={20} height={20} alt="sad" /> What's App
                                                    </Dropdown.Item>
                                                    <Dropdown.Item onClick={shareViaFacebook}>
                                                        <Image className="img-fluid mr-2" src={facebook} width={20} height={20} alt="sad" /> Facebook
                                                    </Dropdown.Item>
                                                    <Dropdown.Item onClick={shareViaTwitter}>
                                                        <Image className="img-fluid mr-2" src={twitter} width={20} height={20} alt="sad" /> Twitter
                                                    </Dropdown.Item>
                                                    <Dropdown.Item onClick={shareViaLinkedIn}>
                                                        <Image className="img-fluid mr-2" src={linkedin} width={20} height={20} alt="sad" /> LinkedIn
                                                    </Dropdown.Item>
                                                    <Dropdown.Item onClick={copyToClipboard}>
                                                        <Image className="img-fluid mr-2" src={copydata} width={20} height={20} alt="sad" /> Copy URL
                                                    </Dropdown.Item>
                                                </Dropdown.Menu>
                                            </Dropdown>
                                        </div>

                                        <button onClick={(e) => addItemToWishlist(e, product)} className="watch">
                                            <LikeIcon
                                                stroke={isProductPresentInWishlist(product) ? "red" : "#627284"}
                                                fill={isProductPresentInWishlist(product) ? "red" : "#627284"}
                                                className="d-block mx-auto eye"
                                            />
                                        </button>
                                    </div>

                                    <div className="product-info">
                                        <p className="product-categorytwo"
                                        ><Link className="section" href={`/product-category/${product?.category_slug}`} >
                                                {product.category_name}
                                            </Link></p>

                                        <p className="product-categorytwo">
                                            By:<span className="product-company">
                                                <Link className="section" style={{ color: "#e75204" }} href={`/product-brands/${product?.brandName}`} >
                                                    {product.brandName}
                                                </Link></span> </p>

                                        <div className="d-flex">
                                            {/* <p className="yellow-productstar">★ ★ ★ ★ ★</p> */}
                                            <Rating name="simple-controlled" readOnly
                                                value={product?.ratingCount?.average} />


                                            <p className="productrate align-self-center">{product?.ratingCount?.average}</p>
                                            {product?.ratingCount?.totalReviews == 0 && product?.ratingCount?.totalReviews == 0 ? (
                                                <>
                                                    <p className="reviewrate align-self-center">Be A First Reviewer</p>
                                                </>
                                            ) : (
                                                <>
                                                    <p className="reviewrate align-self-center"
                                                        style={{ cursor: "pointer" }}
                                                        onClick={handleOpenReviewTab}>{product?.ratingCount?.totalReviews} Ratings & {product?.ratingCount?.totalReviews} Reviews</p>
                                                </>
                                            )}
                                        </div>
                                        {product.mrp == product.final_price ? (
                                            <>
                                                <p className="product-categorytwo">
                                                    MRP: <span className="strike" style={{ textDecoration: "none" }}>₹ {Number(product.mrp).toFixed(2)}</span>
                                                </p>
                                            </>
                                        ) : (
                                            <>
                                                <p className="product-categorytwo">
                                                    MRP: <span className="strike">₹ {Number(product.mrp).toFixed(2)}</span>
                                                </p>
                                            </>
                                        )}

                                        <div className="d-flex">
                                            <p className="price">
                                                Price:<span className="price-money">₹ {Number(product.final_price).toFixed(2)}</span>
                                            </p>

                                            <div className={product.discount_percent > 0 || product.discount_amount !== 0 ? "price-radius" : ""}>
                                                {product.discount_percent > 0 ? (
                                                    <p className="price-off mb-0">-{Number(product.discount_percent)} % </p>
                                                ) : (
                                                    product.discount_amount !== 0 && (
                                                        <p className="price-off mb-0">{Number(product.discount_amount)} ₹</p>
                                                    )
                                                )}
                                            </div>

                                            <p className="saved align-self-center">You Saved ₹ {Number(product.mrp - product.final_price).toFixed(2)}</p>
                                        </div>

                                        <p className="all-taxes">Inclusive of all taxes</p>

                                        <ul className="list-stock">
                                            <li className="stock"
                                                style={{
                                                    color: product.show_stock == 1 && product && product.stock_status == "Out Stock"
                                                        ? 'red' : 'green'
                                                }}>
                                                {/* {product?.show_stock == 1 && product?.stock_status == "Out Stock"
                                               ? 'Out Of Stock' : 'In Stock'} */}
                                                {product?.show_stock == 1 ? product?.stock_status == "Out Stock" ? "Out Of Stock" : "In Stock" : ""}

                                            </li>
                                        </ul>
                                        {product.size_chart !== "null" && product.size_chart !== "undefined" && (
                                            <>
                                                <>

                                                    <Button className="stock" onClick={handleShow}>
                                                        Size Chart
                                                    </Button>

                                                </>
                                                <Modal show={show} onHide={handleClose} backdrop="static" keyboard={false}>
                                                    <Modal.Header closeButton></Modal.Header>
                                                    <Modal.Body>
                                                        <Image className="img-fluid"
                                                            src={product.size_chart}
                                                            width={500} height={500}

                                                        />
                                                    </Modal.Body>
                                                </Modal>
                                            </>
                                        )}


                                        <div className="d-flex">

                                            <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
                                                {product?.product_type === 'variant' && product.variants?.length === 0 && (
                                                    <div className="moneycard active" style={{ marginRight: '10px', marginBottom: '10px' }}>
                                                        <a>{product.brand_size}</a>
                                                    </div>
                                                )}
                                                {/* {product.variants?.length > 0 && (
                                                    product.variants.map((style, index) => (
                                                        <div key={index} className="moneycard noactive" style={{ marginRight: '10px' }}>
                                                            <Link
                                                                href={generateUrl(style) || "#"} // Adjust the URL generation function as needed
                                                                className="wallet-money-link" // Add class name for styling if needed
                                                                rel="noopener noreferrer" // Recommended for security reasons

                                                            >
                                                                {style.brand_size}
                                                            </Link>
                                                        </div>
                                                    ))
                                                )} */}

                                                {product.sortedVariants && product.sortedVariants?.length > 0 &&
                                                    product.sortedVariants.map((style, index) => {
                                                        const isActive = style.brand_size === product.brand_size;
                                                        return (
                                                            <div
                                                                key={index}
                                                                className={`moneycard ${isActive ? "active" : "noactive"}`}
                                                                style={{
                                                                    marginRight: "10px",
                                                                    //   border: isActive ? "2px solid #007bff" : "1px solid #ccc",
                                                                    borderRadius: "6px",
                                                                    padding: "5px 10px",
                                                                    cursor: "pointer",
                                                                }}
                                                            >
                                                                <Link
                                                                    href={generateUrl(style) || "#"}
                                                                    className="wallet-money-link"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    {style.brand_size}
                                                                </Link>
                                                            </div>
                                                        );
                                                    })}

                                            </div>

                                        </div>
                                        {product.bundles?.length > 0 && (
                                            <p>Bundle Offers</p>
                                        )}
                                        <div className="d-flex">
                                            <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap' }}>
                                                {product.bundles?.length > 0 && (
                                                    product.bundles.map((style, index) => (
                                                        <div key={index} className="moneycard noactive" style={{ marginRight: '10px' }}>
                                                            <Link
                                                                href={generateUrl(style) || "#"} // Adjust the URL generation function as needed
                                                                className="wallet-money-link" // Add class name for styling if needed
                                                                // Open link in new tab
                                                                rel="noopener noreferrer" // Recommended for security reasons

                                                            >
                                                                {style.brand_size}
                                                            </Link>
                                                        </div>
                                                    ))
                                                )}
                                            </div>

                                        </div>
                                        {product && product.stock_status == "Out Stock" ? (
                                            <>
                                            </>
                                        ) : (
                                            <div className="mt-2 ">
                                                {/* <!--Sort by Accordion start--> */}
                                                <div id="sort">
                                                    <div>
                                                        <Form.Label className="price">Quantity:</Form.Label>
                                                    </div>                          <button
                                                        className="quantity-button"
                                                        onClick={decreaseQuantity}
                                                        disabled={quantity <= 1}
                                                    >
                                                        -
                                                    </button>
                                                    <span className="quantity-display">{quantity}</span>
                                                    <button
                                                        className="quantity-button"
                                                        onClick={increaseQuantity}
                                                        disabled={quantity >= 20}
                                                    >
                                                        +
                                                    </button>
                                                    {/* </div> */}
                                                </div>
                                                {product?.show_stock == 1 && product?.back_order_quantity < 10 && (
                                                    <p class="all-taxes">Only {product.back_order_quantity} Available</p>
                                                )}
                                                <div
                                                    id="sort-section"
                                                    aria-labelledby="sort"
                                                    data-parent="#accordion"
                                                    className="collapse show"
                                                >
                                                    <ul className="list-unstyled">
                                                        <li>
                                                            <a href="#"></a>
                                                        </li>
                                                    </ul>
                                                </div>
                                            </div>
                                        )
                                        }


                                        <div className="d-flex" >
                                            {
                                                product && product.stock_status == "Out Stock"
                                                    ? (
                                                        <>
                                                            <button
                                                                onClick={(e) => addItemToCart(e, product, quantity)}
                                                                className="text-decoration-none align-self-center d-flex readmore buy-btn mx-0"
                                                                href="cart"
                                                                disabled
                                                                style={{ opacity: "0.6" }}
                                                            >
                                                                <FontAwesomeIcon className="mr-2" icon={faShoppingCart} size="lg" />
                                                                {isProductPresentInCart(product) ? "Add to Cart" : "Add to Cart"}
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={(e) => addItemToCart(e, product, quantity)}
                                                                className="text-decoration-none align-self-center d-flex cart buy-btn mx-0"
                                                                href="cart"
                                                            >
                                                                <FontAwesomeIcon className="mr-2" icon={faShoppingCart} size="lg" />
                                                                Add to Cart
                                                            </button>
                                                        </>
                                                    )
                                            }

                                            {
                                                product && product.stock_status == "Out Stock"
                                                    ? (
                                                        <>
                                                            <button
                                                                onClick={(e) => addBuynow(e, product, quantity)}
                                                                className="text-decoration-none readmore buy-btn"
                                                                href="cart"
                                                                disabled
                                                                style={{ opacity: "0.6" }}
                                                            >
                                                                <FontAwesomeIcon className="mr-2" icon={faGem} size="lg" style={{ color: "#ffffff", }} />
                                                                Buy Now
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={(e) => addBuynow(e, product, quantity)}
                                                                className="text-decoration-none readmore cart buy-btn"
                                                                href="cart"
                                                                style={{ height: "48px" }}
                                                            >
                                                                <FontAwesomeIcon className="mr-2" icon={faGem} size="lg" style={{ color: "#ffffff", }} />
                                                                Buy Now
                                                            </button>

                                                        </>
                                                    )
                                            }
                                        </div>
                                        <div className="mobile-sticky-bar">
                                            <div className="mobile-quantity mr-2">
                                                <button
                                                    className="quantity-button"
                                                    onClick={decreaseQuantity}
                                                    disabled={quantity <= 1}
                                                >
                                                    -
                                                </button>
                                                <span className="quantity-display">{quantity}</span>
                                                <button
                                                    className="quantity-button"
                                                    onClick={increaseQuantity}
                                                    disabled={quantity >= 20}
                                                >
                                                    +
                                                </button>
                                            </div>

                                            <div className="mobile-actions">
                                                <button
                                                    onClick={(e) => addItemToCart(e, product, quantity)}
                                                    className={`mobile-btn1 add-to-cart ${product?.stock_status === 'Out Stock' ? 'disabled' : ''}`}
                                                    disabled={product?.stock_status === 'Out Stock'}
                                                >
                                                    <FontAwesomeIcon icon={faShoppingCart} className="mr-2" />
                                                    Add to Cart
                                                </button>

                                                <button
                                                    onClick={(e) => addBuynow(e, product, quantity)}
                                                    className={`mobile-btn buy-now ${product?.stock_status === 'Out Stock' ? 'disabled' : ''}`}
                                                    disabled={product?.stock_status === 'Out Stock'}
                                                >
                                                    <FontAwesomeIcon icon={faGem} className="mr-2" />
                                                    Buy Now
                                                </button>
                                            </div>
                                        </div>

                                        <div className="d-lg-flex d-flex-column justify-content-between">
                                            <p className="delivery">Delivery</p>
                                            <div className="delivers">
                                                <div className="address-three">
                                                    <div className="d-flex justify-content-between">
                                                        <p className="deliveraddress mb-0">
                                                            <Image
                                                                className="img-fluid mr-2"
                                                                src={map}
                                                                width={18}
                                                                height={20}
                                                                alt="map"
                                                            />
                                                            <input type="text" onChange={(e) => setPinCode(e.target.value)} placeholder="Enter Pin code" />
                                                        </p>
                                                        <a href="javascript:void(0)" onClick={handlePinCode} className="change align-self-center">
                                                            Check
                                                        </a>
                                                    </div>
                                                </div>

                                                <p className="free-ship">{possibleDeliveryData && `Delivery by ${possibleDeliveryData.date}`} <span className="right-border"></span>
                                                    <span className="freeship" onClick={openShippingChargesModal}
                                                        style={{ cursor: "pointer" }}  >{possibleDeliveryData && possibleDeliveryData.shipping}</span>
                                                </p>
                                                {openShippingCharges && possibleDeliveryData && (
                                                    <div className="modal-overlay mb-3" onClick={closeShippingChargesModal}>
                                                        <div className="modal-content" onClick={e => e.stopPropagation()}>
                                                            <p className="highlights mb-2 mt-3" style={{ textAlign: "center" }}>Shipping Charges</p>
                                                            <ul>
                                                                <li>₹1 - ₹199: ₹75</li>
                                                                <li>₹200 - ₹399: ₹55</li>
                                                                <li>₹400 - ₹599: ₹45</li>
                                                                <li>₹600 - ₹899: ₹25</li>
                                                                <li>Free Shipping for Order above ₹900</li>
                                                            </ul>

                                                            <div style={{ textAlign: "center" }}>
                                                                <Button
                                                                    style={{
                                                                        color: "#fff", marginTop: "-10px", cursor: "pointer", backgroundColor: "#e75204", maxWidth: "100px", margin: "15px"
                                                                    }}
                                                                    onClick={closeShippingChargesModal}
                                                                >
                                                                    Close
                                                                </Button>
                                                            </div>

                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* <div className="return-card">
                                            <div className="d-flex justify-content-around">
                                                <div>
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={curated}
                                                            width={20}
                                                            height={20}
                                                            alt="curated"
                                                        />
                                                    </div>

                                                    <p className="policy">Curated by Doctors</p>
                                                </div>

                                                <div>
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={Return}
                                                            width={20}
                                                            height={20}
                                                            alt="return"
                                                        />
                                                    </div>

                                                    <p className="policy">Friendly Return Policy</p>
                                                </div>

                                                <div>
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={cash}
                                                            width={20}
                                                            height={20}
                                                            alt="cash"
                                                        />
                                                    </div>

                                                    <p className="policy">Cash on Delivery</p>
                                                </div>
                                            </div>
                                        </div> */}

                                        {/* <div className="d-flex mt-4">
                                            <div className="">
                                                <p className="payment-option">Payment Options</p>
                                            </div>

                                            <div className="">
                                                <ul className="list-styled">
                                                    <li>COD available from ₹599 till ₹9999</li>

                                                    <li>Free Shipping on All Orders above ₹900</li>
                                                </ul>
                                            </div>
                                        </div> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                        {/* <div className="return-card">
                                            <div className="d-flex justify-content-around">
                                                <div className="col-lg-4">
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={curated}
                                                            width={50}
                                                            height={50}
                                                            alt="curated"
                                                        />
                                                    </div>
                                                    <div className="text-center">

                                                    <p className="policy">Curated by Doctors</p>
                                                    </div>

                                                </div>

                                                <div className="col-lg-4">
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={Return}
                                                            width={50}
                                                            height={50}
                                                            alt="return"
                                                        />
                                                    </div>

                                                    <p className="policy">Friendly Return Policy</p>
                                                </div>

                                                <div className="col-lg-4">
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={cash}
                                                            width={50}
                                                            height={50}
                                                            alt="cash"
                                                        />
                                                    </div>

                                                    <p className="policy">Cash on Delivery</p>
                                                </div>
                                                <div className="col-lg-4">
                                                    <div className="circle">
                                                        <Image
                                                            className="img-fluid"
                                                            src={cash}
                                                            width={50}
                                                            height={50}
                                                            alt="cash"
                                                        />
                                                    </div>

                                                    <p className="policy">Cash on Delivery</p>
                                                </div>
                                            </div>
                                        </div> */}
                        <div className="return-card">
                            <div className="d-flex justify-content-around flex-wrap text-center">
                                <div className="policy-col">
                                    <div className="circle-detail">
                                        <Image
                                            className="img-fluid"
                                            src={curated}
                                            width={50}
                                            height={50}
                                            alt="curated"
                                        />
                                    </div>
                                    <p className="policy-detail">Curated by Doctors</p>
                                </div>

                                <div className="policy-col">
                                    <div className="circle-detail">
                                        <Image
                                            className="img-fluid"
                                            src={Return}
                                            width={50}
                                            height={50}
                                            alt="return"
                                        />
                                    </div>
                                    <p className="policy-detail">Friendly Return Policy</p>
                                </div>

                                <div className="policy-col">
                                    <div className="circle-detail">
                                        <Image
                                            className="img-fluid"
                                            src={cash}
                                            width={50}
                                            height={50}
                                            alt="cash"
                                        />
                                    </div>
                                    <p className="policy-detail">COD available from ₹599 till ₹9999</p>
                                </div>

                                <div className="policy-col">
                                    <div className="circle-detail">
                                        <Image
                                            className="img-fluid"
                                            src={shipping}
                                            width={50}
                                            height={50}
                                            alt="cash"
                                        />
                                    </div>
                                    <p className="policy-detail">Free Shipping on All Orders above ₹900</p>
                                </div>
                            </div>
                        </div>


                        <div className="">
                            <div className="bottom-border"></div>
                            <div className="row mt-4 mx-lg-0">
                                <div className="tab-content col-lg-12 px-lg-0 mb-4" id="productpagetabs">
                                    <Tabs
                                        id="controlled-tab-productpagetabs"
                                        activeKey={key}
                                        onSelect={(k) => setKey(k)}
                                        className="mb-3 nav-tabs"
                                    >
                                        <Tab eventKey="details" title={<h3>Details</h3>}>
                                            <div className="tab-pane mt-0" id="details">
                                                <h4 className="details-heading">Description</h4>

                                                {product.description !== 'null' && (
                                                    <div className="dynamic-content" dangerouslySetInnerHTML={{ __html: product.description }}></div>
                                                )}
                                                <h4 className="details-heading">Ingredients</h4>

                                                {product.key_ingredients !== 'null' && (
                                                    <div className="dynamic-content">
                                                        <p className="details-subheading">Key Ingredients:</p>
                                                        <div dangerouslySetInnerHTML={{ __html: product.key_ingredients }}></div>
                                                        <br />
                                                    </div>
                                                )}


                                                {product.other_ingredients !== 'null' && (
                                                    <div className="dynamic-content">
                                                        <p className="details-subheading">Other Ingredients:</p>
                                                        <div dangerouslySetInnerHTML={{ __html: product.other_ingredients }}></div>
                                                        <br />
                                                    </div>
                                                )}

                                                <h4 className="details-heading">Other Information</h4>


                                                {product.directions_of_use !== 'null' && (
                                                    <div className="dynamic-content">
                                                        <h5 className="details-subheading">Directions for use</h5>
                                                        <div dangerouslySetInnerHTML={{ __html: product.directions_of_use }}></div>
                                                        <br />
                                                    </div>
                                                )}

                                                {product.feeding_table !== '<p>null</p>' && product.feeding_table !== 'null' && product.feeding_table !== '<p>NA</p>' && product.feeding_table !== '<p>na</p>' && product.feeding_table !== 'NA' && product.feeding_table !== 'na' && (
                                                    <div className="dynamic-content">
                                                        <h5 className="details-subheading">Feeding Table</h5>
                                                        <div dangerouslySetInnerHTML={{ __html: product.feeding_table }}></div>
                                                        <br />
                                                    </div>
                                                )}

                                                {product.safety_information !== 'null' && (
                                                    <div className="dynamic-content">
                                                        <h5 className="details-subheading">Safety Information</h5>
                                                        <div dangerouslySetInnerHTML={{ __html: product.safety_information }}></div>
                                                        <br />
                                                    </div>
                                                )}

                                                {product.product_benefits !== '<p>NA</p>' && product.product_benefits !== '<p>null</p>' && product.product_benefits !== 'null' && product.product_benefits !== '<p>na</p>' && product.product_benefits !== 'NA' && product.product_benefits !== 'na' && (
                                                    <div className="dynamic-content">
                                                        <h4 className="details-subheading">Product Benefits</h4>
                                                        <div dangerouslySetInnerHTML={{ __html: product.product_benefits }}></div>
                                                        <br />
                                                    </div>
                                                )}

                                                {typeof product.special_features !== 'string' && product.special_features !== 'null' && (
                                                    <div className="dynamic-content">
                                                        <h4 className="details-subheading">Special Features</h4>
                                                        <div dangerouslySetInnerHTML={{ __html: product.special_features }}></div>
                                                        <br />
                                                    </div>
                                                )}



                                                <div
                                                    className="tab-content resp-tab-content"
                                                    id="tab-additional_information"
                                                    aria-labelledby="tab_item-1"
                                                >
                                                    <h4 className="details-heading mt-3 mb-3">Additional Information</h4>

                                                    <table className="woocommerce-product-attributes shop_attributes table table-striped">
                                                        <tbody>
                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--weight">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    Weight
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">{product.weight_kg} kg</td>
                                                            </tr>
                                                            {product.dimensions_cm && product.dimensions_cm !== "null" && (
                                                                <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--dimensions">
                                                                    <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                        Dimensions
                                                                    </th>
                                                                    <td className="woocommerce-product-attributes-item__value">
                                                                        {product.dimensions_cm} cm
                                                                    </td>
                                                                </tr>
                                                            )}
                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--weight">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    Manufacturer Details
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">

                                                                    {product.manufacturer_name_and_address_with_pincode}

                                                                </td>
                                                            </tr>
                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_pa_packer-details">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    Packer Details
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">
                                                                    {product.packer_name_and_address_with_pincode}
                                                                </td>
                                                            </tr>
                                                            {/* {typeof product.importer_name_and_address_with_pincode !== 'string' && (
                                                                <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_pa_packer-details">
                                                                    <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                        Importer Details
                                                                    </th>
                                                                    <td className="woocommerce-product-attributes-item__value">

                                                                        {product.importer_name_and_address_with_pincode}

                                                                    </td>
                                                                </tr>
                                                            )} */}

                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_pa_components">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    Components
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">
                                                                    {product.components}
                                                                </td>
                                                            </tr>
                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_pa_country-of-origin">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    Country of Origin
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">
                                                                    {product.country_of_origin}
                                                                </td>
                                                            </tr>
                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_pa_expires-on-or-after">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    Expires on or After
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">
                                                                    {(() => {
                                                                        const futureDate = new Date();
                                                                        futureDate.setDate(futureDate.getDate() + product.expires_in_days);
                                                                        return futureDate.toDateString();
                                                                    })()}
                                                                </td>
                                                            </tr>
                                                            <tr className="woocommerce-product-attributes-item woocommerce-product-attributes-item--attribute_pa_sku">
                                                                <th className="details-subheading woocommerce-product-attributes-item__label">
                                                                    SKU
                                                                </th>
                                                                <td className="woocommerce-product-attributes-item__value">
                                                                    {product.sku_code}
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>

                                                {product?.product_video && product?.product_video !== 'null' && product?.product_video !== 'NULL' && (
                                                    <div>
                                                        <video ref={videoRef} width="250" controls>
                                                            <source src={product.product_video} type="video/mp4" />
                                                            Your browser does not support the video tag.
                                                        </video>

                                                    </div>
                                                )}


                                            </div>
                                        </Tab>
                                        <Tab eventKey="faq" title={<h3>FAQ'S</h3>}>
                                            <div className="row">
                                                <div className="col-lg-12">
                                                    <Accordion activeKey={activeKey}>
                                                        {product?.faqs?.map((faq) => (
                                                            <Accordion.Item eventKey={faq.id.toString()} key={faq.id}>
                                                                <div
                                                                    className="custom-accordion-header details-subheading"
                                                                    onClick={() => handleToggle(faq.id.toString())}
                                                                >
                                                                    <h4>{faq.faq}</h4>
                                                                    <span className={`arrow-icon ${activeKey === faq.id.toString() ? 'open' : ''}`}>
                                                                        ▼
                                                                    </span>
                                                                </div>

                                                                <Accordion.Body>
                                                                    <p className="details-para">{faq.faq_a}</p>
                                                                </Accordion.Body>
                                                            </Accordion.Item>
                                                        ))}
                                                    </Accordion>

                                                </div>
                                            </div>
                                        </Tab>

                                        <Tab eventKey="reviews" title={<h3>Reviews</h3>}>
                                            <div className="tab-pane" id="reviews">
                                                <div>
                                                    <div className="row">
                                                        <div className="col-lg-6">
                                                            {/* <h2 className="details-heading">Reviews</h2> */}

                                                            <div className="d-flex">
                                                                <Rating name="simple-controlled" readOnly value={product?.ratingCount?.average} />
                                                                <p className="reviewrating align-self-center">{product?.ratingCount?.average}</p>
                                                            </div>

                                                            <p className="details-subheading">{`Based on ${product?.ratingCount?.totalReviews} Ratings`}</p>

                                                            <p className="details-para">
                                                                Weighted average based on user credibility on Cureka
                                                            </p>
                                                        </div>

                                                        <div className="col-lg-6">
                                                            <h4 className="details-heading">What Customers say</h4>
                                                            {product?.ratingCount?.totalCustomerRating.map((rating, i) =>
                                                                <div className={`row ${key === 0 && 'mt-5'} mb-4`} key={i}>
                                                                    <div className="col-lg-2 align-self-center">
                                                                        <p className="mb-0 stars">{rating.name}</p>
                                                                    </div>

                                                                    <div className="col-lg-8 align-self-center" id="progressreviews">
                                                                        <div className="progress">
                                                                            <div
                                                                                className={`progress-bar ${i === 4 ? 'bg-danger' : 'bg-success'} } `}
                                                                                role="progressbar"
                                                                                aria-valuenow="70"
                                                                                aria-valuemin="0"
                                                                                aria-valuemax="100"
                                                                                style={{ width: `${rating.average}%` }}
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                    <div className="col-lg-2 align-self-center">
                                                                        <p className="mb-0 stars">{rating.count}</p>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {product.product_reviews && product.product_reviews.map((review, h) =>
                                                        <div className="address-two" key={h}>
                                                            <div className="d-flex">
                                                                <Rating readOnly name="simple-controlled" value={review.rating} />
                                                                <p className="productrate align-self-center">{review.rating}</p>
                                                            </div>

                                                            <p className="genuine">{review.title}</p>

                                                            <p className="details-para genuine-para">
                                                                {review.comments}
                                                            </p>

                                                            <p className="genuine-name">
                                                                {review.created_by},
                                                                <span className="genuine-location">{review.time}</span>
                                                            </p>
                                                        </div>
                                                    )}
                                                    <div className="load-link">
                                                        {removedProductReview.length > 0 && <a className="loadmore" onClick={loadMoreReviews}>Load more</a>}
                                                    </div>
                                                </div>
                                            </div>
                                        </Tab>
                                    </Tabs>
                                    {newArrivals?.length > 0 &&
                                        <div className="row">
                                            <div className="col-lg-12">
                                                <h2 className="details-heading mt-3 mb-3">Suggested Products</h2>
                                                <div className="container-fluid p-0" id="new-arrivals">
                                                    <CarouselSlider settings={{ slidesToShow: isMobile ? 2 : 4 }}>
                                                        {!!newArrivals?.length &&
                                                            newArrivals?.map((product) => {
                                                                let product_front_tp_image
                                                                if (product?.product_images) {
                                                                    // console.log("product?.product_images[0]",product?.product_images[0].image);                                                                    
                                                                    product_front_tp_image = product?.product_images[0].image
                                                                } else {
                                                                    product_front_tp_image = noproduct
                                                                }
                                                                return (
                                                                    <div key={product.product_id} className="item mr-3">

                                                                        <div className="arrivals card">
                                                                            <div className="d-flex flex-nowrap justify-content-between">
                                                                                {product.discount_percent > 0 ? (
                                                                                    <p className="sale-heading">-{Number(product.discount_percent)} % </p>

                                                                                ) : (
                                                                                    <div style={{ backgroundColor: product.discount_amount !== 0 ? 'sale-heading' : 'white' }}>
                                                                                        {product.discount_amount !== 0 ? (
                                                                                            <p className="sale-heading">{product.discount_amount} ₹</p>
                                                                                        ) : (
                                                                                            <p className="sale-heading">{product.discount_amount}</p>
                                                                                        )}
                                                                                    </div>
                                                                                )}
                                                                                <Link
                                                                                    href={generateUrl(product)}
                                                                                    key={product.product_id}

                                                                                    className=""
                                                                                >
                                                                                    <div className="product">
                                                                                        <Image
                                                                                            src={product_front_tp_image}
                                                                                            width={218}
                                                                                            height={172}
                                                                                            className="img-fluid"
                                                                                            alt="product11"
                                                                                        />
                                                                                    </div>
                                                                                </Link>

                                                                                <div className="cart-icons align-self-start">
                                                                                    <div className="watch position-relative">
                                                                                        <Link href={generateUrl(product)} >
                                                                                            <Image
                                                                                                src={eye}
                                                                                                width={10}
                                                                                                height={10}
                                                                                                className="d-block mx-auto eye"
                                                                                                alt="eye"
                                                                                            /></Link>
                                                                                    </div>

                                                                                    <button
                                                                                        onClick={(e) => addItemToWishlist(e, product)}
                                                                                        className="watch"
                                                                                    >
                                                                                        <LikeIcon
                                                                                            stroke={
                                                                                                isProductPresentInWishlist(product) ? "red" : "#627284"
                                                                                            }
                                                                                            fill={
                                                                                                isProductPresentInWishlist(product) ? "red" : "#627284"
                                                                                            }
                                                                                            className="d-block mx-auto eye"
                                                                                        />
                                                                                    </button>
                                                                                </div>
                                                                            </div>

                                                                            <div className="product-text">
                                                                                <Link
                                                                                    className="text-decoration-none"
                                                                                    href={generateUrl(product)}
                                                                                    data-toggle="tooltip"
                                                                                    data-placement="right"

                                                                                    title={product.vendor_article_name}
                                                                                >
                                                                                    <h3 className="product-name text-truncate">
                                                                                        {product.vendor_article_name}
                                                                                    </h3>
                                                                                </Link>
                                                                                {/* <div className="rating  d-lg-flex d-none">
                                                                                    <p className="rating-number">
                                                                                        {product && product.product_reviews.length > 0 ? (
                                                                                            (product && product.product_reviews.length > 0
                                                                                                ? (product.product_reviews.reduce((acc, review) => acc + (review.rating || 0), 0) / product.product_reviews.length)
                                                                                                : "0")) : (
                                                                                            "0"
                                                                                        )}
                                                                                    </p>
                                                                                </div> */}

                                                                                <p className="product-author d-lg-block d-none">
                                                                                    By:{""}
                                                                                    <Link
                                                                                        className="product-author-className"
                                                                                        href={`/product-brands/${product.brandName}`}
                                                                                        rel="noreferrer">
                                                                                        {product.brandName}
                                                                                    </Link>
                                                                                </p>
                                                                            </div>

                                                                            <div className="d-lg-flex d-flex-column justify-content-between align-items-center">
                                                                                <div className="price d-flex d-lg-block">
                                                                                    {product.mrp == product.final_price ? (
                                                                                        <>
                                                                                            <p style={{ textDecoration: "none" }} className="discount">&#8377; {product.mrp}</p>
                                                                                            <p className="product-price">&#8377; {product.final_price}</p>
                                                                                        </>
                                                                                    ) : (
                                                                                        <>
                                                                                            <p className="discount">&#8377; {product.mrp}</p>
                                                                                            <p className="product-price">&#8377; {product.final_price}</p>
                                                                                        </>
                                                                                    )}
                                                                                </div>
                                                                                {
                                                                                    product && product.stock_status == "Out Stock"
                                                                                        ? (
                                                                                            <>
                                                                                                <div className="d-flex-column pb-0 pb-lg-5">
                                                                                                    <p className="text-center mb-0"
                                                                                                        style={{
                                                                                                            color: product.show_stock == 1 && product && product.stock_status == "Out Stock"
                                                                                                                ? 'red' : '', fontSize: "10px"
                                                                                                        }}
                                                                                                    >
                                                                                                        {product.show_stock == 1 && product && product.stock_status == "Out Stock"
                                                                                                            ? 'Out Of Stock' : <>&nbsp;</>}
                                                                                                    </p>
                                                                                                    <button
                                                                                                        className="text-decoration-none align-items-center justify-content-center jus w-100 d-flex cart"
                                                                                                        disabled
                                                                                                        style={{ opacity: "0.6" }}
                                                                                                    >
                                                                                                        <FontAwesomeIcon
                                                                                                            className="mr-2"
                                                                                                            icon={faShoppingCart}
                                                                                                            size="lg"
                                                                                                        />{" "}
                                                                                                        {isProductPresentInCart(product) ? "Add to Cart" : "Add to Cart"}
                                                                                                    </button>
                                                                                                </div>
                                                                                            </>
                                                                                        ) : (
                                                                                            <>

                                                                                                <div className="d-flex-column pb-0 pb-lg-5">
                                                                                                    <p className="text-center mb-0"
                                                                                                        style={{ color: product && product.stock_status == "Out Stock" ? 'red' : '', fontSize: "10px" }}
                                                                                                    >
                                                                                                        {product && product.stock_status == "Out Stock"
                                                                                                            ? <>&nbsp;</> : <>&nbsp;</>}
                                                                                                    </p>
                                                                                                    <button
                                                                                                        onClick={(e) => addItemToCart(e, product)}
                                                                                                        className="text-decoration-none align-items-center justify-content-center jus w-100 d-flex cart"
                                                                                                        href="#"
                                                                                                    >
                                                                                                        <FontAwesomeIcon
                                                                                                            className="mr-2"
                                                                                                            icon={faShoppingCart}
                                                                                                            size="lg"
                                                                                                        />{" "}
                                                                                                        {isProductPresentInCart(product) ? "Checkout" : "Add to Cart"}
                                                                                                    </button>
                                                                                                </div>
                                                                                            </>
                                                                                        )
                                                                                }
                                                                            </div>
                                                                        </div>

                                                                    </div>
                                                                );
                                                            })}
                                                    </CarouselSlider>
                                                </div>
                                            </div>
                                        </div>}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <Footer />
            <div className="">
                <ScrollToTop isVisible={isVisible} />
            </div>
            {
                product && product.popups &&
                <PopupModal
                    show={modalProductPopupShow}
                    onHide={closeCartegoryPopupModal}
                    popupData={product.popups}
                />
            }
        </>
    );
}

