import axios from "axios";
import { useEffect, useState } from "react";
import Form from "react-bootstrap/Form";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { pagePaths } from "../../../../routes/constant";
import styles from "../styles.module.css";
import { faPencil } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button, Modal } from 'react-bootstrap';
import Accordion from "react-bootstrap/Accordion";
import toast from "react-hot-toast";
import { env } from "../../../../config/env.config";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";
import Head from "next/head";

const EditAdminOrderPage = () => {
    const router = useRouter();
    const { id } = router.query;
    const { isLoggedIn, adminEmail } = useSelector((state) => state.auth);
    const [editData, setEditData] = useState([]);
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [period, setPeriod] = useState('AM');
    const [billingModalPopupShow, setBillingModalPopupShow] = useState(false);
    const [shippingModalPopupShow, setShippingModalPopupShow] = useState(false);
    const [saddress, setSaddress] = useState('');
    const [slandmark, setSlandmark] = useState('');
    const [spincode, setSpincode] = useState('');
    const [scity, setScity] = useState('');
    const [sstate, setSstate] = useState('');
    const [AddressType, setAddressType] = useState();
    const [smobile, setSMobile] = useState('');
    const [semail, setSEmail] = useState('');

    const [baddress, setBaddress] = useState('');
    const [blandmark, setBlandmark] = useState('');
    const [bpincode, setBpincode] = useState('');
    const [bcity, setBcity] = useState('');
    const [bstate, setBstate] = useState('');
    const [bAddressType, setBAddressType] = useState();
    const [bmobile, setBMobile] = useState('');
    const [status, setStatus] = useState("PLACED");
    const [bemail, setBEmail] = useState('');

    const [bAddressId, setBAddressId] = useState(null);
    const [sAddressId, setSAddressId] = useState(null);
    const [orderData, setOrderData] = useState({})
    const [showTrackInfo, setShowTrackInfo] = useState(false)
    const [trackInfoData, setTrackInfoData] = useState([]);

    const [loading, setLoading] = useState(true);

    const fetchEditData = async () => {
        try {
            const token = localStorage.getItem("adminToken");
            const response = await axios.get(`${env.REACT_SERVER_BASE_URL}/api/v1/order/getAdminOrderDetails/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            const result = response.data
            setOrderData(response && response.data)
            setEditData(result)
            setTrackInfoData(result && result[0] && result[0].trackInfo)
            setStatus(result && result[0] && result[0].status)

            //set billing address
            setBaddress(result && result[0] && result[0].billing_address && result[0].billing_address.address)
            setBlandmark(result && result[0] && result[0].billing_address && result[0].billing_address.landmark)
            setBpincode(result && result[0] && result[0].billing_address && result[0].billing_address.pincode)
            setBcity(result && result[0] && result[0].billing_address && result[0].billing_address.city)
            setBstate(result && result[0] && result[0].billing_address && result[0].billing_address.state)
            setBAddressType(result && result[0] && result[0].billing_address && result[0].billing_address.address_type)
            setBMobile(result && result[0] && result[0].billing_address && result[0].billing_address.mobile)
            setBEmail(result && result[0] && result[0].billing_address && result[0].billing_address.email)
            setBAddressId(result && result[0] && result[0].billing_address_id)

            //set shipping address
            setSaddress(result && result[0] && result[0].shipping_address && result[0].shipping_address.address)
            setSlandmark(result && result[0] && result[0].shipping_address && result[0].shipping_address.landmark)
            setSpincode(result && result[0] && result[0].shipping_address && result[0].shipping_address.pincode)
            setScity(result && result[0] && result[0].shipping_address && result[0].shipping_address.city)
            setSstate(result && result[0] && result[0].shipping_address && result[0].shipping_address.state)
            setAddressType(result && result[0] && result[0].shipping_address && result[0].shipping_address.address_type)
            setSMobile(result && result[0] && result[0].shipping_address && result[0].shipping_address.mobile)
            setSEmail(result && result[0] && result[0].shipping_address && result[0].shipping_address.email)
            setSAddressId(result && result[0] && result[0].shipping_address_id)

            const dateTimeString = result && result[0] && result[0].created_at
            const dateObj = new Date(dateTimeString);
            const dateString = dateObj.toISOString().split('T')[0];
            let hours = dateObj.getHours();
            let minutes = dateObj.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12;
            minutes = minutes < 10 ? '0' + minutes : minutes;
            const timeString = `${hours}:${minutes}`;
            setDate(dateString);
            setTime(`${timeString} ${ampm}`);
            setPeriod(ampm);

        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    useEffect(() => {
        if (id) {
            fetchEditData();
        }
    }, [id]);

    // Billing address handlers
    const handleBillingAddress = () => {
        setBillingModalPopupShow(true);
    };
    const handleClosePopup = () => {
        setBillingModalPopupShow(false);
    };
    const handleBAddressType = (event) => {
        setBAddressType(event.target.value)
    }
    const handleBaddress = (event) => {
        setBaddress(event.target.value);
    };
    const handleBlandmark = (event) => {
        setBlandmark(event.target.value);
    };
    const handleBpincode = (event) => {
        setBpincode(event.target.value);
    };
    const handleBcity = (event) => {
        setBcity(event.target.value);
    };
    const handleBstate = (event) => {
        setBstate(event.target.value);
    };
    const handleBmobile = (event) => {
        setBMobile(event.target.value);
    };
    const handleBEmail = (event) => {
        setBEmail(event.target.value);
    };

    // Shipping address handlers
    const handleShippingAddress = () => {
        setShippingModalPopupShow(true);
    };
    const handleCloseShippingPopup = () => {
        setShippingModalPopupShow(false);
    };
    const handleAddressType = (event) => {
        setAddressType(event.target.value)
    }
    const handleSaddress = (event) => {
        setSaddress(event.target.value);
    };
    const handleSlandmark = (event) => {
        setSlandmark(event.target.value);
    };
    const handleSpincode = (event) => {
        setSpincode(event.target.value);
    };
    const handleScity = (event) => {
        setScity(event.target.value);
    };
    const handleSstate = (event) => {
        setSstate(event.target.value);
    };
    const handleSmobile = (event) => {
        setSMobile(event.target.value);
    };
    const handleSEmail = (event) => {
        setSEmail(event.target.value);
    };
    const handleStatus = (event) => {
        setStatus(event.target.value);
    };

    const handleBillingAddressSubmit = async (event) => {
        event.preventDefault();
        let formData = {
            order_placed_status: status,
            user_id: editData && editData[0] && editData[0].billing_address && editData[0].billing_address.user_id,
            billing_address: {
                user_id: editData && editData[0] && editData[0].billing_address && editData[0].billing_address.user_id,
                name: editData && editData[0] && editData[0].billing_address && editData[0].billing_address.name,
                email: bemail,
                mobile: bmobile,
                address: baddress,
                landmark: blandmark,
                pincode: bpincode,
                other_title: null,
                city: bcity,
                state: bstate,
                address_type: bAddressType,
            },
            shipping_address: {
                id: sAddressId,
                user_id: editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.user_id,
                name: editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.name,
                email: semail,
                mobile: smobile,
                address: saddress,
                landmark: slandmark,
                pincode: spincode,
                other_title: null,
                city: scity,
                state: sstate,
                address_type: AddressType,
            },
        };

        try {
            const response = await axios.put(`${env.REACT_SERVER_BASE_URL}/api/v1/order/admin/order/${id}`, formData);
            if (response.data) {
                setBillingModalPopupShow(false);
                toast.success("Billing Address Updated Successfully");
                fetchEditData();
            }
            // router.push(pagePaths.adminEditOrder);
        } catch (error) {
            const edata = error.response.data
            toast.error(edata && edata.error);
        }
    };

    const handleShippingAddressSubmit = async (event) => {
        event.preventDefault();
        let formData = {
            order_placed_status: status,
            user_id: editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.user_id,
            billing_address: {
                id: bAddressId,
                user_id: editData && editData[0] && editData[0].billing_address && editData[0].billing_address.user_id,
                name: editData && editData[0] && editData[0].billing_address && editData[0].billing_address.name,
                email: bemail,
                mobile: bmobile,
                address: baddress,
                landmark: blandmark,
                pincode: bpincode,
                other_title: null,
                city: bcity,
                state: bstate,
                address_type: bAddressType,
            },
            shipping_address: {
                user_id: editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.user_id,
                name: editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.name,
                email: semail,
                mobile: smobile,
                address: saddress,
                landmark: slandmark,
                pincode: spincode,
                other_title: null,
                city: scity,
                state: sstate,
                address_type: AddressType,
            },
        };

        try {
            const response = await axios.put(`${env.REACT_SERVER_BASE_URL}/api/v1/order/admin/order/${id}`, formData);
            if (response.data) {
                setShippingModalPopupShow(false)
                toast.success("Shipping Address Updated Successfully");
                fetchEditData();
            }
            // router.push(pagePaths.adminEditOrder);
        } catch (error) {
            const edata = error.response.data
            toast.error(edata && edata.error);
        }
    };

    const total = editData.reduce(
        (acc, current) => ({
            totalAmount: acc.totalAmount + current.product_price * current.quantity,
            totalQuantity: acc.totalQuantity + current.quantity,
        }),
        { totalAmount: 0, totalQuantity: 0 }
    );

    const handleInvoiceDownload = async () => {
        try {
            const token = localStorage.getItem("adminToken");
            const response = await axios.get(
                `${env.REACT_SERVER_BASE_URL}/api/v1/order/getUniInvoice/${id}`,
                {
                    responseType: "blob",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (response && response.data) {
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', `invoice_${id}.pdf`);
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

    const handleOrderStatusSubmit = async () => {
        let formData = {
            status: status,
        };
        try {
            const response = await axios.put(`${env.REACT_SERVER_BASE_URL}/api/v1/order/order/${id}`, formData);
            if (response && response.data) {
                toast.success("Order Status Updated Successfully");
                router.push("/admin/order");
            }
        } catch (error) {
            const edata = error && error.response && error.response.data;
            toast.error(edata && edata.error);
        }
    };

    const handleTrackInfo = () => {
        setShowTrackInfo(true);
    };

    const handleCloseTrackInfo = () => {
        setShowTrackInfo(false);
    };

    const trackerFormatDate = (dateString) => {
        const date = new Date(dateString);
        const options = { weekday: 'short', day: 'numeric', month: 'short', year: '2-digit' };
        const formattedDate = date.toLocaleDateString('en-US', options).replace(/(\d+)(th|st|nd|rd)/, '$1') + `'`;
        const timeOptions = { hour: 'numeric', minute: 'numeric', hour12: true };
        const formattedTime = date.toLocaleTimeString('en-US', timeOptions).replace(':00', '');
        return `${formattedDate} -  ${formattedTime}`;
    };

    return (
        <AdminDashboardLayout>
            <Head>
                <title>Cureka | Edit Order</title>
                <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
                <link rel="icon" href="/fav.png" />
                <meta property="og:type" content="website" />
                <meta property="og:title" content="Cureka" />
                <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
                <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
            </Head>
            <div className={styles.container}>
                <AdminBreadcrumbs
                    items={[
                        {
                            path: "/admin/order",
                            label: "Orders Management",
                        },
                        {
                            path: "/admin/add/order",
                            label: "Edit Order",
                        },
                    ]}
                />
                <div>
                    <Card className={styles.card}>
                        <div className={styles.cardHeader}>
                            <p className={styles.title}>Edit Order</p>
                        </div>
                        <div className="row">
                            <Card className={`col-lg-8 ${styles.card}`}>
                                <div className="row">
                                    <h4>Order {editData && editData[0] && editData[0].order_id} details</h4>
                                    <p>Payment via {editData && editData[0] && editData[0].is_cod == 1
                                        ? "Cash on Delivery" : editData[0] && editData[0].is_wallet_option == 1 ? "Wallet Transaction" : "Online Transaction"}
                                    </p>
                                </div>
                                <div className="row">
                                    <div className="col-4 mt-3">
                                        <h6>General</h6>
                                        <label className="mt-2" htmlFor="date">
                                            Date created:
                                        </label>
                                        <div className="form-group">
                                            <input
                                                className="form-control"
                                                id="date"
                                                type="date"
                                                min="06-06-2024"
                                                max="06-06-2090"
                                                value={date}
                                                disabled
                                            />
                                            <input className="form-control mt-3"
                                                value={time}
                                                disabled
                                            />
                                        </div>
                                        <div className="mb-2">
                                            <label htmlFor="status">Status:</label>
                                            <br />
                                            <select value={status} onChange={handleStatus}>
                                                <option value="Processing">Processing</option>
                                                <option value="Pending Payment">Pending Payment</option>
                                                <option value="On Hold">On Hold</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Partially Shipped">Partially Shipped</option>
                                                <option value="Delivered">Delivered</option>
                                                <option value="Cancelled">Cancelled</option>
                                                <option value="PLACED">PLACED</option>
                                            </select>
                                        </div>
                                        <div>
                                            <Button className={styles.addButton} onClick={handleOrderStatusSubmit}>Update Order Status</Button>
                                        </div>
                                    </div>
                                    <div className="col-4 mt-3">
                                        <h6 className="">
                                            Billing
                                            <button
                                                className="btn-sm float-right"
                                                onClick={handleBillingAddress}
                                            >
                                                <FontAwesomeIcon icon={faPencil} />
                                            </button>
                                        </h6>

                                        <p className="mt-2">{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.name}</p>
                                        <p>{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.address_type}:
                                            {editData && editData[0] && editData[0].billing_address && editData[0].billing_address.address}
                                        </p>
                                        <p>{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.landmark}
                                        </p>
                                        <p>{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.city} {" "}
                                            {editData && editData[0] && editData[0].billing_address && editData[0].billing_address.pincode}</p>
                                        <p>{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.state}
                                        </p>
                                        <p className="mt-3">Email address:</p>
                                        <a href="#">
                                            <u>{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.email}</u>
                                        </a>
                                        <p className="mt-3">Phone:</p>
                                        <a href="#">
                                            <u>{editData && editData[0] && editData[0].billing_address && editData[0].billing_address.mobile}</u>
                                        </a>
                                    </div>
                                    <div className="col-4 mt-3">
                                        <h6 className="">
                                            Shipping
                                            <button
                                                className="btn-sm float-right"
                                                onClick={handleShippingAddress}
                                            >
                                                <FontAwesomeIcon icon={faPencil} />
                                            </button>
                                        </h6>
                                        <p className="mt-2">{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.name}</p>
                                        <p>{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.address_type}:
                                            {editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.address}
                                        </p>
                                        <p>{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.landmark}
                                        </p>
                                        <p>{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.city} {" "}
                                            {editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.pincode}</p>
                                        <p>{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.state}
                                        </p>
                                        <p className="mt-3">Email address:</p>
                                        <a href="#">
                                            <u>{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.email}</u>
                                        </a>
                                        <p className="mt-3">Phone:</p>
                                        <a href="#">
                                            <u>{editData && editData[0] && editData[0].shipping_address && editData[0].shipping_address.mobile}</u>
                                        </a>
                                    </div>
                                </div>
                            </Card>
                            <Card className="col-lg-4">
                                <Accordion defaultActiveKey="0" className="p-0">
                                    <Accordion.Item eventKey="0">
                                        <Accordion.Header>Shipment Tracking</Accordion.Header>
                                        <Accordion.Body className="text-center">
                                            <Button className={styles.addButton} onClick={handleTrackInfo}>Get Tracking Info</Button>
                                        </Accordion.Body>
                                    </Accordion.Item>
                                </Accordion>
                                <Accordion defaultActiveKey="0" className="p-0">
                                    <Accordion.Item eventKey="0">
                                        <Accordion.Header>Invoice Details</Accordion.Header>
                                        <Accordion.Body>
                                            <div className="d-flex justify-content-around">
                                                <Button className={styles.addButton} onClick={handleInvoiceDownload}>Invoice Download</Button>
                                            </div>
                                        </Accordion.Body>
                                    </Accordion.Item>
                                </Accordion>
                            </Card>
                        </div>
                        <div className="row" style={{ marginTop: "10px" }}>
                            <Card className={`col-lg-12 ${styles.card}`}>
                                {editData && editData.length > 0 && (
                                    <Card className={styles.card}>
                                        <Form.Group>
                                            <Form.Label>Product Details</Form.Label>
                                            <table className="table table-striped mt-3">
                                                <thead>
                                                    <tr>
                                                        <th style={{ backgroundColor: "#004a98" }}>Order ID</th>
                                                        <th style={{ backgroundColor: "#004a98" }}>Image</th>
                                                        <th style={{ backgroundColor: "#004a98" }}>Product Name</th>
                                                        <th style={{ backgroundColor: "#004a98" }}>Price</th>
                                                        <th style={{ backgroundColor: "#004a98" }}>Quantity</th>
                                                        <th style={{ backgroundColor: "#004a98" }}>Total</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {editData && editData.map(item => {
                                                        const imgeInfo = item && item.product_image_array;
                                                        return (
                                                            <tr key={item.product_id}>
                                                                <td>{item.product_id}</td>
                                                                <td>
                                                                    {/* {imgeInfo && imgeInfo.map((url, index) => (
                                                                    <img key={index} src={url.image} alt={item.name} width="50" height="50" style={{ margin: '0 5px' }} />
                                                                ))} */}
                                                                    {imgeInfo &&
                                                                        imgeInfo.map((url, index) => (
                                                                            <Image
                                                                                key={index}
                                                                                src={url.image}
                                                                                alt={item.name}
                                                                                width={50}
                                                                                height={50}
                                                                                style={{ margin: "0 5px", objectFit: "cover" }}
                                                                                unoptimized   // ✅ needed for dynamic URLs not in next.config.js
                                                                            />
                                                                        ))}
                                                                </td>
                                                                <td>{item.product_name}</td>
                                                                <td>{item && item.product_price}</td>
                                                                <td>{item.quantity}</td>

                                                                {/* <td>
                                                                    ₹ {Number(item?.final_price) * Number(item?.quantity)}
                                                                </td> */}
                                                                <td>
                                                                    ₹ {Number(item?.product_price) * Number(item?.quantity)}
                                                                </td>                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </Form.Group>
                                        <Form.Group>
                                            <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Item Subtotal:  </Form.Label>
                                            {" "} ₹ {Number(total && total.totalAmount).toFixed(2)}
                                        </Form.Group>
                                        {editData && editData[0] && editData[0].discount &&
                                            <Form.Group>
                                                <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Coupon Discount: {"("}{editData && editData[0] && editData[0].coupon_code}{")"} </Form.Label>
                                                {" "} -₹ {Number(editData && editData[0] && editData[0].discount).toFixed(2)}
                                            </Form.Group>
                                        }
                                        {total && total.totalAmount > 599 && editData && editData[0] && editData[0].is_cod != true &&
                                            <Form.Group>
                                                <Form.Label style={{ color: "#ff9800", marginright: "20" }}>1% Discount on above 599: </Form.Label>
                                                {" "} -₹ {Number(total && total.totalAmount * 0.01).toFixed(2)}
                                            </Form.Group>
                                        }
                                        {editData && editData[0] && editData[0].gift_wrapping == true &&
                                            <Form.Group>
                                                <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Gift Wrapping: </Form.Label>
                                                {" "} ₹ {Number(40).toFixed(2)}
                                            </Form.Group>
                                        }
                                        {editData && editData[0] && editData[0].shippingCharge &&
                                            <Form.Group>
                                                <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Shipping Charge: </Form.Label>
                                                {" "} ₹ {Number(editData && editData[0] && editData[0].shippingCharge).toFixed(2)}
                                            </Form.Group>
                                        }
                                        {editData && editData[0] && editData[0].walletMoneyUsed > 0 &&
                                            <Form.Group>
                                                <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Wallet Money Used:  </Form.Label>
                                                {" "} ₹ {Number(editData && editData[0] && editData[0].walletMoneyUsed).toFixed(2)}
                                            </Form.Group>
                                        }
                                        <Form.Group>
                                            <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Amount Paid:  </Form.Label>
                                            {" "} ₹ {Number(editData && editData[0] && editData[0].subtotal).toFixed(2)}
                                        </Form.Group>

                                        <Form.Group>
                                            <Form.Label style={{ color: "#ff9800", marginright: "20" }}>Total Amount:  </Form.Label>
                                            {" "} ₹ {(Number(editData && editData[0]?.subtotal || 0) + Number(editData && editData[0]?.walletMoneyUsed || 0)).toFixed(2)}
                                        </Form.Group>
                                    </Card>
                                )}
                            </Card>
                        </div>
                        {/* Billing popup */}
                        <Modal id="" show={billingModalPopupShow} onHide={handleClosePopup} size="lg">
                            <Modal.Header closeButton>
                            </Modal.Header>
                            <Form onSubmit={handleBillingAddressSubmit} className={styles.formItems}>
                                <div style={{ textAlign: "", padding: "10px" }} >
                                    <Form.Group>
                                        <Form.Label>Billing Address</Form.Label>
                                        <Form.Group>
                                        </Form.Group>

                                        <Form.Label>Address <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="address"
                                            value={baddress}
                                            onChange={handleBaddress}
                                            required
                                        />

                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Email <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="bemail"
                                            value={bemail}
                                            onChange={handleBEmail}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Landmark <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="landmark"
                                            value={blandmark}
                                            onChange={handleBlandmark}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Pincode <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="number"
                                            name="pincode"
                                            value={bpincode}
                                            onChange={handleBpincode}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Mobile Number <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="number"
                                            name="bmobile"
                                            value={bmobile}
                                            onChange={handleBmobile}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>City <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="city"
                                            value={bcity}
                                            onChange={handleBcity}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>State <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="state"
                                            value={bstate}
                                            onChange={handleBstate}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Address Type<span className="text-danger">*</span></Form.Label>
                                        <Form.Select
                                            name="addtype"
                                            onChange={handleBAddressType}
                                            value={bAddressType}
                                        >
                                            <option value="selectValue">Select Address Type</option>
                                            <option value="Home">Home</option>
                                            <option value="Office">Office</option>
                                            <option value="Other">Other</option>

                                        </Form.Select>
                                    </Form.Group>
                                </div>
                                <div style={{ width: "100px", textAlign: "center", marginBottom: "20px" }}>
                                    <Button
                                        type="submit"
                                        className={styles.addButton}
                                    >
                                        Submit
                                    </Button>
                                </div>
                            </Form>
                        </Modal>
                        {/* Shipping popup */}
                        <Modal id="" show={shippingModalPopupShow} onHide={handleCloseShippingPopup} size="lg">
                            <Modal.Header closeButton>
                            </Modal.Header>
                            <Form onSubmit={handleShippingAddressSubmit} className={styles.formItems}>
                                <div style={{ textAlign: "", padding: "10px" }} >
                                    <Form.Group>
                                        <Form.Label>Shipping Address</Form.Label>
                                        <Form.Group>
                                        </Form.Group>

                                        <Form.Label>Address <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="address"
                                            value={saddress}
                                            onChange={handleSaddress}
                                            required
                                        />

                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Email <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="semail"
                                            value={semail}
                                            onChange={handleSEmail}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Landmark <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="landmark"
                                            value={slandmark}
                                            onChange={handleSlandmark}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Pincode <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="pincode"
                                            value={spincode}
                                            onChange={handleSpincode}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Mobile Number <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="number"
                                            name="mobile"
                                            value={smobile}
                                            onChange={handleSmobile}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>City <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="city"
                                            value={scity}
                                            onChange={handleScity}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>State <span className="text-danger">*</span></Form.Label>
                                        <Form.Control
                                            type="text"
                                            name="state"
                                            value={sstate}
                                            onChange={handleSstate}
                                            required
                                        />
                                    </Form.Group>
                                    <Form.Group>
                                        <Form.Label>Address Type<span className="text-danger">*</span></Form.Label>
                                        <Form.Select
                                            name="addtype"
                                            onChange={handleAddressType}
                                            value={AddressType}
                                        >
                                            <option value="selectValue">Select Address Type</option>
                                            <option value="Home">Home</option>
                                            <option value="Office">Office</option>
                                            <option value="Other">Other</option>

                                        </Form.Select>
                                    </Form.Group>
                                </div>
                                <div style={{ width: "100px", textAlign: "center", marginBottom: "20px" }}>
                                    <Button
                                        type="submit"
                                        className={styles.addButton}
                                    >
                                        Submit
                                    </Button>
                                </div>
                            </Form>
                        </Modal>

                        {/* Track Info Modal */}
                        <Modal id="tag-people" size="md"
                            show={showTrackInfo} onHide={handleCloseTrackInfo}>
                            <Modal.Header>
                                <Modal.Title>Tracking Information</Modal.Title>
                                <button type="button" onClick={handleCloseTrackInfo} className="close" data-dismiss="modal" aria-hidden="true">
                                    ×
                                </button>
                            </Modal.Header>
                            <Modal.Body>
                                <div className='mb-4'>
                                    {trackInfoData?.scans?.length > 0 ? (
                                        trackInfoData.scans.map((item, index) => (
                                            <div className="d-flex" key={index} id="tracking">
                                                <div className={`px-5 d-flex-column`}>
                                                    <div className={styles.trackingBar} id="trackingBar">
                                                        <div
                                                            className="progress-bar"
                                                            style={{
                                                                width: "2px",
                                                                height: "50px",
                                                                margin: "auto",
                                                                borderRadius: "10px",
                                                                backgroundColor: "#000"
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>

                                                <div>
                                                    <p className={styles.orderConfirm}>{item['sr-status-label']}</p>
                                                    <p className={styles.confirmDate}>{trackerFormatDate(item.date)}</p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <h6>No Data Found</h6>
                                    )}
                                </div>
                            </Modal.Body>
                        </Modal>
                    </Card>
                </div>
            </div>
        </AdminDashboardLayout>
    );
};

export default EditAdminOrderPage;