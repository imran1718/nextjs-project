import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Head from "next/head";
import Image from "next/image";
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

const AdminCreateSubCategoryPage = ({ isEditPage }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const [previewImage, setPreviewImage] = useState(null);
  const [previewBrandImage, setPreviewBrandImage] = useState(null);
  const router = useRouter();
  const { id } = router.query;
  const { categories, subCategories } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    if (!subCategories?.length && isEditPage) {
      dispatch(fetchSubCategories());
    }
  }, [subCategories?.length, dispatch, isEditPage]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setLoading(true);
      let fileUrl = "";
      let brandImageFileUrl = "";

      if (typeof values.image === "string") {
        fileUrl = values.image;
      } else {
        const uploadData = await uploadImage(
          values.image,
          "sub-categories",
          (uploadProgress) => {
            console.log({ uploadProgress });
          }
        );
        fileUrl = uploadData.fileUrl;
      }

      // if (!_.isEmpty(values.brand_image)) {
      if (typeof values.bannerImage == "string") {
        brandImageFileUrl = values.bannerImage;
      } else {
        const uploadData = await uploadImage(
          values.bannerImage,
          "sub-categories",
          (uploadProgress) => {
            console.log({ uploadProgress });
          }
        );
        brandImageFileUrl = uploadData.fileUrl;
        // }
      }

      if (fileUrl) {
        if (isEditPage) {
          dispatch(
            updateSubCategory(
              id,
              {
                ...values,
                image: fileUrl,
                bannerImage: brandImageFileUrl,
              },
              () => {
                setLoading(false);
                router.push("/admin/sub-category");
              }
            )
          );
        } else {
          dispatch(
            createSubCategory(
              {
                ...values,
                image: fileUrl,
                bannerImage: brandImageFileUrl,
              },
              () => {
                setSubmitting(false);
                router.push("/admin/sub-category");
              }
            )
          );
        }
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  // useEffect(() => {
  //   const formik = formikRef.current || {};
  //   if (categories?.length && formik) {
  //     formik.setFieldValue("category_id", categories[0].id);
  //   }
  // }, [categories]);

  useEffect(() => {
    const formik = formikRef.current || {};
    if (isEditPage && subCategories.length && id && formik.setValues) {
      const subCategory = subCategories.find(
        (item) => parseInt(item.id) === parseInt(id)
        // (item) => item.id.toString() === id.toString()
      );
      if (!subCategory) {
        router.push("/admin/sub-category");
      }
      // formik.setValues(subCategory || {});
      formik.setValues({
        category_id: subCategory?.category_id || "",
        name: subCategory?.name || "",
        image: subCategory?.image || "",
        bannerImage: subCategory?.bannerImage || "",
        description: subCategory?.description || "",
        metaTitle: subCategory?.metaTitle || "",
        metaDescription: subCategory?.metaDescription || "",
        // status: subCategory?.status || "",
        status: 
        subCategory?.status?.toLowerCase() === "active"
          ? status.active
          : status.inactive,
      });

      setPreviewImage(subCategory?.image);
      setPreviewBrandImage(subCategory?.bannerImage);
    }
  }, [isEditPage, subCategories, id, router]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Create Sub Category</title>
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
              path: "/admin/sub-category/add",
              label: isEditPage ? "Edit Sub Category" : "Create Sub Category",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Sub Category Details</p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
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
                    categories.map((item) => {
                      return (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      );
                    })}
                </Form.Select>
                {formik.errors.category_id && formik.touched.category_id && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.category_id}
                  </Form.Text>
                )}{" "}
              </Form.Group>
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
                style={{ maxWidth: "200px", maxHeight: "100%" }}
              />
            )} */}
              {previewImage && (
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={100}
                  height={100}
                  // style={{ maxHeight: "50%", objectFit: "contain" }}
                  unoptimized
                />
              )}

              <Form.Group>
                <Form.Label htmlFor="bannerImage">Banner Image</Form.Label>{" "}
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
                {/* {formik.errors.bannerImage && formik.touched.bannerImage && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.bannerImage}
                </Form.Text>
              )} */}
              </Form.Group>
              {/* {previewBrandImage && (
              <img
                src={previewBrandImage}
                alt="Preview"
                style={{ maxWidth: "200px", maxHeight: "100%" }}
              />
            )} */}
              {previewBrandImage && (
                <Image
                  src={previewBrandImage}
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
    </AdminDashboardLayout>
  );
};

export default AdminCreateSubCategoryPage;
