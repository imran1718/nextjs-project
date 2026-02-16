
"use client";
import axios from "axios";
import { useState } from "react";
import { Button, Card, Container, Form } from "react-bootstrap";
import toast from "react-hot-toast";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { env } from "../../config/env.config";
import { pagePaths } from "../../routes/constant";
import AdminFooter from "../../components/admin/AdminFooter";
import Header from "./Header";
import Head from "next/head";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(
        `${env.REACT_SERVER_BASE_URL}/api/v1/adminusers/forgotPassword`,
        { email }
      );
      // console.log(response, "response");
      toast.success(response.data.message);
      router.push("/admin/login");

    } catch (error) {
      if (error.response && error.response.data) {
        toast.error(error.response.data.message);
      } else {
        setMessage("An error occurred. Please try again.");
      }
    }
  };

  return (
    <>
      <Head>
        <title>Cureka | Forgot Password</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>

      <Header />
      <Container className="my-5 mh-100 d-flex justify-content-center align-items-center">
        <Card style={{ width: "400px" }}>
          <Card.Body>
            <h2 className="text-center mb-4">Forgot Password</h2>
            <Form onSubmit={handleFormSubmit}>
              <Form.Group className="mb-3" controlId="formBasicEmail">
                <Form.Label>Email address</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Form.Group>
              {message && <div className="text-danger mb-3">{message}</div>}
              {/* <Button variant="primary" type="submit" className="w-100 mb-3">
                Submit
              </Button> */}
              <button
                variant="primary"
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
                Submit
              </button>
              <Link
                href="/admin/login"
                className="w-100 text-center mb-3 d-block"
              >
                Back to Login
              </Link>
            </Form>
          </Card.Body>
        </Card>
      </Container>
      <AdminFooter />
    </>
  );
};

export default ForgotPassword;
