"use client";
import { useEffect, useState } from "react";
import Head from "next/head";
import { useDispatch, useSelector } from "react-redux";
import { fetchCoupons } from "../../redux/action";

const MyCouponsTab = () => {
  const dispatch = useDispatch();
  const { coupons } = useSelector((state) => state.admin);

  // ✅ Handle window.location for Next.js (SSR-safe)
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      setUrl(window.location.href);
    }
  }, []);

  useEffect(() => {
    dispatch(fetchCoupons());
  }, [dispatch]);

  return (
    <>
      <Head>
        <title>My Coupons - View, Apply & Manage Discounts | Cureka</title>
        <meta
          name="description"
          content="Access and manage your coupons on Cureka. View available discounts, track expiration dates, and apply coupon codes at checkout for savings on your next purchase."
        />
        {url && (
          <>
            <link rel="canonical" href={url} />
            <meta property="og:url" content={url} />
          </>
        )}
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta
          property="og:description"
          content="Access and manage your coupons on Cureka. View available discounts, track expiration dates, and apply coupon codes at checkout for savings on your next purchase"
        />
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />
      </Head>

      <div
        className="tab-pane fade show active"
        id="coupons-tab"
        role="tabpanel"
        aria-labelledby="coupons-vertical-tab"
      >
        <h1 className="order-heading">My Coupons</h1>

        <div className="row address-three">
          <h2 className="order-heading">Available Coupons</h2>
          {coupons && coupons.length > 0 && (
            <>
              {coupons.map((item) => (
                <div key={item.id}>
                  <div className="col-lg-12 d-lg-flex d-flex-column justify-content-between p-0">
                    <p className="avail-coupons">{item.name}</p>

                    <p className="valid-date">
                      Valid till{" "}
                      {new Date(item.end_date).toLocaleString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "numeric",
                        hour12: true,
                      })}
                    </p>
                  </div>

                  <div className="col-lg-12 d-flex justify-content-between p-0 border-bottom">
                    <p className="avail-subcoupons">
                      Flat ₹ {item.offer_amount} Off
                    </p>

                    <a href="/terms-and-conditions" className="view-tc">
                      View T&C
                    </a>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default MyCouponsTab;
