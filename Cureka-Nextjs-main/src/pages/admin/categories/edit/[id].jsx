import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import {
  createCategory,
  fetchCategories,
  updateCategory,
} from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/categoriesHelper";
import styles from "../add/styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";
import Image from "next/image";
import Head from "next/head";

const RichtextEditor = dynamic(
  () => import("../../../../components/RichtextEditor"),
  { ssr: false }
);

const AdminCreateCategoryPage = ({ }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const [previewImage, setPreviewImage] = useState(null);
  const [previewBrannerImage, setPreviewBrannerImage] = useState(null);
  const router = useRouter();
  const { id } = router.query;
  const { categories } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  const isEditPage = !!id;

  useEffect(() => {
    if (!categories?.length && isEditPage) {
      dispatch(fetchCategories());
    }
  }, [categories?.length, dispatch, isEditPage]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setLoading(true);
      try {
        let fileUrl = "";
        let bannerFileUrl = "";

        if (values.image && typeof values.image !== "string") {
          const uploadData = await uploadImage(values.image, "categories", (progress) =>
            console.log("Main image progress:", progress)
          );
          fileUrl = uploadData.fileUrl;
        } else if (typeof values.image === "string") {
          fileUrl = values.image;
        }

        if (values.bannerImage && typeof values.bannerImage !== "string") {
          const uploadData = await uploadImage(values.bannerImage, "categories", (progress) =>
            console.log("Banner image progress:", progress)
          );
          bannerFileUrl = uploadData.fileUrl;
        } else if (typeof values.bannerImage === "string") {
          bannerFileUrl = values.bannerImage;
        }

        const categoryData = {
          ...values,
          image: fileUrl || null,
          bannerImage: bannerFileUrl || null,
        };

        if (isEditPage) {
          await dispatch(updateCategory(id, categoryData, () => {
            setLoading(false);
            router.push("/admin/categories");
          }));
        } else {
          await dispatch(createCategory(categoryData, () => {
            setSubmitting(false);
            setLoading(false);
            router.push("/admin/categories");
          }));
        }
      } catch (error) {
        console.error("Submit failed:", error);
        toast.error("Failed to submit category");
        setSubmitting(false);
        setLoading(false);
      }
    }

  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    const formik = formikRef.current || {};
    const categoriesList = Array.isArray(categories)
      ? categories
      : categories;
    if (isEditPage && categoriesList.length && id && formik.setValues) {
      // const category = categoriesList.find(
      //   (item) => parseInt(item.id) === parseInt(id)
      // );
      const category = categoriesList.find((item) => item.id == id);
      // if (!category) {
      //   router.push("/admin/categories");
      // }
      formik.setValues(category || {});
      setPreviewImage(category?.image);
      setPreviewBrannerImage(category?.bannerImage);
    }
  }, [isEditPage, categories, id, router]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Edit Category</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      {/* <CategoryPageLayout> */}
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            {
              path: "/admin/categories",
              label: "Categories Management",
            },
            {
              path: "/admin/categories/add",
              label:  "Edit Category",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Edit Category Details</p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label htmlFor="name">Category Title</Form.Label>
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
              {/* <Form.Group>
              <Form.Label htmlFor="name">Slug Name</Form.Label>
              <Form.Control
                type="text"
                id="slug"
                name="slug"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.slug}
              />
              {formik.errors.slug && formik.touched.slug && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.slug}
                </Form.Text>
              )}
            </Form.Group> */}
              <Form.Group>
                <Form.Label htmlFor="image">Image</Form.Label>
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
                )}
              </Form.Group>
              {/* {previewImage && (
              <img
                src={previewImage}
                alt="Preview"
                style={{ maxWidth: "50px", maxHeight: "50%" }}
              />
            )} */}
              {previewImage && (
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={50}
                  height={50}
                  // style={{ maxHeight: "50%", objectFit: "contain" }}
                  unoptimized
                />
              )}
              <Form.Group>
                <Form.Label htmlFor="bannerImage"> Banner Image</Form.Label>
                <Form.Control
                  type="file"
                  id="bannerImage"
                  name="bannerImage"
                  accept="image/*"
                  onChange={(event) => {
                    const selectedFile = event.currentTarget.files[0];
                    if (selectedFile) {
                      const imageUrl = URL.createObjectURL(selectedFile);
                      setPreviewBrannerImage(imageUrl);
                      formik.setFieldValue("bannerImage", selectedFile);
                    } else {
                      formik.setFieldValue("bannerImage", null);
                      setPreviewBrannerImage(null);
                    }
                  }}
                  onBlur={formik.handleBlur}
                />
                {/* {formik.errors.bannerImage && formik.touched.bannerImage && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.bannerImage}
                  </Form.Text>
                )} */}
              </Form.Group>
              {/* {previewBrannerImage && (
              <img
                src={previewBrannerImage}
                alt="Preview"
                style={{ maxWidth: "200px", maxHeight: "100%" }}
              />
            )} */}
              {previewBrannerImage && (
                <Image
                  src={previewBrannerImage}
                  alt="Preview"
                  width={200}
                  height={200}
                  // style={{ maxHeight: "100%", objectFit: "contain" }}
                  unoptimized
                />
              )}
              <Form.Group>
                <Form.Label htmlFor="description">Description</Form.Label>
                <RichtextEditor
                  id="description"
                  value={formik.values.description}
                  onChange={(value) =>
                    formik.setFieldValue("description", value)
                  }
                />
                {formik.errors.description && formik.touched.description && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.description}
                  </Form.Text>
                )}
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="name">
                  Meta Title<span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  id="metaTitle"
                  name="metaTitle"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.metaTitle}
                />
                {formik.errors.metaTitle && formik.touched.metaTitle && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.metaTitle}
                  </Form.Text>
                )}
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="name">
                  Meta Description<span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  id="metaDescription"
                  name="metaDescription"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.metaDescription}
                />
                {formik.errors.metaDescription &&
                  formik.touched.metaDescription && (
                    <Form.Text className={styles.errorText} muted>
                      {formik.errors.metaDescription}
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
                  value={formik.values.status || "active"}
                >
                  <option disabled>Select Status</option>
                  {Object.entries(status).map(([key, value]) => {
                    return (
                      <option key={key} value={key}>
                        {value}
                      </option>
                    );
                  })}
                </Form.Select>
                {formik.errors.status && formik.touched.status && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.status}
                  </Form.Text>
                )}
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
      {/* </CategoryPageLayout> */}
    </AdminDashboardLayout>
  );
};

export default AdminCreateCategoryPage;
