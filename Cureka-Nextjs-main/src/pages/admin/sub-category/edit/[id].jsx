import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Head from "next/head";
import Card from "../../../../components/Card";

import {
  createSubCategory,
  fetchCategories,
  updateSubCategory,
} from "../../../../redux/action";

import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { fetchSubCategories } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import {
  initialValues,
  validationSchema,
} from "../../../../utils/helpers/subcategoryHelper";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RichtextEditor = dynamic(
  () => import("../../../../components/RichtextEditor"),
  { ssr: false }
);

const AdminCreateSubCategoryPage = ({}) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const [previewImage, setPreviewImage] = useState(null);
  const [previewBrandImage, setPreviewBrandImage] = useState(null);
  const router = useRouter();
  const { id } = router.query;
  const { categories, subCategories } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  const isEditPage = !!id;

  // Fetch categories on mount
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // Fetch subcategories if needed on edit
  useEffect(() => {
    if (!subCategories?.length && isEditPage) {
      dispatch(fetchSubCategories());
    }
  }, [subCategories?.length, dispatch, isEditPage]);

  // Formik
  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setLoading(true);
      let fileUrl = "";
      let brandImageFileUrl = "";

      // Upload main image
      if (typeof values.image === "string") {
        fileUrl = values.image;
      } else if (values.image) {
        const uploadData = await uploadImage(
          values.image,
          "sub-categories",
          (uploadProgress) => {
            console.log({ uploadProgress });
          }
        );
        fileUrl = uploadData.fileUrl;
      }

      // Upload banner image
      if (typeof values.bannerImage === "string") {
        brandImageFileUrl = values.bannerImage;
      } else if (values.bannerImage) {
        const uploadData = await uploadImage(
          values.bannerImage,
          "sub-categories",
          (uploadProgress) => {
            console.log({ uploadProgress });
          }
        );
        brandImageFileUrl = uploadData.fileUrl;
      }

      if (fileUrl) {
        const payload = {
          ...values,
          image: fileUrl,
          bannerImage: brandImageFileUrl,
        };

        try {
          if (isEditPage) {
            dispatch(
              updateSubCategory(id, payload, () => {
                setLoading(false);
                router.push("/admin/sub-category");
              })
            );
          } else {
            dispatch(
              createSubCategory(payload, () => {
                setSubmitting(false);
                router.push("/admin/sub-category");
              })
            );
          }
        } catch (err) {
          console.error(err);
          setLoading(false);
          setSubmitting(false);
        }
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  // Set default category on create
  useEffect(() => {
    if (categories?.length && !isEditPage) {
      formik.setFieldValue("category_id", categories[0].id);
    }
  }, [categories, isEditPage]);

  // Prefill values on edit
  useEffect(() => {
    const formikInstance = formikRef.current;
    if (isEditPage && id && subCategories.length) {
      const subCategory = subCategories.find(
        (item) => item.id.toString() === id.toString()
      );
      if (subCategory) {
        formikInstance.setValues({
          category_id: subCategory.category_id || "",
          name: subCategory.name || "",
          image: subCategory.image || "",
          bannerImage: subCategory.bannerImage || "",
          description: subCategory.description || "",
          metaTitle: subCategory.metaTitle || "",
          metaDescription: subCategory.metaDescription || "",
          status:
            subCategory.status?.toLowerCase() === "active"
              ? status.active
              : status.inactive,
        });
        setPreviewImage(subCategory.image || null);
        setPreviewBrandImage(subCategory.bannerImage || null);
      } else {
        router.push("/admin/sub-category");
      }
    }
  }, [isEditPage, subCategories, id, router]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>{isEditPage ? "Cureka | Edit" : "Cureka | Add"} Sub Category</title>
        <meta
          name="description"
          content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts."
        />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta
          property="og:description"
          content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts."
        />
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />
      </Head>
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            {
              path: "/admin/sub-category",
              label: "Sub Categories",
            },
            {
              path: isEditPage ? `/admin/sub-category/edit/${id}` : "/admin/sub-category/add",
              label: isEditPage ? "Edit Sub Category" : "Create Sub Category",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>
                {isEditPage ? "Edit" : "Add"} Sub Category Details
              </p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              {/* Category Select */}
              <Form.Group>
                <Form.Label>Select Category</Form.Label>
                <Form.Select
                  id="category_id"
                  name="category_id"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.category_id}
                  aria-label="Select Category"
                >
                  {!!categories?.length &&
                    categories.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </Form.Select>
                {formik.errors.category_id && formik.touched.category_id && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.category_id}
                  </Form.Text>
                )}
              </Form.Group>

              {/* Subcategory Name */}
              <Form.Group>
                <Form.Label htmlFor="name">Sub Category Title</Form.Label>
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

              {/* Image Upload */}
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
              {previewImage && (
                <img
                  src={previewImage}
                  alt="Preview"
                  style={{ maxWidth: "200px", maxHeight: "100%" }}
                />
              )}

              {/* Banner Image Upload */}
              <Form.Group>
                <Form.Label htmlFor="bannerImage">Banner Image</Form.Label>
                <Form.Control
                  type="file"
                  id="bannerImage"
                  name="bannerImage"
                  accept="image/*"
                  onChange={(event) => {
                    const selectedFile = event.currentTarget.files[0];
                    if (selectedFile) {
                      const imageUrl = URL.createObjectURL(selectedFile);
                      setPreviewBrandImage(imageUrl);
                      formik.setFieldValue("bannerImage", selectedFile);
                    } else {
                      formik.setFieldValue("bannerImage", null);
                      setPreviewBrandImage(null);
                    }
                  }}
                  onBlur={formik.handleBlur}
                />
                {formik.errors.bannerImage && formik.touched.bannerImage && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.bannerImage}
                  </Form.Text>
                )}
              </Form.Group>
              {previewBrandImage && (
                <img
                  src={previewBrandImage}
                  alt="Preview"
                  style={{ maxWidth: "200px", maxHeight: "100%" }}
                />
              )}

              {/* Description */}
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

              {/* Meta Fields */}
              <Form.Group>
                <Form.Label htmlFor="metaTitle">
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
                <Form.Label htmlFor="metaDescription">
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

              {/* Status */}
              <Form.Group>
                <Form.Label htmlFor="status">Status</Form.Label>
                <Form.Select
                  aria-label="Select Status"
                  id="status"
                  name="status"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.status}
                >
                  <option disabled>Select Status</option>
                  {Object.entries(status).map(([key, value]) => (
                    <option key={key} value={value}>
                      {value}
                    </option>
                  ))}
                </Form.Select>
                {formik.errors.status && formik.touched.status && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.status}
                  </Form.Text>
                )}
              </Form.Group>

              {/* Submit Button */}
              <Button
                disabled={loading || formik.isSubmitting}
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

export default AdminCreateSubCategoryPage;
