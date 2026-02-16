import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Card from "../../../components/Card";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { createBrand, fetchBrands, updateBrand } from "../../../redux/action";
import { uploadImage } from "../../../services/file-upload";
import { status } from "../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../utils/helpers/brandHelper";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";
 import Head from "next/head";

const RichtextEditor = dynamic(
  () => import("../../../components/RichtextEditor"),
  { ssr: false }
);

const BrandForm = ({ isEditPage = false,brandId }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const router = useRouter();
  const [previewImage, setPreviewImage] = useState(null);
  const [previewBrandImage, setPreviewBrandImage] = useState(null);
  const { brands } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!brands?.length && isEditPage) {
      dispatch(fetchBrands());
    }
  }, [brands?.length, dispatch, isEditPage]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      let fileUrl = "";
      let brandImageFileUrl = "";

      if (typeof values.image === "string") {
        fileUrl = values.image;
      } else {
        const uploadData = await uploadImage(values.image, "brands");
        fileUrl = uploadData.fileUrl;
      }

      if (typeof values.bannerImage === "string") {
        brandImageFileUrl = values.bannerImage;
      } else if (values.bannerImage) {
        const uploadData = await uploadImage(values.bannerImage, "brands");
        brandImageFileUrl = uploadData.fileUrl;
      }

      if (fileUrl) {
        if (isEditPage) {
          dispatch(
            updateBrand(
              router.query.id,
              {
                ...values,
                image: fileUrl,
                bannerImage: brandImageFileUrl,
              },
              () => {
                setLoading(false);
                router.push("/admin/brands");
              }
            )
          );
        } else {
          dispatch(
            createBrand(
              {
                ...values,
                image: fileUrl,
                bannerImage: brandImageFileUrl,
              },
              () => {
                setLoading(false);
                router.push("/admin/brands");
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

  useEffect(() => {
  const formik = formikRef.current || {};
  const brandList = brands || [];
  if (isEditPage && brandList.length && router.query.id && formik.setValues) {
    const brand = brandList.find((item) => item._id == router.query.id);
    if (!brand) {
      router.push("/admin/brands");
      return;
    }
    formik.setValues(brand);
    setPreviewImage(brand?.image);
    setPreviewBrandImage(brand?.bannerImage);
  }
}, [isEditPage, brands, router.query.id, router]);


  return (
    <AdminDashboardLayout>
      <Head>
          <title>{isEditPage ? "Cureka | Edit Brand" : "Cureka | Create Brand"}</title>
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
              path: "/admin/brands",
              label: "Brands Management",
            },
            {
              path: isEditPage
                ? `/admin/brands/edit/${router.query.id}`
                : "/admin/brands/add",
              label: isEditPage ? "Edit Brand" : "Create Brand",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>
                {isEditPage ? "Edit" : "Add"} Brand Details
              </p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label htmlFor="name">
                  Brand Title<span className="text-danger">*</span>
                </Form.Label>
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
                <Form.Label htmlFor="image">
                  Image<span className="text-danger">*</span>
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
                )}
              </Form.Group>
              {/* {previewImage && (
              <Image
                src={previewImage}
                alt="Preview"
                style={{ maxWidth: "200px", maxHeight: "100%" }}
              />
            )} */}
              {previewImage && (
                <div
                  style={{
                    maxWidth: "200px",
                    maxHeight: "100%",
                    position: "relative",
                  }}
                >
                  <Image
                    src={previewImage}
                    alt="Preview"
                    width={200}
                    height={200}
                    style={{ objectFit: "contain" }}
                  />
                </div>
              )}
              <Form.Group>
                <Form.Label htmlFor="bannerImage">
                  Brand Banner Image
                </Form.Label>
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
                  style={{ maxHeight: "100%", objectFit: "contain" }}
                />
              )}
              <Form.Group>
                <Form.Label htmlFor="description">Description</Form.Label>
                <RichtextEditor
                  id="description"
                  value={formik.values.description || ""}
                  onChange={(value) =>
                    formik.setFieldValue("description", value)
                  }
                />
              </Form.Group>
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
              <Form.Group>
                <Form.Label htmlFor="status">
                  Status<span className="text-danger">*</span>
                </Form.Label>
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

export default BrandForm;

// export default AdminCreateBrandsPage;
