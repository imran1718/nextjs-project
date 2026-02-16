import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
// import { useNavigate, useParams } from "react-router-dom";
import { useRouter } from "next/router";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { addFaq, editFaq } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { FAQType, status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/faqHelper";
import styles from "./styles.module.scss";
import Head from "next/head";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const AdminCreateFaqsPage = ({ isEditPage, id }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const router = useRouter();
  // const { id } = router.query;
  const { faqs } = useSelector((state) => state.admin);
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      setLoading(true);
      if (isEditPage) {
        dispatch(
          editFaq(id, values, () => {
            setLoading(false);
            router.push("/admin/faq");
          },
          ),
        );
      } else {
        dispatch(
          addFaq(values, () => {
            setLoading(false);
            router.push("/admin/faq");
          },
          ),
        );
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

//   useEffect(() => {
//     const formik = formikRef.current || {};
//     if (isEditPage && faqs.length && id && formik.setValues) {
//       const faq = faqs.find((item) => item._id === id);
//       if (!faq) {
//         router.push("/admin/faq");
//       }
//       formik.setValues(faq || {});
//     }
//   }, [isEditPage, faqs, id, router]);
useEffect(() => {
  const formik = formikRef.current;
  if (!isEditPage || !id || !formik.setValues) return; 
  if (!faqs || !faqs.length) return;
// if (!faqs) return; 

//   const faq = faqs.find((item) => item._id === id);
const faq = faqs.find((item) => item._id.toString() === id.toString());
  if (!faq) return;
  if (!faq) {
    router.push("/admin/faq");
    return;
  }
    formik.setValues({
        question: faq.question || "",
        answer: faq.answer || "",
        type: faq.type || "",
        status: faq.status || "",
    });
}, [isEditPage, faqs, id, router]);

  return (
    <AdminDashboardLayout>
        <Head>
        <title>{isEditPage ? "Cureka |Edit FAQ" : "Cureka | Create FAQ"}</title>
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
            path: "/admin/faq",
            label: "FAQ Management",
          },
          {
            path: "/admin/faq/add",
            label: isEditPage ? "Edit FAQ" : "Create FAQ",
          },
        ]}
      />
      <div>
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.title}>{isEditPage ? "Edit Faq Details" : "Add Faq Details"} </p>
          </div>
          <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
            <Form.Group>
              <Form.Label htmlFor="type">Type</Form.Label>
              <Form.Select
                aria-label="Select Type"
                id="type"
                name="type"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.type}
              >
                {Object.entries(FAQType).map(([key, value]) => {
                  return (
                    <option key={key} value={value}>
                      {value}
                    </option>
                  );
                })}
              </Form.Select>
              {formik.errors.type && formik.touched.type && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.type}
                </Form.Text>
              )}
            </Form.Group>
            <Form.Group>
              <Form.Label htmlFor="question">Question</Form.Label>
              <Form.Control
                type="text"
                id="question"
                name="question"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.question}
              />
              {formik.errors.question && formik.touched.question && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.question}
                </Form.Text>
              )}
            </Form.Group>
            <Form.Group>
              <Form.Label htmlFor="answer">Answer</Form.Label>
              <Form.Control
                type="text"
                id="answer"
                name="answer"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.answer}
              />
              {formik.errors.answer && formik.touched.answer && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.answer}
                </Form.Text>
              )}
            </Form.Group>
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
    </div >
    </AdminDashboardLayout>
  );
};

export default AdminCreateFaqsPage;
