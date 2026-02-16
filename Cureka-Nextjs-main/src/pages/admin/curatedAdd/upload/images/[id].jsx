// import ImportProductsPage from "../../../import-products/index";

// export default function CuratedUploadPage() {
//   return <ImportProductsPage />;
// }


"use client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Form } from "react-bootstrap";
import Button from "react-bootstrap/Button";
import toast from "react-hot-toast";
import Card from "../../../../../components/Card";
import AdminBreadcrumbs from "../../../../../components/admin/AdminBreadcrumbs";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import api from "../../../../../utils/api.utils";
import { apiUrls } from "../../../../../utils/constants/api.constants";
import styles from "../../add/styles.module.css";

const CuratedUploadPage = () => {
  const [downloadUrl, setDownloadUrl] = useState("");
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const { id } = router.query; // ✅ dynamic route param from Next.js

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };
  console.log(id, 'id')

  useEffect(() => {
    api
      .get(apiUrls.downloadSampleExcelFileOffers)
      .then((response) => {
        setDownloadUrl(response.data.downloadUrl);
      })
      .catch((error) => {
        console.error("Error fetching download URL:", error);
      });
  }, []);

  const handleDownload = () => {
    console.log('handleDownload', downloadUrl)
    if (downloadUrl) {
          console.log('test', downloadUrl)

      const link = document.createElement("a");
      link.href = downloadUrl;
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
    formData.append("offer_id", id); // ✅ attach CuratedAdd ID

    try {
      const token = localStorage.getItem("adminToken");
      setLoading(true);
      const response = await api.post(apiUrls.uploadProductsOfferExcelFile, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
        timeout: 120 * 1000,
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          setUploadProgress(progress);
        },
      });
      toast.success(response.data?.message || response.message);
      setFile(null);
      setUploadProgress(0);
    } catch (error) {
      if (error.response?.status === 404) {
        toast.error(error?.response?.data?.error || error.message);
      } else if (error.response?.status === 400) {
        toast.error(error?.response?.data?.message?.[0]);
      } else {
        toast.error(
          error?.response?.data?.error ||
          error.message ||
          error?.response?.data?.message?.[0] ||
          "Something went wrong!"
        );
      }
    }
    setLoading(false);
  };

  return (
    <>
      <AdminDashboardLayout>
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/import-products",
                label: "Import Products"
              },
            ]}
          />
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Import Products</p>
              <Button onClick={handleDownload} className={styles.addButton}>
                Download Sample File
              </Button>
            </div>
            <Form className="mt-4">
              <Form.Group>
                <input type="file" onChange={handleFileChange} />
              </Form.Group>
              <Button
                disabled={loading}
                variant="primary"
                // className="mt-3"
                onClick={handleUpload}
                className={styles.uploadAddButton}
              >
                Upload
              </Button>
            </Form>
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
      </AdminDashboardLayout>
    </>
  );
};

export default CuratedUploadPage;