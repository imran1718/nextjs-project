import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import {
  createConcern,
  fetchAdminConcerns,
  updateConcern,
} from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import dynamic from "next/dynamic";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/concenrHelper";
import styles from "../styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";
 import Head from "next/head";

const RichtextEditor = dynamic(
  () => import("../../../../components/RichtextEditor"),
  { ssr: false }
);

const AdminCreateConcernsPage = ({ isEditPage }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = router.query;
  console.log("Router ID:", id);
  const [previewImage, setPreviewImage] = useState(null);
  const { adminConcerns } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!adminConcerns?.length && isEditPage) {
      dispatch(fetchAdminConcerns());
    }
  }, [adminConcerns?.length, dispatch, isEditPage]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        let fileUrl = "";
        if (typeof values.image === "string") {
          fileUrl = values.image;
        } else {
          const uploadData = await uploadImage(
            values.image,
            "concerns",
            (uploadProgress) => {
              console.log({ uploadProgress });
            }
          );
          fileUrl = uploadData.fileUrl;
        }
        if (fileUrl) {
          if (isEditPage) {
            dispatch(
              updateConcern(
                id,
                // editConcern?._id || editConcern?.id,
                {
                  ...values,
                  image: fileUrl,
                },
                () => {
                  setLoading(false);
                  router.push(pagePaths.adminConcern);
                },
                () => {
                  setLoading(false);
                }
              )
            );
          } else {
            dispatch(
              createConcern(
                {
                  ...values,
                  image: fileUrl,
                },
                () => {
                  setLoading(false);
                  router.push(pagePaths.adminConcern);
                },
                () => {
                  setLoading(false);
                }
              )
            );
          }
        }
      } catch (error) {
        setLoading(false);
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    const formik = formikRef.current || {};
    console.log("All concerns:", adminConcerns);
    console.log("Looking for concern with id:", id);
    if (isEditPage && adminConcerns?.data?.length && id && formik.setValues) {
      console.log("All concerns:", adminConcerns);
      console.log("Looking for concern with id:", id);
      // const concern = adminConcerns.find((item) => parseInt(item.id) === parseInt(id));
      const concern = adminConcerns.data.find(
        // (item) => item._id === id || parseInt(item.id) === parseInt(id)
        (item) =>
          String(item.id) === String(id) || String(item._id) === String(id)
      );

      if (!concern) {
        console.warn("Concern not found for id:", id);
        router.push(pagePaths.adminConcern);
      }
      console.log("Editing Concern:", concern);

      // setEditConcern(concern);
      // formik.setValues(concern);
      formik.setValues({
        name: concern.name || "",
        description: concern.description || "",
        metaTitle: concern.metaTitle || "",
        metaDescription: concern.metaDescription || "",
        status: concern.status || "",
        image: concern.image || "",
      });
      setPreviewImage(concern?.image || null);
    }
  }, [adminConcerns, id, isEditPage, router]);

  return (
    <AdminDashboardLayout>
      <Head>
          <title>{isEditPage ? "Cureka | Edit Concern" : "Cureka | Create Concern"}</title>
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
              path: pagePaths.adminConcern,
              label: "Concerns Management",
            },
            {
              path: pagePaths.adminCreateConcern,
              label: isEditPage ? "Edit Concern" : "Create Concern",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Concern Details</p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label htmlFor="inputPassword5">
                  Concern Title<span className="text-danger">*</span>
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
                )}{" "}
              </Form.Group>
              <Form.Group>
                <Form.Label>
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
                )}{" "}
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
                  width={200} 
                  height={200} 
                  style={{ maxHeight: "100%", objectFit: "contain" }}
                  unoptimized // needed if previewImage is blob/base64 (file upload preview)
                />
              )}
              <Form.Group>
                <Form.Label htmlFor="description">
                  Description<span className="text-danger">*</span>
                </Form.Label>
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

export default AdminCreateConcernsPage;
