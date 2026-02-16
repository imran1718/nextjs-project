"use client";
import { useFormik } from "formik";
import { useEffect, useRef } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import Card from "../../../components/Card";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { addPolicy, fetchPolicy } from "../../../redux/action";
import { pagePaths } from "../../../routes/constant";
import dynamic from "next/dynamic";
import Head from "next/head";
import { initialValues, validationSchema } from "../../../utils/helpers/cancelrefundHelper";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RichtextEditor = dynamic(
  () => import("../../../components/RichtextEditor"),
  { 
    ssr: false,
    loading: () => <p>Loading editor...</p>
  }
);

const PrivacyPolicyPage = ({
  policyName = "cancellation-refund",
  policySlug = "cancellation-refund",
}) => {
  const formikRef = useRef();
  const { policy } = useSelector((state) => state.admin);
  const dispatch = useDispatch();

  console.log({ policy });

  useEffect(() => {
    if (policySlug) {
      dispatch(fetchPolicy(policySlug));
    }
  }, [dispatch, policySlug]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      dispatch(
        addPolicy(
          {
            ...values,
            policy_slug: policySlug,
          },
          () => {
            setSubmitting(false);
          }
        )
      );
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    const formik = formikRef.current || {};
    if (policy?.policy_name && formik) {
      formik.setFieldValue("policy_name", policy?.policy_name);
      formik.setFieldValue("policy_content", policy?.policy_content);
    }
  }, [policy?.policy_content, policy?.policy_name]);

  return (
    <AdminDashboardLayout>
        <Head>
        <title>Cureka | cancellation-refund</title>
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
            path: "/admin/cancellation-refund",
            label: policyName,
          },
        ]}
      />
      <Card className={styles.card}>
        <div className={styles.cardHeader}>
          <p className={styles.title}>{policyName}</p>
        </div>
        <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
          <Form.Group>
            <Form.Label>Title</Form.Label>
            <Form.Control
              type="text"
              id="policy_name"
              name="policy_name"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.policy_name}
            />
            {formik.errors.policy_name && formik.touched.policy_name && (
              <Form.Text className={styles.errorText} muted>
                {formik.errors.policy_name}
              </Form.Text>
            )}
          </Form.Group>
          <Form.Group>
            {/* <Form.Label>{policyName}</Form.Label> */}
            <Form.Group>
              <Form.Label>{policyName}</Form.Label>
              <RichtextEditor
                id="policy_content"
                value={formik.values.policy_content || ""}
                onChange={(value) => {
                  console.log("RichtextEditor Value:", value); // Debugging
                  formik.setFieldValue("policy_content", value);
                  formik.setTouched({
                    ...formik.touched,
                    policy_content: true,
                  });
                }}
              />
              {formik.errors.policy_content &&
                formik.touched.policy_content && (
                  <Form.Text className={styles.errorText} muted>
                    {formik.errors.policy_content}
                  </Form.Text>
                )}
            </Form.Group>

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