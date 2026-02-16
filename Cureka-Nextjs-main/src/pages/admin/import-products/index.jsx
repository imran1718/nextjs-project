"use client";
import { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import toast from "react-hot-toast";
import Card from "../../../components/Card";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { pagePaths } from "../../../routes/constant";
import api from "../../../utils/api.utils";
import { apiUrls } from "../../../utils/constants/api.constants";
import styles from "./styles.module.scss";
import { useSelector } from "react-redux";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Link from "next/link";
import Head from "next/head";

const ImportProductsPage = () => {
  const [downloadUrl, setDownloadUrl] = useState("");
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  useEffect(() => {
    api
      .get(apiUrls.downloadSampleExcelFile)
      .then((response) => {
        setDownloadUrl(response.data);
      })
      .catch((error) => {
        console.error("Error fetching download URL:", error);
      });
  }, []);

  const handleDownload = () => {
    console.log("Download URL:", downloadUrl); 
    if (downloadUrl) {
      const link = document.createElement("a");
      link.href = downloadUrl;
          console.log("Downloading from URL:", downloadUrl); 
      link.setAttribute("download", "sample.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const token = localStorage.getItem("adminToken");
      setLoading(true);
      const response = await api.post(apiUrls.uploadProducts, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
        timeout: 4 * 60 * 1000, // 4 minutes timeout
        onUploadProgress: (progressEvent) => {
          const progress = Math.round(
            (progressEvent.loaded / progressEvent.total) * 100
          );
          setUploadProgress(progress);
        },
      });
      // Show the toast and get its ID
      const toastId = toast.success(
        response.data?.message || response.message,
        {
          autoClose: false,
        }
      );
      setTimeout(() => {
        toast.dismiss(toastId);
      }, 5000);

      setFile(null);
      setUploadProgress(0);
    } catch (error) {
      console.log("catch");
      console.log(error?.response?.status);
      if (error.response && error.response.status === 404) {
        toast.error(error?.response?.data?.error || error.message);
      } else if (error.response && error.response.status === 400) {
        toast.error(error?.response?.data?.message[0]);
      } else {
        toast.error(
          error?.response?.data?.error ||
            error.message ||
            error?.response?.data?.message[0] ||
            "Something went wrong while fetching blogs!"
        );
      }
      console.error("Error uploading file:", error);
    }
    setLoading(false);
  };
  const rolesPermission = userRoles.filter(
    (item) => item.name == "Import Products"
  );
  console.log("Uploading file:", downloadUrl);
//   console.log("API URL:", apiUrls.uploadProducts);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Import Products</title>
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
              path: "/admin/import-products",
              label: "Import Products",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <p className={styles.title}>Import Products</p>
                <Button onClick={handleDownload} className={styles.addButton}>
                  Download Sample File
                </Button>
              </div>

              <div>
                {/* {isAdminStatus == 1 ? (
                <Form className="mt-4">
                  <Form.Group>
                    <input type="file" onChange={handleFileChange} />
                  </Form.Group>
                  <Button disabled={loading} variant="primary" className={styles.addButton} style={{ marginTop: "24px" }} onClick={handleUpload}>
                    Upload
                  </Button>
                </Form>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isAdd == 1 &&

                        <Form className="mt-4">
                          <Form.Group>
                            <input type="file" onChange={handleFileChange} />
                          </Form.Group>
                          <Button disabled={loading} variant="primary" className={styles.addButton} style={{ marginTop: "24px" }} onClick={handleUpload}>
                            Upload
                          </Button>
                        </Form>
                      }
                    </div>
                  ))}
                </>
              )} */}
                <Form className="mt-4">
                  <Form.Group>
                    <input type="file" onChange={handleFileChange} />
                  </Form.Group>
                  <Button
                    disabled={loading}
                    variant="primary"
                    className={styles.addButton}
                    style={{ marginTop: "24px" }}
                    onClick={handleUpload}
                  >
                    Upload
                  </Button>
                </Form>
              </div>
            </div>

            {uploadProgress > 0 && (
              <div className="progress mt-3">
                <div
                  className="progress-bar"
                  role="progressbar"
                  style={{ width: `${uploadProgress}%` }}
                  aria-valuenow={uploadProgress}
                  aria-valuemin="0"
                  aria-valuemax="100"
                >
                  {uploadProgress}%
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
};

export default ImportProductsPage;
