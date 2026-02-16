import { useEffect, useMemo, useState } from "react";
import Form from "react-bootstrap/Form";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { pagePaths } from "../../../../routes/constant";
import styles from "./styles.module.scss";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import {
  fetchNestedCategories,
  fetchConcerns,
  fetchProductsOptions,
  fetchBrands,
} from "../../../../redux/action";
import toast from "react-hot-toast";
import Button from "react-bootstrap/Button";
import { MultiSelect } from "react-multi-select-component";
import { uploadImage } from "../../../../services/file-upload";
// import { Link, useNavigate, useParams } from "react-router-dom";
import { useRouter } from "next/router";
import { env } from "../../../../config/env.config";
import { FixedSizeList as List } from "react-window";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import api from "@/utils/api.utils";
import Head from "next/head";

const AdminEditPopupPage = () => {
  const { productOptions, concerns, brands } = useSelector(
    (state) => state.admin
  );
  const { nestedCategories } = useSelector((state) => state.customer);
  const [previewImage, setPreviewImage] = useState(null);
  const [image, setImage] = useState("");
  const [editImage, SetEditImage] = useState("");
  const [name, setName] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [couponValu, setCouponValue] = useState("");
  const [count, setCount] = useState();
  const [timeLag, setTimeLag] = useState();
  const [status, setStatus] = useState();
  const [activecouponeList, setActiveCouponeList] = useState([]);
  const [couponsList, setCouponList] = useState({});
  const [page, setPage] = useState("");
  const [categoryList, setCategoryList] = useState([]);
  const [concernsList, setConcernsList] = useState([]);
  const [productsList, setProductsList] = useState([]);
  const [brandList, setBrandList] = useState([]);
  const [couponData, setCouponData] = useState();
  const [categoryData, setCategoryData] = useState();
  const [concernsData, setConcernsData] = useState();
  const [productData, setProductData] = useState();
  const [brandData, setBrandData] = useState();
  const { isLoggedIn, adminEmail } = useSelector((state) => state.auth);
  // const navigate = useNavigate();
  const router = useRouter();
  const dispatch = useDispatch();
  const { id } = router.query;

  // Function to load product data from a comma-separated string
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
  //get couponlist

  const activeCouponsOptions = (opt) => {
    if (!Array.isArray(opt)) return [];
    return opt.map((dataObject) => ({
      value: dataObject._id,
      label: dataObject.coupon_code,
    }));
  };

  // const couponOptions = useMemo(() => {
  //   const filterCoupons = couponValu;
  //   const filteredCoupons = activecouponeList.find(
  //     (coupon) => coupon.coupon_code == filterCoupons
  //   );
  //   setCouponList(filteredCoupons && filteredCoupons.id);
  //   return activeCouponsOptions(activecouponeList);
  // }, [activecouponeList]);

  const couponOptions = useMemo(() => {
    return activecouponeList.map((dataObject) => ({
      value: dataObject._id,
      label: dataObject.coupon_code,
    }));
  }, [activecouponeList]);

  //categories
  const categoriesOptions = (opt) => {
    if (!Array.isArray(opt)) return [];
    return opt.map((dataObject) => ({
      value: dataObject._id,
      label: dataObject.category_name || "Unnamed Category",
    }));
  };

  const categoryOptions = useMemo(() => {
    return categoriesOptions(nestedCategories);
  }, [nestedCategories]);

  //   const categoryOptions = useMemo(() => {
  //   return (nestedCategories || []).map((dataObject) => ({
  //     value: dataObject._id, // must match data
  //     label: dataObject.name,
  //   }));
  // }, [nestedCategories]);

  //concerns
  const parseOptions = (opt) => {
    if (!opt) return [];
    const arr = Array.isArray(opt) ? opt : opt.data;  // handle both
    if (!Array.isArray(arr)) return [];
    return arr.map((dataObject) => ({
      value: dataObject._id,
      label: dataObject.name || "Unnamed Concern",
    }));
  };

  const concernOptions = useMemo(() => {
    return parseOptions(concerns);
  }, [concerns]);

  //   const concernOptions = useMemo(() => {
  //     if (!Array.isArray(concerns)) return [];
  //     return (concerns || []).map((dataObject) => ({
  //     value: dataObject._id,
  //     label: dataObject.name,
  //   }));
  // }, [concerns]);

  //brand
  const parseBrandOptions = (opt) => {
    // if (!Array.isArray(opt?.data)) return [];
    const data = Array.isArray(opt) ? opt : opt?.data || [];
    return data.map((dataObject) => ({
      value: dataObject._id,
      label: dataObject.name || "Unnamed Brand",
    }));
  };

  const optionBrand = useMemo(() => {
    return parseBrandOptions(brands);
  }, [brands]);

  //   const optionBrand = useMemo(() => {
  //     if (!Array.isArray(concerns)) return [];
  //   return (brands || []).map((dataObject) => ({
  //     value: dataObject._id,
  //     label: dataObject.name,
  //   }));
  // }, [brands]);

  //product list
  const maskProductOptions = (opt) => {
    if (!Array.isArray(opt)) return [];
    return opt.map((dataObject) => ({
      value: dataObject.product_id,
      // value: dataObject._id,
      label: dataObject.vendor_article_name || "",
      // coupon_code: dataObject.coupon_code || "",
    }));
  };

  //product list
  const options = useMemo(() => {
    return maskProductOptions(productOptions);
  }, [productOptions]);

  //     const options = useMemo(() => {
  //   return (productOptions || []).map((dataObject) => ({
  //     value: dataObject._id,
  //     label: dataObject.vendor_article_name,
  //   }));
  // }, [productOptions]);

  useEffect(() => {
    // if (!_id) return;
    if (!router.isReady || !id) return;
    // Fetch all options
    dispatch(fetchNestedCategories());
    dispatch(fetchConcerns());
    dispatch(fetchProductsOptions());
    dispatch(fetchBrands());

    // Fetch active coupons
    const fetchDataActiveCoupons = async () => {
      try {
        const token = localStorage.getItem("adminToken");
        const response = await api.get(
          `${env.REACT_SERVER_BASE_URL}/api/v1/coupons/active`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setActiveCouponeList(response.data.results);
      } catch (error) {
        console.error("Error fetching coupons:", error);
      }
    };

    fetchDataActiveCoupons();

    const fetchEditData = async () => {
      try {
        const token = localStorage.getItem("adminToken");
        const response = await api.get(
          `${env.REACT_SERVER_BASE_URL}/api/v1/popup/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        console.log("API Response:", response.data);
        const result = response?.data?.results;
        console.log("Popup API Response:", result);

        if (!result) return;

        setPreviewImage(result.image);
        setName(result.name);
        setImageLink(result.link);
        setCount(result.count_down);
        setStatus(result.status);
        setPage(result.page_type);
        SetEditImage(result.image);
        setTimeLag(result.time_lag);
        // setCouponData(result.coupon_code);
        setCouponData(result.coupon_id);
        // setCouponValue(result.coupon_code);
        setCouponList(result.coupon_id);

        // Set coupon selection
        const couponOption = couponOptions.find(
          (opt) => opt.label === result.coupon_code
        );
        if (couponOption) {
          setCouponList(couponOption.value);
        }

        // Set category selection
        if (result.category) {
          const categoryIds = Array.isArray(result.category)
            ? result.category
            : typeof result.category === "string"
              ? result.category.split(",")
              : [];

          const selectedCategories = categoryOptions.filter((opt) =>
            categoryIds.includes(opt.value)
          );
          setCategoryList(selectedCategories);
          setCategoryData(result.category);
        }


        // Set concerns selection
        if (result.concern) {
          const concernIds = Array.isArray(result.concern)
            ? result.concern
            : result.concern.split(",");
          const selectedConcerns = concernOptions.filter((opt) =>
            concernIds.includes(opt.value)
          );
          setConcernsList(selectedConcerns);
          setConcernsData(result.concern);
        }

        // Set brand selection
        if (result.brand) {
          const brandIds = Array.isArray(result.brand)
            ? result.brand
            : result.brand.split(",");
          const selectedBrands = optionBrand.filter((opt) =>
            brandIds.includes(opt.value)
          );
          setBrandList(selectedBrands);
          setBrandData(result.brand);
        }

        // Set product selection
        // if (result.product_id) {
        //   // const productIds = result.product_id.split(',').map(id => parseInt(id, 10));
        //   const productIds = Array.isArray(result.product_id)
        //     ? result.product_id
        //     : result.product_id?.toString().split(",");
        //   // const selectedProds = new Set(productIds);
        //   // setSelectedProducts(selectedProds);
        //   setSelectedProducts(new Set(productIds));
        //   setProductData(result.product_id);
        // }

        // Set product selection
        if (result.product_id) {
          const productIds = Array.isArray(result.product_id)
            ? result.product_id.map(String) // ensure all are strings
            : result.product_id.toString().split(",").map((id) => id.trim());

          setSelectedProducts(new Set(productIds)); // store as strings
          setProductData(productIds.join(","));     // keep string for API payload
        }

      } catch (error) {
        console.error("Error fetching popup data:", error);
      }
    };

    fetchEditData();
  }, [router.isReady, id]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState(new Set());
  const [filteredOptions, setFilteredOptions] = useState(options);

  useEffect(() => {
    if (!options || !Array.isArray(options)) return;
    const lowerCaseSearchTerm = (searchTerm || "").toLowerCase();
    setFilteredOptions(
      options.filter(
        (option) =>
          option.label &&
          option.label.toLowerCase().includes(lowerCaseSearchTerm)
      )
    );
  }, [searchTerm, options]);

  const handleProductChange = (option) => {
    setSelectedProducts((prev) => {
      const updated = new Set(prev);
      updated.has(option.value)
        ? updated.delete(option.value)
        : updated.add(option.value);
      return updated;
    });
  };

  // console.log(selectedProducts, 'selectedProducts', Array.from(selectedProducts).join(','))
  const handleName = (event) => {
    setName(event.target.value);
  };
  const handleImageLink = (event) => {
    setImageLink(event.target.value);
  };
  const handleCount = (event) => {
    setCount(event.target.value);
  };
  const handleStatus = (event) => {
    setStatus(event.target.value);
  };
  const handlePage = (event) => {
    setPage(event.target.value);
  };
  const handleTimeLag = (event) => {
    setTimeLag(event.target.value);
  };
  const onChangeCoupons = (event) => {
    const selectedCoupon = couponOptions.find(
      (opt) => opt.value === event.target.value
    );
    setCouponData(selectedCoupon?.label || "");
    setCouponList(event.target.value);
  };
  // console.log(couponsList, 'couponsList')
  // on change products
  const onChangeProducts = (newSelected) => {
    const data = newSelected.map((obj) => obj.value);
    const idsString = data.join(",");
    setProductData(idsString);
    setProductsList(newSelected);
  };

  const onChangeCategory = (selected) => {
    const categoryIds = selected.map((item) => item.value).join(",");
    setCategoryList(selected);
    setCategoryData(categoryIds);
  };

  const onChangeConcerns = (selected) => {
    const concernIds = selected.map((item) => item.value).join(",");
    setConcernsList(selected);
    setConcernsData(concernIds);
  };
  const onChangebrand = (selected) => {
    const brandIds = selected.map((item) => item.value).join(",");
    setBrandList(selected);
    setBrandData(brandIds);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    let formData = {};
    let fileUrl = "";

    const selectedProductIds = Array.from(selectedProducts).map((id) =>
      id.toString()
    );

    const productsToSend = selectedProductIds.join(","); // E.g., "5752,9116"

    const uploadData = await uploadImage(image, "ratingAndReviews", (uploadProgress) => {
      console.log({ uploadProgress });
    });

    fileUrl = uploadData.fileUrl;

    formData = {
      name: name,
      image: fileUrl || previewImage,
      link: imageLink,
      coupon_code: couponData,
      products: productsToSend,      // ✅ Send as comma-separated string
      category: categoryData,
      brand: brandData,
      concern: concernsData,
      time_lag: timeLag,
      count_down: count,
      page_type: page,
      created_by: adminEmail,
      status: status,
    };

    console.log("Submitting formData:", formData);  // ✅ Debug the payload

    try {
      const token = localStorage.getItem("adminToken");

      const response = await axios.put(
        `${env.REACT_SERVER_BASE_URL}/api/v1/popup/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data) {
        toast.success("Popup updated successfully");
      }

      router.push(pagePaths.adminPopupManagement);
    } catch (error) {
      console.error("Popup update error:", error);
      const edata = error.response?.data;
      const message =
        edata?.error ||
        edata?.message ||
        error.message ||
        "Something went wrong";
      toast.error(message);
    }
  };


  useEffect(() => {
    if (!router.isReady) return;
    console.log("Router id param:", router.query.id);
  }, [router.isReady, router.query.id]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Edit Popup</title>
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
              path: "/admin/popup",
              label: "Popup Management",
            },
            {
              path: "/admin/popup/edit/:id",
              label: "Edit Popup",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Popup</p>
            </div>
            <Form onSubmit={handleSubmit} className={styles.formItems}>
              <Form.Group>
                <Form.Label>
                  Popup Name <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  id="name"
                  name="name"
                  value={name}
                  onChange={handleName}
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>
                  Add Image<span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="file"
                  id="image"
                  name="image"
                  accept="image/*"
                  onChange={(event) => {
                    const selectedFile = event.currentTarget.files[0];
                    setImage(selectedFile);
                    if (selectedFile) {
                      const imageUrl = URL.createObjectURL(selectedFile);
                      setPreviewImage(imageUrl);
                    } else {
                      setPreviewImage(null);
                    }
                  }}
                />
              </Form.Group>
              {previewImage && (
                <img
                  src={previewImage}
                  alt="Preview"
                  style={{ maxWidth: "200px", maxHeight: "100%" }}
                />
              )}
              {/* {previewImage && (
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={200}
                  height={200} 
                  style={{ maxHeight: "100%", objectFit: "contain" }}
                  unoptimized // ✅ needed if previewImage is a blob/base64 from file upload
                />
              )} */}
              <Form.Group>
                <Form.Label>
                  Image Link <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  id="imageLink"
                  name="imageLink"
                  value={imageLink}
                  onChange={handleImageLink}
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>
                  Count Down <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={count}
                  onChange={handleCount}
                  required
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>
                  Time Lag <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={timeLag}
                  onChange={handleTimeLag}
                  required
                />
              </Form.Group>
              <Form.Group>
                <Form.Label>
                  Coupons<span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  name="coupon"
                  onChange={onChangeCoupons}
                  value={couponsList}
                >
                  <option value="selectValue">Select Coupon</option>

                  {couponOptions.length > 0 &&
                    couponOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="concerns">Category</Form.Label>
                {/* {categoryOptions?.length > 0 && ( */}
                <MultiSelect
                  value={categoryList}
                  options={categoryOptions}
                  onChange={onChangeCategory}
                  labelledBy="Select Categories"
                />
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="concerns">Concerns</Form.Label>
                {/* {concernOptions?.length > 0 && ( */}
                <MultiSelect
                  value={concernsList}
                  options={concernOptions}
                  onChange={onChangeConcerns}
                  labelledBy="Select Concerns"
                />
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="concerns">Brands</Form.Label>
                {/* {optionBrand?.length > 0 && ( */}
                <MultiSelect
                  value={brandList}
                  options={optionBrand}
                  onChange={onChangebrand}
                />
              </Form.Group>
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
                  {/* {(filteredOptions || []).map((option) => {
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
                  })} */}
                  {(filteredOptions || []).map((option) => {
                    const isSelected = selectedProducts.has(option.value.toString()); // convert to string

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
                          {options.find((o) => o.value == value)?.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Form.Group>

              <Form.Group>
                <Form.Label>
                  Status<span className="text-danger">*</span>
                </Form.Label>
                <Form.Select
                  name="status"
                  onChange={handleStatus}
                  value={status}
                >
                  <option value="">Select Status</option>
                  <option value="Active">Active</option>
                  <option value="In-Active">In-Active</option>
                </Form.Select>
              </Form.Group>
              <Form.Group>
                <Form.Label>
                  Page Type<span className="text-danger">*</span>
                </Form.Label>
                <Form.Select name="page" onChange={handlePage} value={page}>
                  <option value="">Select Page</option>
                  <option value="HOME">Home Page</option>
                  <option value="CART">Cart Page</option>
                </Form.Select>
              </Form.Group>
              <Button
                type="submit"
                className={styles.submitButton}
                variant="primary"
              >
                Submit
              </Button>
            </Form>
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminEditPopupPage;
