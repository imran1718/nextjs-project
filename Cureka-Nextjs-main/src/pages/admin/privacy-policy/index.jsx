import { useFormik } from "formik";
import { useEffect } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useRouter } from "next/router";
import Card from "../../../components/Card";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { addPolicy, fetchPolicy } from "../../../redux/action";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.scss";
import { initialValues, validationSchema } from "../../../utils/helpers/privacyHelper";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RichtextEditor = dynamic(() => import("../../../components/RichtextEditor"), {
  ssr: false,
  loading: () => <p>Loading editor...</p>
});

const PrivacyPolicyPage = ({ policyName }) => {
  const { policy, loading } = useSelector((state) => state.admin);
  const dispatch = useDispatch();
  const router = useRouter();
  const policySlug = router.query.slug || 'privacy_policy'; // Note: changed to match API's underscore format

  useEffect(() => {
    if (policySlug && !loading) {
      console.log("Fetching policy for slug:", policySlug);
      dispatch(fetchPolicy(policySlug));
    }
  }, [dispatch, policySlug, loading]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      dispatch(
        addPolicy(
          {
            policy_name: values.policy_name,
            policy_content: values.policy_content,
            policy_slug: policySlug,
          },
          () => {
            setSubmitting(false);
          }
        )
      );
    },
    enableReinitialize: true
  });

  // Sync form with Redux state
  useEffect(() => {
    if (policy && policy.policy_slug === policySlug) {
      console.log("Updating form with:", {
        policy_name: policy.policy_name,
        policy_content: policy.policy_content
      });
      
      formik.setValues({
        policy_name: policy.policy_name,
        policy_content: policy.policy_content
      });
    }
  }, [policy, policySlug]);

  if (loading) {
    return <div>Loading policy data...</div>;
  }

  return (
    <AdminDashboardLayout>
        <Head>
        <title>Cureka | Privacy Policy</title>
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
              path: "/admin/privacy-policy",
              label: policyName,
            },
          ]}
        />
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.title}>{policyName}</p>
          </div>
          <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
            <Form.Group controlId="policy_name">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                name="policy_name"
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.policy_name || ''}
                isInvalid={formik.touched.policy_name && !!formik.errors.policy_name}
              />
              <Form.Control.Feedback type="invalid">
                {formik.errors.policy_name}
              </Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="policy_content">
              <Form.Label>Privacy & Policy</Form.Label>
              <Form.Label>{policyName}</Form.Label>
              <RichtextEditor
                key={policy?.updated_at} // Force re-render when content changes
                value={formik.values.policy_content || ''}
                onChange={(value) => formik.setFieldValue("policy_content", value)}
              />
              {formik.errors.policy_content && formik.touched.policy_content && (
                <Form.Text className={styles.errorText} muted>
                  {formik.errors.policy_content}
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
    </AdminDashboardLayout>
  );
};

export default PrivacyPolicyPage;