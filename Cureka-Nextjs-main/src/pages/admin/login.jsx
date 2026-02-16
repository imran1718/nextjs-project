
"use client";
import { useEffect, useState } from "react";
import { Button, Card, Container, Form } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import AdminFooter from "../../components/admin/AdminFooter";
import {
  setAdminEmail,
  setIsLoggedIn,
  setUserRoles,
  setIsAdminStatus,
  setAdminAccessToken
} from "../../redux/slices/auth.slice";
import { pagePaths } from "../../routes/constant";
import api from "../../utils/api.utils";
import { apiUrls, httpCode } from "../../utils/constants/api.constants";
import Header from "./Header";
import toast from "react-hot-toast";
import Head from "next/head";

const Login = () => {
  const { isLoggedIn } = useSelector((state) => state.auth);
  const router = useRouter();
  const dispatch = useDispatch();

  useEffect(() => {
    if (isLoggedIn) {
      router.replace(pagePaths.adminDashboard);
    }
  }, [isLoggedIn, router]);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post(apiUrls.adminLogin, formData);
      if (response.status === httpCode.SUCCESS) {
        const token = response.data.token;

        dispatch(setIsLoggedIn(true));
        dispatch(setAdminEmail(formData.email));
        dispatch(setIsAdminStatus(response && response?.data?.is_admin));
        dispatch(setAdminAccessToken(token));
        dispatch(setUserRoles(response.data.roles));

        // ✅ Persist in localStorage so it survives refresh
        localStorage.setItem("adminToken", token);

        const authData = {
          accessToken: token,
          isLoggedIn: true,
          email: formData.email,
          roles: response.data.roles,
          is_admin: response?.data?.is_admin
        };
        localStorage.setItem("auth", JSON.stringify(authData));

        // ✅ Redirect
        // router.push(pagePaths.adminProfile);
        toast.success("Login Successfully");
        router.push("/admin/dashboard");
      } else {
        dispatch(setIsLoggedIn(false));
      }
    } catch (error) {
      const edata = error.response?.data;
      toast.error(edata && edata.msg);
      dispatch(setIsLoggedIn(false));
    }
  };


  return (
    <>
      <Head>
        <title>Cureka | Admin Login</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <Header />

      <Container className="my-5 d-flex justify-content-center align-items-center">
        <Card style={{ width: "450px", marginRight: "30px" }}>
          <Card.Body>
            <h2 className="text-center mb-4">Login</h2>
            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  value={formData.email}
                  type="email"
                  onChange={handleChange}
                  name="email"
                  placeholder="Enter email"
                />
              </Form.Group>

              <Form.Group className="mb-3" controlId="formBasicPassword">
                <Form.Label>Password</Form.Label>
                <Form.Control
                  value={formData.password}
                  type="password"
                  name="password"
                  onChange={handleChange}
                  placeholder="Password"
                />
              </Form.Group>

              {/* <button
                disabled={!formData.email || !formData.password}
                // variant="primary"
                type="submit"
                className="w-100 mb-3"
                style={{ backgroundColor: "#004a98", color: "white" }}
              >
                Login
              </button> */}
              <button
                disabled={!formData.email || !formData.password}
                type="submit"
                className="w-100 mb-3"
                style={{
                  backgroundColor: "#004a98",
                  borderColor: "#004a98",
                  borderWidth: "2px",       // thickness
                  borderStyle: "solid",     // solid / dashed / dotted
                  borderRadius: "8px",      // rounded corners
                  color: "white",
                  padding: "10px 16px",     // optional for spacing
                  fontWeight: "500"         // optional for better text weight
                }}
              >
                Login
              </button>


              <Link
                href="/admin/forgot-password"
                className="w-100 text-center mb-3 d-block"
              >
                Forgot Password?
              </Link>
            </Form>
          </Card.Body>
        </Card>
      </Container>
      <AdminFooter />
    </>
  );
};

export default Login;