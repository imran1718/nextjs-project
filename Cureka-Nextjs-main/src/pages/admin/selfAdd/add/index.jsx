import { useFormik } from "formik";
import _ from "lodash";
import { useEffect, useMemo, useRef, useState } from "react";
import Button from "react-bootstrap/Button";
import Form from "react-bootstrap/Form";
import { MultiSelect } from "react-multi-select-component";
import { useDispatch, useSelector } from "react-redux";
// import { useNavigate, useParams } from "react-router-dom";
import { useRouter } from "next/router";
import Head from "next/head";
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
import { initialValues, validationSchema } from "../../../../utils/helpers/selfaddHelper";
import styles from "./styles.module.css";
import { FixedSizeList as List } from "react-window";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";

const AdminCreateSelfAddPage = ({ isEditPage, id }) => {
  useEffect(() => {
    console.log({
      AdminDashboardLayout,
      AdminBreadcrumbs,
      Card,
    });
  }, []);
  const formikRef = useRef();
  const dispatch = useDispatch();
  const router = useRouter();
  // const { id } = router.query;
  const {
    curatedAdds: { YOURSELF },
    productOptions,
  } = useSelector((state) => state.admin);
  const { adminEmail } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const [productsList, setProductsList] = useState([]);

  useEffect(() => {
    dispatch(fetchProductsOptions());
  }, [dispatch]);

  useEffect(() => {
    if (YOURSELF?.length) {
      dispatch(fetchCuratedAdds());
    }
  }, [YOURSELF?.length, dispatch]);

  const maskProductOptions = (opt) => {
    return opt.map((dataObject) => ({
      value: dataObject.product_id,
      label: dataObject.vendor_article_name,
    }));
  };

  const options = useMemo(() => {
    return maskProductOptions(productOptions);
  }, [productOptions]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState(new Set());
  const [filteredOptions, setFilteredOptions] = useState(options);

  useEffect(() => {
    const lowerCaseSearchTerm = searchTerm?.toLowerCase() || "";
    setFilteredOptions(
      (options || []).filter((option) =>
        (option?.label || "").toLowerCase().includes(lowerCaseSearchTerm)
      )
    );
  }, [searchTerm, options]);

  // const handleProductChange = (option) => {
  //   setSelectedProducts(prev => {
  //     const updated = new Set(prev);
  //     updated.has(option.value) ? updated.delete(option.value) : updated.add(option.value);
  //     return updated;
  //   });
  // };
  const handleProductChange = (option) => {
    setSelectedProducts((prev) => {
      const updated = new Set(prev);
      updated.has(option.value)
        ? updated.delete(option.value)
        : updated.add(option.value);

      // Convert Set to array and then to a string for Formik
      const parsedProductList = Array.from(updated).toString();

      // Set the field value in Formik
      formik.setFieldValue("products", parsedProductList);

      return updated; // Return the updated Set
    });
  };

  const onChangeProducts = (newSelected) => {
    setProductsList(newSelected);
    const parsedProductList = _.toString(_.map(newSelected, "value"));
    formik.setFieldValue("products", parsedProductList);
  };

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
        if (isEditPage) {
          dispatch(
            updateCuratedAdd(
              id,
              {
                ...values,
                image: fileUrl,
                updated_by: adminEmail,
              },
              () => {
                setLoading(false);
                router.push("/admin/selfAdd");
              }
            )
          );
        } else {
          dispatch(
            createCuratedAdd(
              {
                ...values,
                image: fileUrl,
              },
              () => {
                setLoading(false);
                router.push("/admin/selfAdd");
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

  useEffect(() => {
    const formik = formikRef.current || {};
    if (isEditPage && YOURSELF.length && id && formik.setValues) {
      const selfAdd = YOURSELF.find((item) => item._id === id);
      if (!selfAdd) {
        router.push("/admin/selfAdd");
      }
      // formik.setValues(selfAdd || {});
      formik.setValues({
        url: selfAdd?.link || selfAdd?.url || "",
        products: selfAdd?.products || "",
        status: selfAdd?.is_active ? "Active" : "Inactive",
        image: selfAdd?.image || "",
      });
      setPreviewImage(selfAdd?.image);
      if (Array.isArray(selfAdd.products)) {
        // Extract product_id if objects
        const idsArray = selfAdd.products.map((p) =>
          typeof p === "object" ? parseInt(p.product_id, 10) : parseInt(p, 10)
        );

        const maskedProducts = options.filter((opt) =>
          idsArray.includes(opt.value)
        );

        setProductsList(maskedProducts);
        setSelectedProducts(new Set(maskedProducts.map((opt) => opt.value)));
        formik.setFieldValue("products", idsArray.join(",")); // store as string
      }
    }
  }, [isEditPage, YOURSELF, id, router]);

  const loadProductData = (filterProductIds) => {
    const idsArray = filterProductIds.split(",").map((id) => parseInt(id, 10)); // Convert string to array of integers

    const filteredProducts = options.filter((product) =>
      idsArray.includes(product.value)
    );
    const proData = new Set(
      filteredProducts.map((dataObject) => dataObject.value)
    );
    setSelectedProducts(proData);
  };

  return (
    <AdminDashboardLayout>
      <Head>
        <title>{isEditPage ? "Cureka | Edit Self Add" : "Cureka | Create Self Add"}</title>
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
              path: "/admin/selfAdd",
              label: "Self Add Management",
            },
            {
              path: "/admin/selfAdd/add",
              label: isEditPage ? "Edit Self" : "Create Self Add",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Self Add Details</p>
            </div>
            <Form onSubmit={formik.handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label>
                  Self Add URL <span className="text-danger">*</span>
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
                  Self Add Image<span className="text-danger">*</span>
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
                  style={{
                    maxHeight: "100%",
                    objectFit: "cover",
                  }}
                  unoptimized // ✅ keep if previewImage is blob/base64 (from file upload)
                />
              )}
              {/* <Form.Group>
              <Form.Label htmlFor="concerns">Products<span className="text-danger">*</span></Form.Label>
              {options?.length > 0 && <MultiSelect
                value={productsList}
                options={options}
                onChange={onChangeProducts}
              />}
            </Form.Group> */}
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
                        onClick={() => handleProductChange(option)}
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

export default AdminCreateSelfAddPage;
