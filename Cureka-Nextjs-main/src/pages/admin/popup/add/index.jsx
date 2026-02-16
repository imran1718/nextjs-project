"Use Client";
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
// import MultiSelect from "react-multi-select-component";
import dynamic from "next/dynamic";
import Head from "next/head";
import { uploadImage } from "../../../../services/file-upload";
// import { Link, useNavigate } from "react-router-dom";
import { useRouter } from "next/router";
import Link from "next/link";
import { env } from "../../../../config/env.config";
import { FixedSizeList as List } from "react-window";
import AdminDashboardLayout from "../../../../layouts/AdminDashboardLayout";

// const MultiSelect = dynamic(() => import("react-multi-select-component"), {
//   ssr: false,
// });

const AdminCreatePopupPage = () => {
  const { productOptions, concerns, brands } = useSelector(
    (state) => state.admin
  );
  const { nestedCategories } = useSelector((state) => state.customer);
  const [previewImage, setPreviewImage] = useState(null);
  const [image, setImage] = useState("");
  const [name, setName] = useState("");
  const [imageLink, setImageLink] = useState("");
  const [count, setCount] = useState();
  const [timeLag, setTimeSlag] = useState();
  const [status, setStatus] = useState();
  const [activecouponeList, setActiveCouponeList] = useState([]);
  const [couponsList, setCouponList] = useState({});
  const [page, setPage] = useState();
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
  useEffect(() => {
    dispatch(fetchNestedCategories());
    dispatch(fetchConcerns());
    dispatch(fetchProductsOptions());
    dispatch(fetchBrands());
    const fetchDataActiveCoupons = async () => {
      try {
        const response = await axios.get(
          `${env.REACT_SERVER_BASE_URL}/api/v1/coupons/active`
        );
        console.log(
          "Coupons API URL:",
          `${env.REACT_SERVER_BASE_URL}/api/v1/coupons/active`
        );
        console.log(response.data, "response");
        setActiveCouponeList(response.data.results);
      } catch (error) {
        console.error("Error fetching data:", error);
        // Handle error state or notify user
      }
    };
    fetchDataActiveCoupons();
  }, [dispatch]);
  //get couponlist

  // const activeCouponsOptions = (opt) => {
  //   return opt.map((dataObject) => ({
  //     value: dataObject.id,
  //     label: dataObject.coupon_code,
  //   }));
  // };

  const activeCouponsOptions = (opt) => {
    if (!Array.isArray(opt)) return [];
    return opt.map((dataObject) => ({
      value: dataObject._id,
      label: dataObject.coupon_code,
    }));
  };

  const couponOptions = useMemo(() => {
    return activeCouponsOptions(activecouponeList);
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

  //concerns
  // const parseOptions = (opt) => {
  //   return opt.map((dataObject) => ({
  //     value: dataObject.id,
  //     label: dataObject.name,
  //   }));
  // };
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

  //brand
  const parseBrandOptions = (opt) => {
  if (!opt) return [];
  const arr = Array.isArray(opt) ? opt : opt.data;
  if (!Array.isArray(arr)) return [];
  return arr.map((dataObject) => ({
    value: dataObject._id,
    label: dataObject.name || "Unnamed Brand",
  }));
};

  const optionBrand = useMemo(() => {
    return parseBrandOptions(brands);
  }, [brands]);

  //product list
  const maskProductOptions = (opt) => {
    if (!Array.isArray(opt)) return [];
    return opt.map((dataObject) => ({
      value: dataObject.product_id,
      label: dataObject.vendor_article_name || "",
    }));
  };

  //product list
  const options = useMemo(() => {
    return maskProductOptions(productOptions);
  }, [productOptions]);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState(new Set());
  const [filteredOptions, setFilteredOptions] = useState(options);

  useEffect(() => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase();
    setFilteredOptions(
      options.filter((option) =>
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
  const handleTimeLag = (event) => {
    setTimeSlag(event.target.value);
  };
  const handleStatus = (event) => {
    setStatus(event.target.value);
  };
  const handlePage = (event) => {
    setPage(event.target.value);
  };
  // on change products
  const onChangeCoupons = (event) => {
    const data = activecouponeList.find(
      (item) => item._id == event.target.value
    );
    setCouponData(data && data.coupon_code);
    setCouponList(event.target.value);
  };

  // on change products
  const onChangeProducts = (newSelected) => {
    const data = newSelected.map((obj) => obj.value);
    const idsString = data.join(",");
    setProductData(idsString);
    setProductsList(newSelected);
  };
  //on change categories
  const onChangeCategory = (newSelected) => {
    const data = newSelected.map((obj) => obj.value);
    const idsString = data.join(",");
    setCategoryData(idsString);
    setCategoryList(newSelected);
  };
  // on change concerns
  const onChangeConcerns = (newSelected) => {
    const data = newSelected.map((obj) => obj.value);
    const idsString = data.join(",");
    setConcernsData(idsString);
    setConcernsList(newSelected);
  };
  // on Brand change
  const onChangebrand = (newSelected) => {
    const data = newSelected.map((obj) => obj.value);
    const idsString = data.join(",");
    setBrandData(idsString);
    setBrandList(newSelected);
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    let formData = {};
    let fileUrl = "";
    const uploadData = await uploadImage(
      image,
      "ratingAndReviews",
      (uploadProgress) => {
        console.log({ uploadProgress });
      }
    );
    fileUrl = uploadData.fileUrl;
    console.log(fileUrl, "fileUrl");
    formData = {
      name: name,
      image: fileUrl,
      link: imageLink,
      coupon_code: couponData,
      // product_id: productData
      product_id: Array.from(selectedProducts).join(","),
      // category: categoryData,
      category: Number(categoryData),
      brand: brandData,
      concern: concernsData,
      time_lag: timeLag,
      count_down: count,
      page_type: page,
      created_by: adminEmail,
      status: status,
    };
    console.log(formData, "formData");
    // return;ratingAndReviews
    try {
      const token = localStorage.getItem("adminToken");
      const response = await axios.post(
        `${env.REACT_SERVER_BASE_URL}/api/v1/popup`,
        formData, 
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );
      let data = response.data;
      if (data) {
        toast.success("Popup Created Successfully");
      }
      router.push(pagePaths.adminPopupManagement);
    } catch (error) {
      // console.error('Popup error:', error);
      // toast.error('Something went to wrong');
      const edata = error.response.data;
      toast.error(edata && edata.error);
    }
  };
  // console.log(previewImage, 'previewImage')
  console.log(categoryOptions, categoryList);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Add Popup</title>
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
              path: "/admin/popup/add",
              label: "Add Popup",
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
                  unoptimized // ✅ required if previewImage is from file upload (blob/base64)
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
                  <option value="selectValue">Select </option>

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
                {categoryOptions?.length > 0 && (
                  <MultiSelect
                    value={categoryList}
                    options={categoryOptions}
                    onChange={onChangeCategory}
                  />
                )}
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="concerns">Concerns</Form.Label>
                {concernOptions?.length > 0 && (
                  <MultiSelect
                    value={concernsList}
                    options={concernOptions}
                    onChange={onChangeConcerns}
                  />
                )}
              </Form.Group>
              <Form.Group>
                <Form.Label htmlFor="concerns">Brands</Form.Label>
                {optionBrand?.length > 0 && (
                  <MultiSelect
                    value={brandList}
                    options={optionBrand}
                    onChange={onChangebrand}
                  />
                )}
              </Form.Group>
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
                  <option value="Home ">Home Page</option>
                  <option value="Cart">Cart Page</option>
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

export default AdminCreatePopupPage;
