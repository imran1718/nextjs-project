'use client';
import Rating from '@mui/material/Rating';
import axios from "axios";
import { jsPDF } from 'jspdf';
import "jspdf-autotable";
import _ from "lodash";
import { useEffect, useMemo, useState } from "react";
import { Button, Modal } from "react-bootstrap";
import Head from 'next/head';
import { useRouter } from 'next/router';
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { env } from "../../config/env.config";
import { addRateAndReview, fetchCustomerOrders, fetchProductBySlug } from "../../redux/action/index";
import Image from "next/image";
import noproduct from "../../assets/images/noimageavailable.png";

const OrdersTab = () => {
  const { userDetails } = useSelector((state) => state.auth);
  const [show, setShow] = useState(false);
  const [showFirstDiv, setShowFirstDiv] = useState(true);
  const [reviewTitleDescription, setReviewTitleDescription] = useState('');
  const [reviewDescription, setReviewDescription] = useState('');
  const [rating, setRating] = useState(0);
  const [product, setProduct] = useState(null);
  const [order, setOrder] = useState(null);
  const [userId, setUserId] = useState(0);
  const [listApproved, setListApproved] = useState([])
  const [orderData, setOrderData] = useState([])
  const [cancellationReason, setCancellationReason] = useState('');
  const [orderCancelClose, setOrderCancelClose] = useState(false);
  const { accessToken } = useSelector((state) => state.auth);
  const [ratingReview, setRatingReview] = useState('');
  const [searchId, setSearchId] = useState('');
  const [originalListApproved, setOriginalListApproved] = useState([]);
  const router = useRouter();

  useEffect(() => {
    fetchCustomerOrders().then((orders) => {
      if (orders?.status === 200) {
        setListApproved(orders?.data)
        setOriginalListApproved(orders?.data);
      }
    });
  }, [])

  const userName = useMemo(() => {
    const { first_name, last_name } = userDetails;
    return _.isEmpty(first_name) ? "Anonymous" : `${first_name} ${last_name}`;
  }, [userDetails?.first_name]);

  const handleClose = () => setShow(false);

  const handleShow = (product, userId) => {
    const formattedParameter = product.slug;
    fetchProductBySlug(formattedParameter).then((blogRes) => {
      if (blogRes) {
        const { product_reviews } = blogRes;
        if (product_reviews && product_reviews.length > 10) {
          product_reviews.splice(10, product_reviews.length);
        }
        setRatingReview(blogRes);
      }
    });
    setProduct(product);
    setUserId(userId);
    setShow(true);
  };

  const toggleDiv = (product, order) => {
    let prod = null;
    let ord = null;
    if (product && order) {
      prod = product;
      ord = order;
    }
    setProduct(prod);
    setOrder(ord)
    setShowFirstDiv(!showFirstDiv);
  };

  const handleRateAndReview = () => {
    if (!rating) {
      toast.error("Rating is required.");
      return;
    }
    if (!reviewTitleDescription || reviewTitleDescription.trim() === "") {
      toast.error("Title is required.");
      return;
    }
    if (!reviewDescription || reviewDescription.trim() === "") {
      toast.error("Review is Required.");
      return;
    }
    const request = {
      productid: product?.product_images[0]?.prod_id,
      userid: userId,
      rating: rating,
      title: reviewTitleDescription,
      comments: reviewDescription,
      created_by: userName
    }
    addRateAndReview(request).then(() => {
      handleClose();
    });
  };

  const handleDownloadInvoice = async () => {
    try {
      const response = await axios.get(`${env.REACT_SERVER_BASE_URL}/api/v1/checkout/getUniInvoice/${order.order_id}`, {
        responseType: 'blob'
      });

      if (response && response.data) {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `invoice_${order.order_id}.pdf`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 500) {
          toast.error('Server error (500): Unable to process your request. Please try again later.');
        } else if (error.response.status === 404) {
          toast.error('Invoice not found (404): Please check the order ID and try again.');
        } else {
          toast.error('An error occurred: ' + error.response.statusText);
        }
      } else {
        console.error('Error fetching data:', error);
        alert('Network error or no response from the server.');
      }
    }
  };

  const handleSubmitCancelOrder = async () => {
    if (cancellationReason) {
      const token = accessToken;
      const formData = {
        orderId: order && order.order_id,
        cancellationReason: cancellationReason
      };
      try {
        const response = await axios.post(`${env.REACT_SERVER_BASE_URL}/api/v1/checkout/cancelOrder`,
          formData, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
        let data = response;
        if (data) {
          toast.success(data && data.errors && data.errors[0].message);
          setOrderCancelClose(false);
          setCancellationReason("");
          fetchCustomerOrders().then((orders) => {
            if (orders?.status === 200) {
              setListApproved(orders?.data)
            }
          });
          window.location.reload();
        }
      } catch (error) {
        const edata = error.response.data
        toast.error(edata && edata.error);
      }
    }
    else {
      toast.error('Please Enter Cancellation Reason');
    }
  }

  const handleCancelOrder = () => {
    setOrderCancelClose(true)
  }

  const handleOrderCancelClose = () => {
    setOrderCancelClose(false)
  }

  // const handleChange = (e) => {
  //   const input = e.target.value;
  //   setSearchId(input);
  //   if (input === '') {
  //     setListApproved([...originalListApproved]);
  //     return;
  //   }
  //   console.log("1")
  //   const orderId = parseInt(input, 10);
  //   if (!isNaN(orderId)) {
  //     console.log(orderId,"2")
  //     const results = listApproved.filter(order => order.order_id === orderId);
  //     if (results.length > 0) {
  //       console.log(results, "3")
  //       setListApproved(results);
  //     } else {
  //       setListApproved(originalListApproved);
  //     }
  //   } else {
  //     setListApproved(originalListApproved);
  //   }
  // };
  const getProductImage = (product) => {
    if (
      Array.isArray(product?.product_images) &&
      product.product_images[0]?.image
    ) {
      return product.product_images[0].image;
    }
    return noproduct;
  };

  const handleChange = (e) => {
    const input = e.target.value;
    setSearchId(input);

    if (input === '') {
      setListApproved([...originalListApproved]);
      return;
    }

    // partial search (case-insensitive)
    const results = originalListApproved.filter(order =>
      String(order.order_id).toLowerCase().includes(input.toLowerCase())
    );

    setListApproved(results);
  };


  const [trackView, setTrackView] = useState(false);
  const handleTrackingView = () => {
    setTrackView(!trackView)
  }

  const trackerFormatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { weekday: 'short', day: 'numeric', month: 'short', year: '2-digit' };
    const formattedDate = date.toLocaleDateString('en-US', options).replace(/(\d+)(th|st|nd|rd)/, '$1') + `'`;
    const timeOptions = { hour: 'numeric', minute: 'numeric', hour12: true };
    const formattedTime = date.toLocaleTimeString('en-US', timeOptions).replace(':00', '');
    return `${formattedDate} -  ${formattedTime}`;
  };

  function createdOrderDate(dateString) {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date format');
    }
    const options = {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    };
    return date.toLocaleString('en-US', options);
  }

  return (
    <>
      <Head>
        <title>My Orders - Track, View & Manage Purchases | Cureka</title>
        <meta name="description" content="Track your orders, view purchase history, and manage returns or exchanges on Cureka. Stay updated on your order status and enjoy a seamless shopping experience with easy order management." />
        <link rel="canonical" href={typeof window !== 'undefined' ? window.location.href : ''} />
        <meta property="og:url" content={typeof window !== 'undefined' ? window.location.href : ''} />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Track your orders, view purchase history, and manage returns or exchanges on Cureka. Stay updated on your order status and enjoy a seamless shopping experience with easy order management." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <div
        className="tab-pane fade show active"
        id="orders-tab"
        role="tabpanel"
        aria-labelledby="orders-vertical-tab"
      >
        <div className="row">
          <div>
            {showFirstDiv ?
              <>
                <h1 className="order-heading">My Orders</h1>
                <input
                  type="text"
                  placeholder="Enter Order ID.."
                  value={searchId}
                  onChange={handleChange}
                  className="mb-3"
                  style={{
                    padding: " 0.375rem 0.75rem", borderRadius: "0.25rem", border: " 1px solid #ced4da"
                  }}
                />
                {/* {listApproved && listApproved.length > 0 ? (
                  <>
                    {listApproved && listApproved.length > 0 && listApproved?.map((order, i) => (
                      order?.products.map((product, j) => (
                        <div className="order-display" key={`${i}-${j}`}>
                          <div className="order-card border-bottom-0">
                            <div className="d-lg-flex d-flex-column justify-content-between">
                              <div className="d-lg-flex d-flex-column">
                                <div onClick={(e) => toggleDiv(product, order)} className="cursorPointer card align-self-center">
                                  {console.log(product, 'productssssss', product?.product_images[0]?.image)}
                                  <Image
                                    className="img-fluid mx-auto"
                                    src={product?.product_images?.[0]?.image || noproduct}
                                    width={73}
                                    height={80}
                                    alt={product?.product_name || "order"}
                                  />
                                </div>
                                <div className="product-details">
                                  <h2 onClick={(e) => toggleDiv(product, order)} className="cursorPointer heading">
                                    {product.product_name}
                                  </h2>
                                  <p className="price">₹ {product.final_price}</p>
                                </div>
                              </div>
                              <div id="dot">
                                <p className='align-center'>Order Id: {order.order_id}</p>
                                <div className="d-flex justify-content-end">
                                  <button
                                    className="text-decoration-none rate-btn btn submit-btn"
                                    onClick={(e) => handleShow(product, order.user_id)}>
                                    Rate Product
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))))}
                  </>
                ) : (
                  <p className="price" style={{ textAlign: "center" }}>"You don't have an order. Please try placing a new order."</p>
                )} */}
                {listApproved?.length > 0 ? (
                  <>
                    {listApproved?.map((order, i) => (
                      order?.products && Array.isArray(order.products) && order.products.length > 0 ? (
                        order.products.map((product, j) => (
                          <div className="order-display" key={`${i}-${j}`}>
                            <div className="order-card border-bottom-0">
                              <div className="d-lg-flex d-flex-column justify-content-between">
                                <div className="d-lg-flex d-flex-column">
                                  <div
                                    onClick={(e) => toggleDiv(product, order)}
                                    className="cursorPointer card align-self-center"
                                  >
                                    {console.log(product, 'productssssss', product?.product_images?.[0]?.image)}
                                    <Image
                                      className="img-fluid mx-auto"
                                      src={product?.product_images?.[0]?.image || noproduct}
                                      width={73}
                                      height={80}
                                      alt={product?.product_name || "order"}
                                    />
                                  </div>
                                  <div className="product-details">
                                    <h2
                                      onClick={(e) => toggleDiv(product, order)}
                                      className="cursorPointer heading"
                                    >
                                      {product?.product_name}
                                    </h2>
                                    <p className="price">₹ {product?.final_price}</p>
                                  </div>
                                </div>
                                <div id="dot">
                                  <p className="align-center">Order Id: {order?.order_id}</p>
                                  <div className="d-flex justify-content-end">
                                    <button
                                      className="text-decoration-none rate-btn btn submit-btn"
                                      onClick={(e) => handleShow(product, order?.user_id)}
                                    >
                                      Rate Product
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : null
                    ))}
                  </>
                ) : (
                  <p className="price" style={{ textAlign: "center" }}>
                    You don’t have an order. Please try placing a new order.
                  </p>
                )}

              </> : <>
                {order && <div className="row" id="order-id">
                  <button onClick={toggleDiv} className="order-heading heading-add">
                    {`Order Id : #${order.order_id}`}
                  </button>
                  <div className="col-lg-12 order-details p-0">
                    {order && order.products.map((product, k) =>
                      <div key={k}>
                        <div className="order-details-space">
                          <div className="d-lg-flex d-flex-column justify-content-between">
                            <div className="d-lg-flex d-flex-column">
                              <div className="card align-self-center">
                                <Image
                                  className="img-fluid mx-auto"
                                  src={product.product_image_array[0]?.image}
                                  width={73}
                                  height={80}
                                  alt="order1"
                                />
                              </div>

                              <div className="product-details">
                                <h2 className="heading">
                                  {product.product_name}
                                </h2>
                                <p className="price">₹ {product.final_price}</p>
                                <p className="price">Quantity: {product.quantity}</p>
                              </div>
                            </div>
                            {k === 0 && <div id="dot">
                              <div className="d-flex justify-content-start">
                                <Button type='btn' className="text-decoration-none rate-btn mr-0" onClick={handleDownloadInvoice}>Download Invoice</Button>
                              </div>
                              <p style={{ color: "black", fontWeight: "600" }}> Order Created: {createdOrderDate(order.created_at)}  </p>
                              <p style={{ marginTop: "5x", marginBottom: "4px", color: "black", fontWeight: "600" }}> Order Status: {order && order.order_placed_status}</p>
                              {order.order_placed_status == "Cancelled" ? null : (
                                <div className="d-flex justify-content-start">
                                  <Button type='btn' className="text-decoration-none rate-btn mt-1" onClick={(e) => handleCancelOrder()}>Cancel Order</Button>
                                </div>
                              )}
                            </div>}
                          </div>
                        </div>
                        {k === 0 && order?.trackInfo?.scans?.length > 0 &&
                          <div className='ml-4 mb-3 mt-3'>
                            <a type='btn' className="text-decoration-none mt-1"
                              style={{ color: "#e75204", cursor: "pointer" }}
                              onClick={handleTrackingView}>View Tracking</a>
                          </div>
                        }

                        {k === 0 &&
                          <div className='mb-4'>
                            {order?.trackInfo?.scans?.map((item, index) => (
                              trackView && (
                                <div className="d-flex" key={index} id="tracking">
                                  <div className="px-5 d-flex-column">
                                    <div id="trackingbar" >
                                      <div className="progress-bar tracking-line"></div>
                                    </div>
                                  </div>

                                  <div>
                                    <p className="order-confirm">{item['sr-status-label']}</p>
                                    <p className="confirm-date">{trackerFormatDate(item.date)}</p>
                                  </div>
                                </div>
                              )
                            ))}
                          </div>
                        }

                        <div className='row'>
                          <div className='col-lg-4'>
                            <div className="delivery-address">
                              <h2 className="heading mt-3">Delivery Address</h2>
                              <p className="location-one">{order && order.shipping_address && order.shipping_address.name}</p>
                              <p className="location-one">{order && order.shipping_address && order.shipping_address.email}</p>
                              <p className="address-one">
                                {order && order.shipping_address && order.shipping_address.address_type} {":"}
                                {order && order.shipping_address && order.shipping_address.address}, {order && order.shipping_address && order.shipping_address.landmark},
                                {" "} {order && order.shipping_address && order.shipping_address.shipping_city},{" "} {order && order.shipping_address && order.shipping_address.shipping_state} {"-"} {order && order.shipping_address && order.shipping_address.pincode}
                              </p>
                              <p className="location-one">Phone number</p>
                              <p className="address-one">{order && order.shipping_address && order.shipping_address.mobile}</p>
                            </div>
                          </div>
                          <div className='col-lg-4'></div>
                          <div className='col-lg-4'>
                            {k === 0 &&
                              <div className='mt-3'>
                                <p className="price">Payment Menthod:
                                  {order && order.is_cod == 1
                                    ? "COD"
                                    : order && order.is_wallet_option == 1
                                      ? "Wallet Transaction"
                                      : "Online Transaction"}
                                </p>

                                {order && order.products.length > 0 &&
                                  <p className="price">Items Total:<span style={{ marginLeft: "55px" }}>₹ {order && order.products.reduce(
                                    (acc, product) => acc + (product.final_price * product.quantity),
                                    0
                                  )}</span>
                                  </p>
                                }
                                {order && order.discount > 0 &&
                                  <p className="price">Discount:<span style={{ marginLeft: "66px" }}>₹ {order.discount}</span>
                                  </p>
                                }
                                {order && order.products.reduce(
                                  (acc, product) => acc + (product.final_price * product.quantity),
                                  0
                                ) > 599 && order.is_cod != true && order.is_wallet_option != true &&
                                  <p className="price">1% Dis on above 599:
                                    <span>₹ {order && order.products.reduce(
                                      (acc, product) => acc + (product.final_price * product.quantity),
                                      0
                                    ) * 0.01}</span>
                                  </p>
                                }
                                {order && order.shippingCharge > 0 &&
                                  <p className="price">Shipping Charges:
                                    <span className='ml-1'>₹ {order.shippingCharge} </span>
                                  </p>
                                }
                                {order && order.gift_wrapping == true &&
                                  <p className="price">Gift Wrapping:
                                    <span style={{ marginLeft: "32px" }}>₹ 40</span>
                                  </p>
                                }
                                {order && order.walletMoneyUsed > 0 &&
                                  <p className="price">Wallet Money:
                                    <span style={{ marginLeft: "32px" }}> ₹ {order.walletMoneyUsed} </span>
                                  </p>
                                }

                                <p className="price">Total Amount:
                                  <span style={{ marginLeft: "32px" }}>₹ {order.subtotal} </span>
                                </p>
                              </div>
                            }
                          </div>
                        </div>
                        <div className="delivery-border"></div>
                      </div>
                    )}
                  </div>
                </div>}
              </>
            }
          </div>
        </div>
        <Modal show={show} onHide={handleClose} id="rateproductModal">
          <Modal.Header closeButton className="mx-0"></Modal.Header>
          <div className="modal-dialog">
            <div className="modal-content border-0">
              <div className="modal-body d-flex-column justify-content-center">
                <h1 className="modal-title">Rating & Review</h1>
                <div className="d-lg-flex d-flex-column card-border">
                  <div className="card align-self-center">
                    <Image
                      className="img-fluid mx-auto"
                      // src={product && product.product_image_array[0]?.image}
                      // src={product?.product_image_array || product?.product_image_array[0]?.image || noproduct}
                      src={noproduct}
                      width={73}
                      height={80}
                      alt="product"
                    />
                  </div>
                  <div className="product-details">
                    <h2 className="heading">
                      {product && product.product_name}
                    </h2>
                    <div className="d-flex flex-wrap">
                      <Rating name="simple-controlled" readOnly value={ratingReview?.ratingCount?.average} />
                      <p className="productrate align-self-center">{ratingReview?.ratingCount?.average}</p>
                      <p className="reviewrate align-self-center">
                        {ratingReview?.ratingCount?.totalReviews} Ratings &amp;  {ratingReview?.ratingCount?.totalReviews} Reviews
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <p className="rate-product">Rate this product</p>
                  <Rating
                    name="simple-controlled"
                    value={rating}
                    onChange={(event, newValue) => { setRating(newValue); }}
                  />
                </div>
                <div className="review-products">
                  <div className="form-group">
                    <label className="rate-product" htmlFor="review">
                      Review this product
                    </label>
                    <textarea
                      className="form-control"
                      style={{ height: 99 }}
                      type="text"
                      id="review"
                      name="review"
                      cols="10"
                      rows="10"
                      placeholder="Description"
                      value={reviewDescription}
                      onChange={(e) => setReviewDescription(e.target.value)}
                    ></textarea>
                  </div>
                  <div className="form-group">
                    <label className="rate-product" htmlFor="title">
                      Title
                    </label>
                    <input
                      className="form-control"
                      type="text"
                      id="title"
                      name="title"
                      placeholder="Description"
                      value={reviewTitleDescription}
                      onChange={(e) => setReviewTitleDescription(e.target.value)}
                    />
                  </div>
                  <div className="submit-btn">
                    <Button onClick={handleRateAndReview} className="text-decoration-none rate-btn">
                      Submit
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Modal>

        <Modal show={orderCancelClose} onHide={handleOrderCancelClose} id="rateproductModal">
          <Modal.Header closeButton className="mx-0"></Modal.Header>
          <div className="modal-dialog">
            <div className="modal-content border-0">
              <div className="modal-body d-flex-column justify-content-center">
                <h1 className="modal-title">Cancel Order</h1>
                <div className="review-products">
                  <div className="form-group" style={{ width: "400px" }}>
                    <label className="rate-product" htmlFor="title">
                      Cancellation Reason
                    </label>
                    <textarea
                      className="form-control"
                      type="text"
                      id="cancellationReason"
                      name="cancellationReason"
                      placeholder="Enter Cancellation Reason"
                      rows={3}
                      cols={3}
                      value={cancellationReason}
                      onChange={(e) => setCancellationReason(e.target.value)}
                      required
                    />
                  </div>
                  <div className="submit-btn">
                    <Button onClick={handleSubmitCancelOrder} className="text-decoration-none rate-btn">
                      Submit
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </>
  );
};

export default OrdersTab;