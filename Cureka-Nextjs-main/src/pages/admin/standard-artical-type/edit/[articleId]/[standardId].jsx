import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Card from "@/components/Card";
import AdminBreadcrumbs from "@/components/admin/AdminBreadcrumbs";
import {
  addStandardSize,
  editStandardSize,
  fetchArticleType,
  fetchListStandardSize,
} from "@/redux/action";
import { status } from "@/utils/constants/common.constants";
// import { initialValues, validationSchema } from "../../helper";
import * as Yup from "yup";
// import { status } from "../../../utils/constants/common.constants";

export const validationSchema = Yup.object().shape({
    name: Yup.string().required("Standard Size name is required"),


});

export const initialValues = {
    name: "",
    // status: status.active,
    status: "",
    artical_type_id: ""
};
import styles from "../../styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const AdminCreateStandardArticalPage = () => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const router = useRouter();
  const { articleId, standardId } = router.query;

  const isEditPage = !!standardId;

  const { articleType, listStandardSize } = useSelector(
    (state) => state.admin
  );
  const [loading, setLoading] = useState(false);

  const { results } = articleType;

  // Fetch all article types for select dropdown
  useEffect(() => {
    dispatch(fetchArticleType());
  }, [dispatch]);

  // Fetch the list of standard sizes for this article type (needed for edit prefill)
  useEffect(() => {
    if (articleId) {
      dispatch(fetchListStandardSize({ artical_type_id: articleId }));
    }
  }, [dispatch, articleId]);

  // Formik setup
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: (values, { setSubmitting }) => {
      setLoading(true);

      const payload = { ...values };

      if (isEditPage) {
        // Use standardId for edit
        dispatch(
          editStandardSize(standardId, payload, () => {
            setSubmitting(false);
            setLoading(false);
            router.back();
          })
        );
      } else {
        // Add new standard size
        dispatch(
          addStandardSize(payload, () => {
            setSubmitting(false);
            setLoading(false);
            dispatch(
              fetchListStandardSize({ artical_type_id: values.artical_type_id })
            );
            router.back();
          })
        );
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  // Prefill form values for edit page
  useEffect(() => {
    if (
      isEditPage &&
      listStandardSize?.length &&
      formikRef.current?.setValues
    ) {
      const editItem = listStandardSize.find(
        (item) => String(item.id) === String(standardId)
      );
      if (editItem) {
        formikRef.current.setValues({
          artical_type_id: editItem.artical_type_id,
          name: editItem.name,
          status:
            editItem.status === true ||
            editItem.status === "true" ||
            editItem.status === 1 ||
            editItem.status === "1" ||
            editItem.status === "Active"
              ? "Active"
              : "Inactive",
        });
      }
    }
  }, [isEditPage, listStandardSize, standardId]);

  return (
    <AdminDashboardLayout>
      <div className={styles.container}>
        {router.isReady && (
          <AdminBreadcrumbs
            items={[
              { path: "/admin/categories", label: "Categories Management" },
              {
                path: `/admin/standard-artical-type/${
                  isEditPage ? "edit" : "add"
                }/${articleId}/${standardId || ""}`,
                label: isEditPage
                  ? "Edit Standard Article"
                  : "Add Standard Article",
              },
            ]}
          />
        )}

        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>
                {isEditPage
                  ? "Edit Standard Size Details"
                  : "Add Standard Size Details"}
              </p>
            </div>

            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label htmlFor="artical_type_id">
                  Select Article Type<span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  id="artical_type_id"
                  name="artical_type_id"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values?.artical_type_id || ""}
                  disabled={isEditPage} // lock dropdown in edit mode
                >
                  <option value="">Select Article Type</option>
                  {results?.map((value) => (
                    <option key={value.id} value={value.id}>
                      {value.name}
                    </option>
                  ))}
                </Form.Select>
                {formik.errors.artical_type_id && formik.touched.artical_type_id && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.artical_type_id}
                  </Form.Text>
                )}
              </Form.Group>

              <Form.Group>
                <Form.Label htmlFor="name">Name</Form.Label>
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
                <Form.Label htmlFor="status">
                  Status<span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  id="status"
                  name="status"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.status || ""}
                >
                  <option value="" disabled>
                    Select Status
                  </option>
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

              <Button
                type="submit"
                variant="primary"
                className={styles.submitButton}
                disabled={loading}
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

export default AdminCreateStandardArticalPage;
