import { useFormik } from "formik";
import { useEffect, useMemo, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Head from "next/head";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { createSubSubCategory, fetchCategories, fetchSubCategories, fetchSubsubCategories, updateSubsubCategory } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/subsubcategoryHelper";
import styles from "../add/styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RichtextEditor = dynamic(() => import("../../../../components/RichtextEditor"), { ssr: false });

const AdminCreateSubSubCategoryPage = ({ }) => {
  const router = useRouter();
  const { id } = router.query;
  const formikRef = useRef();
  const { categories, subCategories, subSubCategories } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const [previewImage, setPreviewImage] = useState(null);
  const [previewBrandImage, setPreviewBrandImage] = useState(null);

  const isEditPage = !!id;

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchSubCategories());
    dispatch(fetchSubsubCategories());
  }, [dispatch]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      let fileUrl = ''
      let brandImageFileUrl = "";
      if (typeof values?.image == 'string') {
        fileUrl = values?.image
      } else {
        const uploadData = await uploadImage(values.image, "sub-sub-categories", (uploadProgress) => {
          console.log({ uploadProgress });
        });
        fileUrl = uploadData.fileUrl
      }
      // if (!_.isEmpty(values.brand_image)) {
      if (typeof values.bannerImage == "string") {
        brandImageFileUrl = values.bannerImage;
      } else {
        const uploadData = await uploadImage(
          values.bannerImage,
          "sub-sub-categories",
          (uploadProgress) => {
            console.log({ uploadProgress });
          }
        );
        brandImageFileUrl = uploadData.fileUrl;
        // }
      }

      console.log("fileUrl", fileUrl);
      if (fileUrl) {
        if (!isEditPage) {
          dispatch(
            createSubSubCategory(
              {
                ...values,
                image: fileUrl,
                bannerImage: brandImageFileUrl,
                category: Number(values.category_id),
                subCategory: Number(values.sub_category_id),
                subSubCategory: Number(values.sub_category_id),
              },
              () => {
                setSubmitting(false);
                router.push("/admin/sub-sub-category");
              }
            )
          );
        } else {
          dispatch(
            updateSubsubCategory(
              id,
              {
                ...values,
                image: fileUrl,
                bannerImage: brandImageFileUrl,
                category: Number(values.category_id),
                subCategory: Number(values.sub_category_id),
                subSubCategory: Number(values.sub_category_id),
              },
              () => {
                setSubmitting(false);
                router.push("/admin/sub-sub-category");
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

  // const filteredSubCategories = useMemo(() => {
  //   if (subCategories?.length && formik.values.category_id) {
  //     return subCategories?.filter((item) => {
  //       return parseInt(item.category_id) === parseInt(formik.values.category_id);
  //     });
  //   }
  //   return [];
  // }, [formik.values.category_id, subCategories]);
  const filteredSubCategories = useMemo(() => {
    if (subCategories?.length && formik.values.category_id && categories?.length) {
      const selectedCategory = categories.find(
        (cat) => Number(cat.id) === Number(formik.values.category_id)
      );
      if (!selectedCategory) return [];

      return subCategories.filter(
        (sub) => sub.category_name === selectedCategory.name
      );
    }
    return [];
  }, [formik.values.category_id, subCategories, categories]);

  const dynamicFilteredSubCategories = [
    { id: "Select Sub Category", name: "Select Sub Category" }, // Add a default "select" option
    ...filteredSubCategories
  ];
  // useEffect(() => {
  //   const formik = formikRef.current || {};
  //   if (filteredSubCategories?.length) {
  //     formik.setFieldValue("sub_category_id", filteredSubCategories[0].id);
  //   } else {
  //     formik.setFieldValue("sub_category_id", undefined);
  //   }
  // }, [filteredSubCategories]);


  useEffect(() => {
    if (isEditPage) {
      if (subSubCategories && subSubCategories?.length > 0) {
        const subSubCategory = subSubCategories?.find((item) => parseInt(item.id) === parseInt(id));
        console.log('subSubCategory', subSubCategory)
        formik.setFieldValue("name", subSubCategory?.name);
        formik.setFieldValue("description", subSubCategory?.description);
        formik.setFieldValue("image", subSubCategory?.image);
        formik.setFieldValue("bannerImage", subSubCategory?.bannerImage);
        formik.setFieldValue("category_id", Number(subSubCategory?.category_id || subSubCategory?.category));
        formik.setFieldValue("sub_category_id", Number(subSubCategory?.sub_category_id || subSubCategory?.subCategory));
        formik.setFieldValue("sub_sub_category_id", subSubCategory?.id);
        formik.setFieldValue("metaTitle", subSubCategory?.metaTitle);
        formik.setFieldValue("metaDescription", subSubCategory?.metaDescription);
        setPreviewImage(subSubCategory?.image);
        setPreviewBrandImage(subSubCategory?.bannerImage)
      }
    }
  }, [id, subSubCategories])

  return (
    <AdminDashboardLayout>
      <Head>
        <title>{isEditPage ? "Cureka | Edit" : "Cureka | Add"} Sub Sub Category</title>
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
              path: "/admin/sub-sub-category",
              label: "Sub Sub Categories",
            },
            {
              path: "/admin/sub-sub-category/add",
              label: isEditPage ? "Edit Sub Sub Category" : "Create Sub Sub Category",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Sub Sub Category Details</p>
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
                <Form.Label>Select Sub Category</Form.Label>
                <Form.Select
                  id="sub_category_id"
                  name="sub_category_id"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.sub_category_id}
                  aria-label="Select Sub Category"
                >
                  {!!dynamicFilteredSubCategories?.length &&
                    dynamicFilteredSubCategories.map((item) => {
                      return (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      );
                    })}
                </Form.Select>
                {formik.errors.sub_category_id && formik.touched.sub_category_id && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.sub_category_id}
                  </Form.Text>
                )}{" "}
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="name">Sub Sub Category Title</Form.Label>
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
              {previewImage && (
                <img
                  src={previewImage}
                  alt="Preview"
                  style={{ maxWidth: "200px", maxHeight: "100%" }}
                />
              )}

              <Form.Group>
                <Form.Label htmlFor="bannerImage">Banner Image</Form.Label> <Form.Control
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
              {previewBrandImage && (
                <img
                  src={previewBrandImage}
                  alt="Preview"
                  style={{ maxWidth: "200px", maxHeight: "100%" }}
                />
              )}
              <Form.Group>
                <Form.Label htmlFor="description">Description</Form.Label>
                <RichtextEditor
                  id="description"
                  value={formik.values.description}
                  onChange={(value) => formik.setFieldValue("description", value)}
                />
                {formik.errors.description && formik.touched.description && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.description}
                  </Form.Text>
                )}
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="name">Meta Title<span className="text-danger">*</span></Form.Label>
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
                <Form.Label htmlFor="name">Meta Description<span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  id="metaDescription"
                  name="metaDescription"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.metaDescription}
                />
                {formik.errors.metaDescription && formik.touched.metaDescription && (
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
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminCreateSubSubCategoryPage;