"use client";
import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
// import { useNavigate, useParams } from "react-router-dom";
import { useRouter } from "next/router";
import Image from "next/image";
import Head from "next/head";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import {
  createSingleAdd,
  fetchSingleAdds,
  updateSingleAdd,
} from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/singleaddHelper";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const AdminCreateSingleAddPage = ({ isEditPage }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  // const navigate = useNavigate();
  const router = useRouter();
  // const { id } = useParams();
  const { id } = router.query;
  const { singleAdds } = useSelector((state) => state.admin);
  const { adminEmail } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (!singleAdds?.length) {
      dispatch(fetchSingleAdds());
    }
  }, [singleAdds?.length, dispatch]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      console.log("Form submitted", values, "ID:", id);
      if (isEditPage) {
        if (!id) {
          console.error("ID not available for edit");
          return;
        }
        console.log("Editing ID:", id, "Type:", typeof id);
      }
      let fileUrl = "";
      if (typeof values.image === "string") {
        fileUrl = values.image;
      } else {
        // const uploadData = await uploadImage(
        //   values.image,
        //   "ratingAndReviews",
        //   (uploadProgress) => {
        //     console.log({ uploadProgress });
        //   }
        // );
        const uploadData = await uploadImage(values.image, "singleAdd", (progress) => { });
        // fileUrl = uploadData.fileUrl;
        fileUrl = uploadData?.fileUrl || uploadData?.url || uploadData?.imageUrl;
        console.log("File URL from upload:", fileUrl);
      }
      console.log("File URL ready:", fileUrl);

      if (fileUrl) {
        setLoading(true);
        if (isEditPage) {
          console.log("Dispatching updateSingleAdd with ID:", id);
          if (!id) {
            console.error("ID is not available yet");
            setLoading(false);
            return;
          }
          const payload = {
            title: values.title || "Default Title",
            image: fileUrl,
            url: values.url || "#",
            is_active: values.status === "Active",
            status: values.status || "Active",
          };
          // dispatch(
          //   updateSingleAdd(
          //     id,
          //     // parseInt(id),
          //     {
          //       ...values,
          //       image: fileUrl,
          //       updated_by: adminEmail,
          //     },
          //     () => {
          //       console.log("✅ Success callback called")
          //       setLoading(false);
          //       router.push(pagePaths.adminSingleAddManagement);
          //     }
          //   )
          // );
          dispatch(
            updateSingleAdd(
              id,
              { ...values, image: fileUrl, updated_by: adminEmail, is_active: values.status === "Active" ? true : false },
              () => {
                console.log("Success callback called");
                setLoading(false);
                router.push("/admin/singleAdd");
              },
              () => {
                setLoading(false);
              }
            )
          );
        } else {
          dispatch(
            createSingleAdd(
              {
                // ...values,
                // image: fileUrl,
                title: values.title || "Default Single Add Title",
                image: fileUrl,
                url: values.url || "#",
                is_active: values.status === "Active",
                status: values.status || "Active",
              },
              () => {
                setLoading(false);
                router.push("/admin/singleAdd");
              },
              () => {
                setLoading(false);
              }
            )
          );
        }
      }
    },
  });
  console.log("Router ID:", id, "Type:", typeof id);

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    const formik = formikRef.current || {};
    if (isEditPage && singleAdds.length && id && formik.setValues) {
      const singleAdd = singleAdds.find(
        // (item) => parseInt(item.id) === parseInt(id)
        (item) => String(item._id) === String(id)
      );
      if (!singleAdd) {
        console.warn("Single add not found, redirecting");
        router.push("/admin/singleAdd");
        return;
      }
      console.log("Found single add:", singleAdd);
      // formik.setValues(singleAdd || {});
      formik.setValues({
        url: singleAdd.url || "",
        image: singleAdd.image || "",
        status: singleAdd.is_active ? "Active" : "In-Active"
      });
      setPreviewImage(singleAdd?.image);
    }
  }, [isEditPage, singleAdds, id, router]);

  //   useEffect(() => {
  //   const loadEditData = async () => {
  //     if (isEditPage && id) {
  //       try {
  //         // Fetch specific single add by ID instead of all
  //         const response = await dispatch(fetchSingleAdds(id));
  //         const singleAdd = response?.payload;

  //         const formik = formikRef.current;
  //         if (formik?.setValues && singleAdd) {
  //           formik.setValues({
  //             url: singleAdd.url || "",
  //             image: singleAdd.image || "",
  //             status: singleAdd.status || "Active",
  //             updated_by: singleAdd.updated_by || ""
  //           });
  //           setPreviewImage(singleAdd.image);
  //         }
  //       } catch (error) {
  //         console.error("Failed to load single add:", error);
  //         router.push(pagePaths.adminSingleAddManagement);
  //       }
  //     }
  //   };

  //   loadEditData();
  // }, [isEditPage, id, router, dispatch]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>{isEditPage ? "Cureka | Edit Single Add" : "Cureka | Create Single Add"}</title>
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
              path: "/admin/singleAdd",
              label: "Single Add Management",
            },
            {
              path: "/admin/singleAdd/add",
              label: isEditPage ? "Edit Single Add" : "Create Single Add",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Single Add Details</p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label>
                  Single Add URL <span className="text-danger">*</span>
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
                  Single Add Image<span className="text-danger">*</span>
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
              {isEditPage && (
                <Form.Group>
                  <Form.Label htmlFor="status">
                    Status<span className="text-danger">*</span>
                  </Form.Label>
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
                </Form.Group>
              )}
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

export default AdminCreateSingleAddPage;
