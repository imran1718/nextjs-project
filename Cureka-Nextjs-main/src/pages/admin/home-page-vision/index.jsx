"Use Client"
import { useFormik } from "formik";
import { useEffect, useRef,useState,useCallback } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import Card from "../../../components/Card";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { addPolicy, fetchHomePage } from "../../../redux/action";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import Head from "next/head";
import { initialValues, validationSchema } from "../../../utils/helpers/homevisionHelper";
import styles from "./styles.module.scss"; 
import { uploadImage } from "../../../services/file-upload";
import { env } from "../../../config/env.config";
import axios from "axios";
import toast from "react-hot-toast";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";



const RichtextEditor = dynamic(() => import("../../../components/RichtextEditor"),{
  ssr: false,
});

const Vision = () => {
  const formikRef = useRef();
  const { healthPage } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const [previewImage, setPreviewImage] = useState(null);

  console.log( healthPage );

  useEffect(() => {
      dispatch(fetchHomePage());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
  let fileUrl = "";
  if (typeof values.image === "string") {
    fileUrl = values.image;
  } else {
    const uploadData = await uploadImage(values.image, "ratingAndReviews", (uploadProgress) => {
      console.log({ uploadProgress });
    });
    fileUrl = uploadData.fileUrl;
  }

  if (fileUrl) {
    const postData = {
      id: 1,
      name: "vision",   // Make sure this is present
      image: fileUrl ? fileUrl : values.image,
      heading: values.heading,
      content: values.content
    };

    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post(
        `${env.REACT_SERVER_BASE_URL}/api/v1/adds/updatehomecontent`,
        postData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      let data = response.data;
      if (data) {
        toast.success(data && data.message);
      }
      dispatch(fetchHomePage());  // Corrected: Call dispatch
    } catch (error) {
      console.error('Order error:', error);
      toast.error('Something went wrong');
    }
  }
}

  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);


  useEffect(() => {
    const formik = formikRef.current || {};

    if (healthPage && healthPage.length > 0) {
      if (healthPage.length > 0 && formik) {
        formik.setFieldValue("heading", healthPage && healthPage[0] && healthPage[0].heading);
        formik.setFieldValue("content",  healthPage && healthPage[0] && healthPage[0].content);
        formik.setFieldValue("image",  healthPage && healthPage[0] && healthPage[0].image);
        setPreviewImage(healthPage && healthPage[0] && healthPage[0].image);

      }
    }
  }, [healthPage && healthPage[0] && healthPage[0].heading,healthPage && healthPage[0] && healthPage[0].content]);


  return (
    <AdminDashboardLayout>
        <Head>
        <title>Home Page Vision</title>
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
            path: "/admin/home-page-vision",
            label: "Home Vision Page",
          },
        ]}
      />
      <Card className={styles.card}>
        <div className={styles.cardHeader}>
          <p className={styles.title}>Health Page</p>
        </div>
        <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
          <Form.Group>
            <Form.Label>Title</Form.Label>
            <Form.Control
              type="text"
              id="heading"
              name="heading"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.heading}
            />
            {formik.errors.heading && formik.touched.heading && (
              <Form.Text className={styles.errorText} muted>
                {formik.errors.heading}
              </Form.Text>
            )}
          </Form.Group>
          <Form.Group>
            <Form.Label>
              Add Image<span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={(event) => {
                const selectedFile = event.currentTarget.files[0];
                if (selectedFile) {
                  const imageUrl = URL.createObjectURL(selectedFile);
                  setPreviewImage(imageUrl);
                  formik.setFieldValue("image", selectedFile);
                } else {
                  formik.setFieldValue("image", null);
                  setPreviewImage(null);
                }
              }}
              onBlur={formik.handleBlur}
            />

            {formik.errors.image && formik.touched.image && (
              <Form.Text className={styles.errorText} muted>
                {formik.errors.image}
              </Form.Text>
            )}{" "}

          </Form.Group>
          {previewImage && (
            <img
              src={previewImage}
              alt="Preview"
              style={{ maxWidth: "200px", maxHeight: "100%" }}
            />
          )}
          <Form.Group>
            <Form.Label>Content</Form.Label>
            <RichtextEditor
              id="content"
              value={formik.values.content}
              onChange={(value) => formik.setFieldValue("content", value)}
            />
            {formik.errors.content && formik.touched.content && (
              <Form.Text className={styles.errorText} muted>
                {formik.errors.content}
              </Form.Text>
            )}
          </Form.Group>
          <Button
            disabled={formik.isSubmitting}
            type="submit"
            className={styles.submitButton}
            variant="primary"
          >
            {formik.isSubmitting ? "Loading..." : "Submit"}
          </Button>
        </Form>
      </Card>
    </div>
    </AdminDashboardLayout>
  );
};

export default Vision;
