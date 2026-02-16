
"use client";
import { useState } from "react";
import { Button, Card, Container, Form } from "react-bootstrap";
import axios from "axios";
import AdminFooter from "../../components/admin/AdminFooter";
import Header from "./Header";
import toast from "react-hot-toast";
import { useSearchParams, useRouter } from "next/navigation";
import { env } from "../../config/env.config";
import { pagePaths } from "../../routes/constant";
import SHA256 from "crypto-js/sha256";
import Head from "next/head";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");

  const searchParams = useSearchParams(); // ✅ instead of useLocation
  const token = searchParams.get("token"); // ✅ directly get query param
  const router = useRouter(); // ✅ instead of useNavigate

  const validatePassword = (password) => {
    // Example validation: at least 8 characters, at least one number and one special character
    const regex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(password);
  };

  const hashPassword = (password) => {
    return SHA256(password).toString(); // Hashing the password
  };

  const confirmHashPassword = (confirmPassword) => {
    return SHA256(confirmPassword).toString(); // Hashing the password
  };

  console.log(token, "user token"); // Should log token from URL

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!validatePassword(password)) {
      toast.error(
        "Password must be at least 8 characters long and include at least one number and one special character."
      );
      return;
    }

    try {
      const hashedPassword = hashPassword(password);
      const confirmHashedPassword = confirmHashPassword(confirmPassword);

      const response = await axios.put(
        `${env.REACT_SERVER_BASE_URL}/api/v1/adminusers/reset-password?token=${token}`,
        { password, confirmPassword } // ✅ sending plain for now (you can replace with hashedPassword if backend expects)
      );

      if (response.status === 200) {
        toast.success(response.data.message);
        router.push("/admin/login"); // ✅ instead of navigate()
      }
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.error);
    }
  };

  return (
    <>
      <Head>
        <title>Cureka | Reset Password</title>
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
            <h2 className="text-center mb-4">Reset Password</h2>
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3" controlId="formBasicPassword">
                <Form.Label>New Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </Form.Group>
              <Form.Group className="mb-3" controlId="formConfirmPassword">
                <Form.Label>Confirm Password</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </Form.Group>
              {message && <div className="text-danger mb-3">{message}</div>}
              <button variant="primary" type="submit" className="w-100 mb-3"
                style={{
                  backgroundColor: "#004a98",
                  borderColor: "#004a98",
                  borderWidth: "2px",       // thickness
                  borderStyle: "solid",     // solid / dashed / dotted
                  borderRadius: "8px",      // rounded corners
                  color: "white",
                  padding: "10px 16px",     // optional for spacing
                  fontWeight: "500"         // optional for better text weight
                }}              >
                Submit
              </button>
            </Form>
          </Card.Body>
        </Card>
      </Container>
      <AdminFooter />
    </>
  );
};

export default ResetPassword;
