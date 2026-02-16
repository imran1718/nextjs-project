import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Head from "next/head";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { articleCategory, fetchArticleType, updateArticleType } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/articletypeHelper";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RichtextEditor = dynamic(() => import("../../../../components/RichtextEditor"), { ssr: false });

const AdminCreateCategoryPage = ({ isEditPage }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const [previewImage, setPreviewImage] = useState(null);
  const router = useRouter();
  const { id } = router.query;
  const { articleType } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      //setLoading(true);

      if (isEditPage) {
        dispatch(
          updateArticleType(
            id,
            {
              ...values,
            },
            () => {
              setLoading(false);
              router.back();
            },
          ),
        );
      } else {
        dispatch(
          articleCategory(
            {
              ...values,
            },
            () => {
              setSubmitting(false);
              router.push("/admin/artical-type");
            },
            (error) => {
          // Handle failure here, e.g., stop loading and log error
          console.error('Article creation failed:', error);
          setLoading(false);
          setSubmitting(false);
        }
          ),
        );
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    const formik = formikRef.current || {};
    if (isEditPage && articleType?.results?.length && id && formik.setValues) {
      const category = articleType?.results?.find((item) => parseInt(item.id) === parseInt(id));
      if (!category) {
        router.push("/admin/artical-type");
      }
      formik.setValues(category || {});
      setPreviewImage(category?.image);
    }
  }, [isEditPage, articleType, id, router]);

  useEffect(() => {
    if (isEditPage) {
      dispatch(fetchArticleType());
    }
  }, [isEditPage])

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Add Article Type</title>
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
            path: "/admin/artical-type",
            label: "Article Type Management",
          },
          {
            path: "/admin/categories/add",
            label: isEditPage ? "Edit Article" : "Create Article",
          },
        ]}
      />
      <div>
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.title}>Add Article Details</p>
          </div>
          <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
            <Form.Group>
              <Form.Label htmlFor="name">Article Type  Title/Name</Form.Label>
              <Form.Control
                type="text"
                id="name"
                name="name"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.name}
              />
              {formik.errors.name && formik.touched.name && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.name}
                </Form.Text>
              )}
            </Form.Group>
            <Form.Group>
              <Form.Label htmlFor="status">Status</Form.Label>
              <Form.Select
                aria-label="Select Category"
                id="status"
                name="status"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.status}
              >
                <option disabled>Select Status</option>
                {Object.entries(status).map(([key, value]) => {
                  return (
                    <option key={key} value={value}>
                      {value}
                    </option>
                  );
                })}
              </Form.Select>
            </Form.Group>
            <Button
              disabled={loading}
              type="submit"
              className={styles.submitButton}
              variant="primary"
            >
              {loading ? "Loading..." : "Submit"}
            </Button>
          </Form>
        </Card>
      </div>
    </div>
    </AdminDashboardLayout>
  );
};

export default AdminCreateCategoryPage;