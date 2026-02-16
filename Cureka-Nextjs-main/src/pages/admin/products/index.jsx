import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
// import { Link, useNavigate } from "react-router-dom";
import Link from "next/link";
import { useRouter } from "next/router";
import * as XLSX from 'xlsx';
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import ReplayButton from "../../../components/ReplayButton";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteProducts, fetchProductsAdmin } from "../../../redux/action";
import { setProductsList } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import lazyLoadable from "../../../routes/lazyLoadable";
import styles from "./styles.module.css";
import Head from "next/head";
import dynamic from "next/dynamic";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const ProductManagementPage = () => {
  const { productsList } = useSelector((state) => state.admin);
  const [productToDelete, setToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
console.log(productsList,'productsList')
  // const navigate = useNavigate();
  const router = useRouter();

  const dispatch = useDispatch();

  const onDeleteButtonClicked = (brand) => {
    setToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (productToDelete?._id && productsList?.length) {
      dispatch(
        deleteProducts(productToDelete._id, () => {
          const updatedList = productsList?.filter((item) => item._id !== productToDelete._id);
          dispatch(setProductsList(updatedList || []));
          setToDelete(null);
        }),
      );
    }
  };

  // const onEdit = useCallback(
  //   (id, replay = 'edit') => {
  //     if (replay === 'faq') {
  //       router.push(pagePaths.adminCreateProductSize.replace(":id", id));
  //       return
  //     }
  //     router.push(pagePaths.adminCreateProductEdit.replace(":id", id));
  //   },
  //   [router],
  // );

  const onEdit = useCallback(
  (id, replay = "edit") => {
    if (!id) return; // safeguard

    if (replay === "faq") {
      router.push(`/admin/products/productsize/add/${id}`);
    } else {
      router.push(`/admin/products/edit/${id}`);
    }
  },
  [router]
);



  const closeDeleteConfirmModal = () => {
    setToDelete(null);
  };

  useEffect(() => {
    dispatch(fetchProductsAdmin());
  }, [dispatch]);
  const rolesPermission = userRoles.filter(item => item.name == "Products Management")

  const columns = useMemo(
    () => [
      {
        Header: "Id",
        accessor: "product_id",
      },
      {
        Header: "SKU",
        accessor: "sku_code",
      },
      {
        Header: "Name",
        accessor: "name",
        Cell: ({ cell }) => {
          return <span className={styles.titleColumn}>{cell.row.original.name}</span>;
        },
      },
      {
        Header: "Status",
        accessor: "status",
      },
      {
        Header: "Actions",
        accessor: "Actions",
        Cell: ({ cell }) => {
          return (
            <div>
              {isAdminStatus == 1 ? (
                <div>
                  <EditButton onClick={() => onEdit(cell.row.original.product_id)} />
                  <ReplayButton onClick={() => onEdit(cell.row.original._id, 'faq')} />
                  <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                </div>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original.product_id)} />}
                      {role.isUpdate == 1 && <ReplayButton onClick={() => onEdit(cell.row.original._id, 'faq')} />}
                      {role.isDelete == 1 && <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />}
                    </div>
                  ))}
                </>
              )}
            </div>
          );
        },
      },
    ],
    [onEdit],
  );

  // const filteredBrands = useMemo(() => {
  //   if (!productsList) return [];

  //   if (!searchTerm) {
  //     return productsList.map(item => ({
  //       image: item?.front_image || "",
  //       name: item?.vendor_article_name || "",
  //       ...item,
  //     }));
  //   }

  //   return productsList
  //     .filter(item => {
  //       const searchTermLower = searchTerm.toLowerCase();
  //       // Normalize `sku_code` for consistent comparison
  //       const normalizedSku = item.sku_code ? item.sku_code.toLowerCase() : "";
  //       return (
  //         (item.vendor_article_name && item.vendor_article_name.toLowerCase().includes(searchTermLower)) ||
  //         (item.product_id && item.product_id.toString().includes(searchTermLower)) ||
  //         (normalizedSku.includes(searchTermLower))
  //       );
  //     })
  //     .map(item => ({
  //       image: item.front_image || "",
  //       name: item.vendor_article_name || "",
  //       ...item,
  //     }));
  // }, [productsList, searchTerm]);
  const filteredBrands = useMemo(() => {
  if (!productsList) return [];

  // If no search term, return full list
  if (!searchTerm) {
    return productsList.map(item => ({
      image: item?.front_image || "",
      name: item?.vendor_article_name || "",
      ...item,
    }));
  }

  const searchTermLower = searchTerm.toLowerCase();

  return productsList
    .filter(item => {
      const name = item.vendor_article_name?.toLowerCase() || "";
      const sku = item.sku_code ? String(item.sku_code).toLowerCase() : "";
      const id = item.product_id ? String(item.product_id).toLowerCase() : "";

      // Match if search term appears anywhere in name, sku, or id
      return (
        name.includes(searchTermLower) ||
        sku.includes(searchTermLower) ||
        id.includes(searchTermLower)
      );
    })
    .map(item => ({
      image: item.front_image || "",
      name: item.vendor_article_name || "",
      ...item,
    }));
}, [productsList, searchTerm]);


  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(filteredBrands); // Use filteredBrands here
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
      XLSX.writeFile(workbook, 'products.xlsx');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
    }
  };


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
      <ConfirmationModel
        showModal={!!productToDelete}
        ctaTitle={"Delete"}
        label={"Delete Confirmation"}
        message={`Are you sure you want to delete the brand ${productToDelete?.name}`}
        hideModal={closeDeleteConfirmModal}
        confirmModal={onDeleteConfirmed}
      />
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
              <p className={styles.title}>Products Management</p>
            </div>
            <div className="d-flex">
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
              <div className="ml-auto">
                <Button className={styles.addButton} onClick={exportToExcel}>Export to Excel</Button>
                <Link href="/admin/products/report-excel">
                  <Button className={styles.addButton}>Report Excel</Button>
                </Link>
                {/* {isAdminStatus == 1 ? (
                  <Link to={pagePaths.adminCreateProducts}>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Product
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Button className={styles.addButton} onClick={exportToExcel}>Export to Excel</Button>
                    <Link to={pagePaths.adminReportExcel}>
                      <Button className={styles.addButton}>Report Excel</Button>
                    </Link>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&

                          <Link to={pagePaths.adminCreateProducts}>
                            <Button className={''}>
                              <MdAdd /> Add Product
                            </Button>
                          </Link>
                        }
                      </div>
                    ))}
                  </>
                )} */}
                <Button asChild className={styles.addButton}>
                  <Link style={{ color: "white" }} href="/admin/products/add" >
                    <MdAdd /> Add Product
                  </Link>
                </Button>
              </div>
            </div>

            {filteredBrands.length ? (
              <RTable columns={columns} data={filteredBrands} />
            ) : (
              <p className={styles.noRecordFoundMessage}>Loading products, please wait...</p>
            )}
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
};

export default ProductManagementPage;
