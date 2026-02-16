'use client';
import { useFormik } from "formik";
import { useEffect, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { MultiSelect } from "react-multi-select-component";
import { useDispatch } from "react-redux";
import { useRouter } from "next/router";
import * as XLSX from 'xlsx';
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { productReport } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { exportExcel } from "../../../../utils/constants/common.constants";
// import { initialValues, validationSchema } from "./helper";
import styles from "../styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
 import Head from "next/head";

 import * as Yup from "yup";
 
  const validationSchema = Yup.object().shape({
   // list: Yup.string().required("List is required"),
 });
 
  const initialValues = {
   list: "",
 };
 
const AdminReportExcel = ({ isEditPage }) => {
  const formikRef = useRef();
  const router = useRouter();
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(false);
  const [concernsList, setConcernsList] = useState([]);

  const onChangeConcerns = (newSelected) => {
    setConcernsList(newSelected);
  };

  const handleDownloadExcel = (res) => {
    console.log(res)
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(res.data.data);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
    XLSX.writeFile(workbook, 'products.xlsx');
  };

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,

    onSubmit: async (values) => {
      let valuesArray = []
      if (concernsList?.length > 0) {
        valuesArray = concernsList?.map(item => item.value);
      }
      console.log(valuesArray, 'mohan')

      dispatch(
        productReport(
          {
            list: valuesArray,
          },
          (response) => {
            setLoading(false);
            handleDownloadExcel(response);
          },
        ),
      );
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  return (
    <AdminDashboardLayout>
      <Head>
          <title>Cureka | Products Management</title>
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
            path: "/admin/products",
            label: "Products Management",
          },
        ]}
      />
      <div>
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.title}>Report excel</p>
          </div>
          <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
            <Form.Group>
              <Form.Label htmlFor="concerns">Please select columns to download csv</Form.Label>
              {exportExcel?.length > 0 && <MultiSelect
                value={concernsList}
                options={exportExcel}
                onChange={onChangeConcerns}
              />}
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

export default AdminReportExcel;