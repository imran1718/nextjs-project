// src/pages/faster-order.jsx
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import Footer from "../views/Footer";
import Header from "../views/Header";
import { env } from "../../src/config/env.config";
import errorImg from "../assets/images/error.png";
import homeIcon from "../assets/images/house-chimney.png";
import successImg from "../assets/images/success.png";
import Head from 'next/head';

const TRACK_ORDER_PATH = "/track-order";
const ORDER_STATUS = { PLACED: "PLACED", FAILED: "FAILED" };

export default function FasterOrderPage() {
  const router = useRouter();
  const { oid, ost } = router.query; // ?oid=...&ost=SUCCESS

  const [orderStatus, setOrderStatus] = useState(null); // "PLACED" | "FAILED" | null
  const [loading, setLoading] = useState(true);

  const isSuccessOst = useMemo(() => ost === "SUCCESS", [ost]);

  useEffect(() => {
    if (!router.isReady) return;

    const postCheckout = async () => {
      try {
        // Only call API if ost=SUCCESS and we have an order id
        if (!isSuccessOst || !oid) {
          setLoading(false);
          return;
        }

        // --- using fetch (built-in). If you want axios, see commented code below ---
        const res = await fetch(
          `${env.REACT_SERVER_BASE_URL}/api/v1/faster/fasterCheckout`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ order_id: oid }),
            cache: "no-store",
          }
        );
        const data = await res.json().catch(() => ({}));

        // Accept both "sucess" (typo) and "success"
        if (res.ok && (data?.sucess === true || data?.success === true)) {
          setOrderStatus(ORDER_STATUS.PLACED);
        } else {
          setOrderStatus(ORDER_STATUS.FAILED);
        }

        // --- axios version (alternative) ---
        // const { data } = await axios.post(
        //   `${process.env.NEXT_PUBLIC_SERVER_BASE_URL}/faster/fasterCheckout`,
        //   { order_id: oid }
        // );
        // if (data?.sucess === true || data?.success === true) {
        //   setOrderStatus(ORDER_STATUS.PLACED);
        // } else {
        //   setOrderStatus(ORDER_STATUS.FAILED);
        // }
      } catch (e) {
        console.error("POST /faster/fasterCheckout failed:", e);
        setOrderStatus(ORDER_STATUS.FAILED);
      } finally {
        setLoading(false);
      }
    };

    postCheckout();
  }, [router.isReady, isSuccessOst, oid]);

  const heading = (() => {
    if (loading) return "Processing your order...";
    if (orderStatus === ORDER_STATUS.PLACED) return "Your Order Placed";
    if (orderStatus === ORDER_STATUS.FAILED) return "Duplicate order found";
    return "Something went wrong. Please try again later.";
  })();

  return (
    <>
      <Head>
        <title>Cureka</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <Header showCategoryNavbar={false} />

      <div className="container-fluid px-0">
        <div className="container">
          <div className="d-flex home-back-section">
            <Image
              src={homeIcon}
              width={16}
              height={16}
              alt="home-icon"
              className="img-fluid d-flex align-self-center"
              priority
            />
            <p className="section mb-0 ml-3">/ &nbsp;&nbsp;&nbsp;Faster Checkout</p>
          </div>
        </div>

        <div className="bottom-border" />

        <div className="container">
          <div className="success-space" style={{ minHeight: 180 }}>
            {!loading && orderStatus && (
              <Image
                src={orderStatus === ORDER_STATUS.PLACED ? successImg : errorImg}
                width={181}
                height={164}
                alt={orderStatus === ORDER_STATUS.PLACED ? "Success" : "Error"}
                className="img-fluid d-block mx-auto"
                priority
              />
            )}
          </div>

          <div className="success text-center">
            <h2 className="your-order">{heading}</h2>

            {orderStatus === ORDER_STATUS.PLACED && (
              <Link href="/track-order" className="text-decoration-none track-btn align-center">
                Track Order
              </Link>
            )}

            {(orderStatus === ORDER_STATUS.FAILED || orderStatus === null) && !loading && (
              <a
                href="https://beta.cureka.com/"
                className="text-decoration-none track-btn align-center"
                rel="noopener noreferrer"
              >
                Continue shopping
              </a>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
