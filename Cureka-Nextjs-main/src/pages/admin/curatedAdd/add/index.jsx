import { useFormik } from "formik";
import _ from "lodash";
import { useEffect, useMemo, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Head from "next/head";
import { FixedSizeList as List } from "react-window";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import {
  createCuratedAdd,
  fetchCuratedAdds,
  fetchProductsOptions,
  updateCuratedAdd,
} from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import { uploadImage } from "../../../../services/file-upload";
import { status } from "../../../../utils/constants/common.constants";
import { initialValues, validationSchema } from "../../../../utils/helpers/curatedaddHelper";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";

const AdminCreateCuratedAddPage = ({ isEditPage }) => {
  const formikRef = useRef();
  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = router.query;

  const {
    curatedAdds: { CURATED },
    productOptions,
  } = useSelector((state) => state.admin);
  const { adminEmail } = useSelector((state) => state.auth);

  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOptions, setFilteredOptions] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState(new Set());

  useEffect(() => {
    dispatch(fetchProductsOptions());
  }, [dispatch]);

  useEffect(() => {
    if (!CURATED?.length) {
      dispatch(fetchCuratedAdds());
    }
  }, [CURATED?.length, dispatch]);

  const maskProductOptions = (opt) => {
    return opt.map((dataObject) => ({
      value: dataObject.product_id,
      label: dataObject.vendor_article_name,
    }));
  };

  const options = useMemo(
    () => maskProductOptions(productOptions),
    [productOptions]
  );

  // Filter options by search term
  useEffect(() => {
    const lowerSearch = searchTerm.toLowerCase();
    const filtered = options.filter((opt) =>
      (opt.label || "").toLowerCase().includes(lowerSearch)
    );
    setFilteredOptions(filtered);
  }, [searchTerm, options]);

  // Sync with Formik
  useEffect(() => {
    const selectedArray = Array.from(selectedProducts)
      .map((value) => options.find((opt) => opt.value === value))
      .filter(Boolean);
    formik.setFieldValue("products", _.toString(_.map(selectedArray, "value")));
  }, [selectedProducts]);

  const formik = useFormik({
    initialValues: initialValues,
    validationSchema: validationSchema,
    onSubmit: async (values) => {
      let fileUrl = "";
      if (typeof values.image === "string") {
        fileUrl = values.image;
      } else {
        const uploadData = await uploadImage(
          values.image,
          "ratingAndReviews",
          (uploadProgress) => {
            console.log({ uploadProgress });
          }
        );
        fileUrl = uploadData.fileUrl;
      }

      if (fileUrl) {
        setLoading(true);
        const payload = {
          ...values,
          image: fileUrl,
        };
        if (isEditPage) {
          dispatch(
            updateCuratedAdd(id, { ...payload, updated_by: adminEmail },
              async () => {
                setLoading(false);
                await dispatch(fetchCuratedAdds());
                router.push("/admin/curatedAdd");
              })
          );
        } else {
          dispatch(
            createCuratedAdd(
              payload,
              () => {
                setLoading(false);
                dispatch(fetchCuratedAdds());
                router.push("/admin/curatedAdd");
              })
          );
        }
      }
    },
  });

  useEffect(() => {
    formikRef.current = formik;
  }, [formik]);

  useEffect(() => {
    if (isEditPage && CURATED.length && id) {
      const curatedAdd = CURATED.find((item) => String(item._id) === String(id));
      if (!curatedAdd) {
        router.push("/admin/curatedAdd");
        return;
      }

      // Normalize fields for Formik
      const normalizedValues = {
        ...curatedAdd,
        url: curatedAdd.url || curatedAdd.link || "",
        // status: curatedAdd.status || (curatedAdd.is_active ? "Active" : "Inactive"),
        status: curatedAdd.is_active ? "Active" : "Inactive",
        products: curatedAdd.products || "", // string of product IDs
        image: curatedAdd.image || "",
      };

      formik.setValues(normalizedValues);
      setPreviewImage(normalizedValues.image);

      // Map products string to Set
      if (normalizedValues.products) {
        const productIds = normalizedValues.products.map(p => p.product_id.toString());
        setSelectedProducts(new Set(productIds));

      }
      if (Array.isArray(curatedAdd.products)) {
        // Extract product_id if objects
        const idsArray = curatedAdd.products.map((p) =>
          typeof p === "object" ? parseInt(p.product_id, 10) : parseInt(p, 10)
        );

        const maskedProducts = options.filter((opt) =>
          idsArray.includes(opt.value)
        );

        setSelectedProducts(new Set(maskedProducts.map((opt) => opt.value)));
        formik.setFieldValue("products", idsArray.join(",")); // store as string
      }
    }
  }, [isEditPage, CURATED, id, router]);


  const handleProductToggle = (option) => {
    const newSet = new Set(selectedProducts);
    if (newSet.has(option.value)) {
      newSet.delete(option.value);
    } else {
      newSet.add(option.value);
    }
    setSelectedProducts(newSet);
  };

  return (
    <AdminDashboardLayout>
      <Head>
        {/* <title>Create curated Add</title> */}
        <title>{isEditPage ? "Cureka | Edit Curated Add" : "Cureka | Create Curated Add"}</title>
        <meta
          name="description"
          content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts."
        />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta
          property="og:description"
          content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts."
        />
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />
      </Head>
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            {
              path: "/admin/curatedAdd",
              label: "Curated Add Management",
            },
            {
              path: "/admin/curatedAdd/add",
              label: isEditPage ? "Edit Curated" : "Create Curated Add",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>{isEditPage ? "Edit Curated Add" : "Create Curated Add"}</p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label>
                  Curated Add URL <span className="text-danger">*</span>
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
                )}
              </Form.Group>

              <Form.Group>
                <Form.Label>
                  Curated Add Image<span className="text-danger">*</span>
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

              {previewImage && (
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={200}
                  height={200}
                  style={{ objectFit: "cover", marginBottom: "10px" }}
                  unoptimized // ✅ for blob/file previews
                />
              )}

              <Form.Group>
                <Form.Label htmlFor="concerns">
                  Products<span className="text-danger">*</span>
                </Form.Label>

                <Form.Control
                  type="text"
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Products..."
                  style={{ marginBottom: "20px" }}
                />

                <div
                  style={{
                    maxHeight: 120,
                    overflowY: "auto",
                    border: "1px solid #eee",
                    borderRadius: 4,
                  }}
                >
                  {(filteredOptions || []).map((option) => {
                    const isSelected = selectedProducts.has(option.value);
                    return (
                      <div
                        key={option.value}
                        style={{
                          backgroundColor: isSelected ? "#bde4ff" : "white",
                          cursor: "pointer",
                          padding: "5px 8px",
                        }}
                        onClick={() => handleProductToggle(option)}
                      >
                        {option.label}
                      </div>
                    );
                  })}
                </div>

                {selectedProducts.size > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <strong>Selected Products:</strong>
                    <ul>
                      {Array.from(selectedProducts).map((value) => (
                        <li key={value}>
                          {options.find((o) => o.value === value)?.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Form.Group>

              <Form.Group>
                <Form.Label>
                  Status <span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  id="status"
                  name="status"
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  value={formik.values.status}
                >
                  {Object.entries(status).map(([key, value]) => (
                    <option key={key} value={value}>
                      {value}
                    </option>
                  ))}
                </Form.Select>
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

export default AdminCreateCuratedAddPage;
