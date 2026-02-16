import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
// import { useNavigate, useParams } from "react-router-dom";
import { useRouter } from "next/router";
import Head from "next/head";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { createMultipleAdd, fetchMultipleAdds, updateMultipleAdd } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/multipleaddHelper";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const AdminCreateMultipleAddPage = ({ isEditPage }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  // const navigate = useNavigate();
  const router = useRouter();
  // const { id } = useParams();
  const { id } = router.query;
  const { multipleAdds } = useSelector((state) => state.admin);
  const { adminEmail } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (!multipleAdds?.length) {
      dispatch(fetchMultipleAdds());
    }
  }, [multipleAdds?.length, dispatch]);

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
        fileUrl = Array.isArray(uploadData.fileUrl) ? uploadData.fileUrl[0] : uploadData.fileUrl;
      }
      //   if (typeof values.image === "string") {
      //   fileUrl = values.image; // existing image URL
      // } else if (values.image instanceof File) {
      //   const uploadData = await uploadImage(values.image, "multipleAdds");
      //   fileUrl = Array.isArray(uploadData.fileUrl) ? uploadData.fileUrl[0] : uploadData.fileUrl;
      // }

      // const payload = {
      //   title: values.title || "Multiple adds",
      //   images: [fileUrl],
      //   link: values.url,
      //   status: values.status || "Active",
      //   is_active: true,
      // };

      if (fileUrl) {
        setLoading(true);
        if (isEditPage) {
          dispatch(
            updateMultipleAdd(id, {
              ...values,
              image: fileUrl,
              updated_by: adminEmail
            }, () => {
              setLoading(false);
              router.push("/admin/multipleAdd");
            }, () => {
              setLoading(false);
            }),
          );
        } else {
          dispatch(
            createMultipleAdd({
              ...values,
              image: fileUrl,
            }, () => {
              setLoading(false);
              router.push("/admin/multipleAdd");
            }, () => {
              setLoading(false);
            }),
          );
        }
      }
    }

  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    const formik = formikRef.current || {};
    if (isEditPage && multipleAdds.length && id && formik.setValues) {
      const multipleAdd = multipleAdds.find((item) => String(item._id) === String(id));
      if (!multipleAdd) {
        // router.push(pagePaths.adminMultipleAddManagement);
        router.push("/admin/multipleAdd");
      }

      const normalizedValues = {
        url: multipleAdd.link || "",
        image: multipleAdd.images ? multipleAdd.images[0] : "", // take first image
        status: multipleAdd.status || "Active",
        title: multipleAdd.title || "",
      };
      formik.setValues(multipleAdd || {});
      // formik.setValues(normalizedValues);
      setPreviewImage(multipleAdd?.image);
      // setPreviewImage(normalizedValues.image);
    }
  }, [isEditPage, multipleAdds, id, router]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>{isEditPage ? "Cureka | Edit Multiple Add" : "Cureka | Create Multiple Add"}</title>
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
              path: "/admin/multipleAdd",
              label: "Multiple Add Management",
            },
            {
              path: "/admin/multipleAdd/add",
              label: isEditPage ? "Edit Multiple Add" : "Create Multiple Add",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>{isEditPage ? "Edit Multiple Add" : "Create Multiple Add"}</p>

            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label>
                  Multiple Add URL <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  id="url"
                  name="url"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.url}
                />
                {formik.errors.url && formik.touched.url && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.url}
                  </Form.Text>
                )}{" "}
              </Form.Group>

              <Form.Group>
                <Form.Label>
                  Multiple Add Image<span className="text-danger">*</span>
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
              {isEditPage && <Form.Group>
                <Form.Label htmlFor="status">Status<span className="text-danger">*</span></Form.Label>
                <Form.Select
                  aria-label="Select Status"
                  id="status"
                  name="status"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.status}
                >
                  {Object.entries(status).map(([key, value]) => {
                    return (
                      <option key={key} value={value}>
                        {value}
                      </option>
                    );
                  })}
                </Form.Select>
              </Form.Group>}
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
      </div >
    </AdminDashboardLayout>
  );
};

export default AdminCreateMultipleAddPage;