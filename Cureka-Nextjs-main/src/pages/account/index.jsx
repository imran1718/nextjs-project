'use client';
import { useEffect, useState } from "react";
import Col from "react-bootstrap/Col";
import Nav from "react-bootstrap/Nav";
import Row from "react-bootstrap/Row";
import Tab from "react-bootstrap/Tab";
import { useRouter } from 'next/router';
import Link from 'next/link';
import ScrollToTop from '../../views/ScrollToTop';
import box_open from "../../assets/images/box_open.svg";
import exit from "../../assets/images/exit.svg";
import heart from "../../assets/images/heart.svg";
import houseChimney from "../../assets/images/house-chimney.png";
import map from "../../assets/images/map.svg";
import avatar from "../../assets/images/consultation/myconsultaion/avatar.svg";
import ticket from "../../assets/images/ticket.svg";
import user from "../../assets/images/user.svg";
// import "../../../css/orders.css";
// import "../styles/orders.css";
import { logoutCustomer } from "../../redux/action/auth.action";
import dynamic from 'next/dynamic';
import Footer from "../../views/Footer";
import Header from "../../views/Header";
import Image from "next/image";
import { useDispatch } from "react-redux";

// Convert lazyLoadable to Next.js dynamic imports
const OrdersTab = dynamic(() => import("./OrdersTab"));
const AddressTab = dynamic(() => import("./AddressTab"));
const MyWishlistTab = dynamic(() => import("./MyWishlistTab"));
const MyCouponsTab = dynamic(() => import("./MyCouponsTab"));
const AccountTab = dynamic(() => import("./AccountTab"));
const MyConsultationTab = dynamic(() => import("../doctor-consultation/my-consultation/my-consultations"));

const tabs = [
  {
    value: "my-orders",
    label: "My Orders",
    icon: box_open,
    tabElement: OrdersTab,
  },
  // {
  //   value: "my-consultation",
  //   label: "My Consultation",
  //   icon: avatar,
  //   tabElement: MyConsultationTab,
  // },
  {
    value: "address",
    label: "Address",
    icon: map,
    tabElement: AddressTab,
  },
  {
    value: "my-wishlist",
    label: "My Wishlist",
    icon: heart,
    tabElement: MyWishlistTab,
  },
  {
    value: "my-coupons",
    label: "My Coupons",
    icon: ticket,
    tabElement: MyCouponsTab,
  },
  {
    value: "my-account",
    label: "My Account",
    icon: user,
    tabElement: AccountTab,
  },
];

export default function Orders() {
  const router = useRouter();
  const { tab: activeTab = tabs[0].value } = router.query;
  const [isVisible, setIsVisible] = useState(false);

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

  const handleTabChange = (tabValue) => {
    router.push({
      pathname: router.pathname,
      query: { ...router.query, tab: tabValue }
    }, undefined, { shallow: true });
  };

 const dispatch = useDispatch();

const handleLogout = () => {
  dispatch(logoutCustomer());
  router.push("/");
};

  return (
    <>
      <Header showCategoryNavbar={false} />
      <div className="container-fluid px-0">
        <div className="container">
          <div className="d-flex home-back-section pt-1">
            <Link href="/">
              {/* <a> */}
                <Image
                  className="img-fluid d-flex align-self-center"
                  src={houseChimney.src}
                  width={16}
                  height={16}
                  alt="home-icon"
                />
              {/* </a> */}
            </Link>

            <p className="section mb-0 ml-3">/ &nbsp;&nbsp;&nbsp;My Account</p>
          </div>
        </div>

        <div className="bottom-border"></div>
      </div>

      <div className="container">
        <div className="d-lg-flex d-flex-column justify-content-center order-space">
          <div className="col-lg-12 col-md-12 order-tabs">
            <Tab.Container
              id="left-tabs-example"
              activeKey={activeTab}
              defaultActiveKey={activeTab}
            >
              <Row>
                <Col md={4} lg={3}>
                  <div className="orderpills">
                    <Nav variant="pills" className="flex-column">
                      {tabs.map((item) => {
                        return (
                          <Nav.Item style={{ width: "100%" }} key={item.value}>
                            <Nav.Link
                              onClick={() => handleTabChange(item.value)}
                              eventKey={item.value}
                            >
                              <Image
                                className="img-fluid mr-2"
                                src={item.icon.src}
                                alt="gift-box"
                                width={14}
                                height={14}
                              />
                              {item.label}
                            </Nav.Link>
                          </Nav.Item>
                        );
                      })}
                      <Nav.Item style={{ width: "100%" }}>
                        <Nav.Link 
                          eventKey="seventh" 
                          className="logout" 
                          onClick={handleLogout}
                          href="/"
                        >
                          <Image
                            className="img-fluid mr-2"
                            src={exit.src}
                            alt="exit"
                            width={14}
                            height={14}
                          />
                          Log Out
                        </Nav.Link>
                      </Nav.Item>
                    </Nav>
                  </div>
                </Col>
                <Col md={8} lg={9}>
                  <Tab.Content>
                    {tabs.map((item) => {
                      const TabComponent = item.tabElement;
                      return (
                        <Tab.Pane key={item.value} eventKey={item.value}>
                          {activeTab === item.value && <TabComponent />}
                        </Tab.Pane>
                      );
                    })}
                  </Tab.Content>
                </Col>
              </Row>
            </Tab.Container>
          </div>
        </div>
      </div>
      <Footer />
      <div className="">
        <ScrollToTop isVisible={isVisible} />
      </div>
    </>
  );
}