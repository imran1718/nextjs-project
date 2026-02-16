import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import * as XLSX from "xlsx";
import dynamic from "next/dynamic";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteBrand, fetchBrands } from "../../../redux/action";
import { setBrands } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";
import { colors } from "@mui/material";

// Next.js dynamic import for lazy loading
const RTable = dynamic(() => import("../../../components/Table/index"), {
  ssr: false,
});

const BrandsManagementPage = () => {
  const { brands } = useSelector((state) => state.admin);
  const [brandToDelete, setBrandToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const router = useRouter();

  const dispatch = useDispatch();

  const onDeleteButtonClicked = (brand) => {
    setBrandToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (brandToDelete?._id && brands?.length) {
      dispatch(
        deleteBrand(brandToDelete._id, () => {
          const updatedBrandList = brands?.filter(
            (item) => item._id !== brandToDelete._id
          );
          dispatch(setBrands(updatedBrandList || []));
          setBrandToDelete(null);
        })
      );
    } else {
      console.error("brandToDelete or _id is missing", brandToDelete);
    }
  };



  const onEdit = useCallback(
    (id) => {
      router.push(`/admin/brands/edit/${id}`);
    },
    [router]
  );

  const closeDeleteConfirmModal = () => {
    setBrandToDelete(null);
  };
  const rolesPermission = userRoles.filter(
    (item) => item.name == "Brands Management"
  );

  const columns = useMemo(
    () => [
      {
        Header: "Id",
        accessor: "id",
      },
      {
        Header: "code",
        accessor: "code",
      },
      {
        Header: "Image",
        accessor: "image",
        Cell: ({ cell }) => {
          return (
            <img
              style={{ height: 50, width: 50 }}
              src={cell.row.original.image}
              alt={cell.row.original.name}
            />
          );
        },
      },
      {
        Header: "Name",
        accessor: "name",
        Cell: ({ cell }) => {
          const name = cell.row.original.name;
          return (
            <a
              className={styles.titleColumn}
              href={`/product-brands/${name}`}
              rel="noopener noreferrer"
            >
              {name}
            </a>
          );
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
                  <EditButton onClick={() => onEdit(cell.row.original._id)} />
                  <DeleteButton
                    type="button"
                    onClick={() => onDeleteButtonClicked(cell.row.original)}
                  />
                </div>
              ) : (
                <>
                  {rolesPermission &&
                    rolesPermission.map((role) => (
                      <div key={role.roleId}>
                        {role.isUpdate == 1 && (
                          <EditButton
                            onClick={() => onEdit(cell.row.original._id)}
                          />
                        )}
                        {role.isDelete == 1 && (
                          <DeleteButton
                            onClick={() =>
                              onDeleteButtonClicked(cell.row.original)
                            }
                          />
                        )}
                      </div>
                    ))}
                </>
              )}
            </div>
          );
        },
      },
    ],
    [onEdit, isAdminStatus, rolesPermission]
  );

  useEffect(() => {
    dispatch(fetchBrands());
  }, [dispatch]);

  const mappedBrands = useMemo(() => {
    const brandList = brands || [];
    if (!searchTerm.trim()) return brandList;

    return brandList.filter(
      (brand) =>
        brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        brand.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [brands, searchTerm]);

  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(mappedBrands);
      XLSX.utils.book_append_sheet(workbook, worksheet, "Brands");
      XLSX.writeFile(workbook, "Brands.xlsx");
    } catch (error) {
      console.error("Error exporting to Excel:", error);
    }
  };

  return (
    <>
      <AdminDashboardLayout>
        <Head>
          <title>Cureka | Brands Management</title>
          <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
          <link rel="icon" href="/fav.png" />
          <meta property="og:type" content="website" />
          <meta property="og:title" content="Cureka" />
          <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
          <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
        </Head>
        <ConfirmationModel
          showModal={!!brandToDelete}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          message={`Are you sure you want to delete the brand ${brandToDelete?.name}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/brands",
                label: "Brands Management",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Brands Management</p>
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
                  <Button className={styles.addButton} onClick={exportToExcel}>
                    Export to Excel
                  </Button>

                  {/* {isAdminStatus == 1 ? (
                      <Link href="/admin/brands/add" passHref>
                          <Button className={styles.addButton}>
                            <MdAdd /> Add Brand
                          </Button>
                      </Link>
                    ) : (
                      <>
                        <Button
                          className={styles.addButton}
                          onClick={exportToExcel}
                        >
                          Export to Excel
                        </Button>
                        {rolesPermission?.map(
                          (role) =>
                            role.isAdd == 1 && (
                              <Link
                                href="/admin/brands/add"
                                key={role.roleId}
                              >
                                  <Button className={styles.addButton}>
                                    <MdAdd /> Add Brand
                                  </Button>
                              </Link>
                            )
                        )}
                      </>
                    )} */}
                  <Button asChild className={styles.addButton}>
                    <Link style={{color:"white"}} href="/admin/brands/add" >
                      <MdAdd  /> Add Brand
                    </Link>
                  </Button>
                </div>
              </div>

              {mappedBrands?.length ? (
                <RTable columns={columns} data={mappedBrands} />
              ) : (
                <p className={styles.noRecordFoundMessage}>
                  No brands found, please add new brand.
                </p>
              )}
            </Card>
          </div>
        </div>
      </AdminDashboardLayout>
    </>
  );
};

export default BrandsManagementPage;
