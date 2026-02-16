import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import * as XLSX from "xlsx";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import { deleteSubCategories, fetchSubCategories } from "../../../redux/action";
import { setSubCategories } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import dynamic from "next/dynamic";
import Head from "next/head";
import styles from "./styles.module.scss";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"), {
  ssr: false,
});

const SubCategoriesManagementPage = () => {
  console.log("SubCategoriesManagementPage rendered");
  const { subCategories } = useSelector((state) => state.admin);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  const onDeleteButtonClicked = (brand) => {
    setCategoryToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (categoryToDelete?.id && mappedSubCategories?.length) {
      dispatch(
        deleteSubCategories(categoryToDelete.id, "subcategory", () => {
          const updatedSubCategoriesList = mappedSubCategories.filter(
            (item) => item.id !== categoryToDelete.id
          );
          dispatch(setSubCategories(updatedSubCategoriesList || []));
          setCategoryToDelete(null);
        })
      );
    }
  };

  // const onEdit = useCallback(
  //   (id) => {
  //     // router.push(pagePaths.adminCreateSubCategoryEdit.replace(":id", id));
  //     console.log("Navigating to edit sub-category:", id);
  //     router.push(`/admin/sub-category/edit/${id}`);
  //   },
  //   [router],
  // );
  const onEdit = useCallback(
    (category) => {
      console.log("Navigating to edit sub-category:", category.id);
      router.push(`/admin/sub-category/edit/${category.id || category._id}`);
    },
    [router]
  );

  const closeDeleteConfirmModal = () => {
    setCategoryToDelete(null);
  };

  const [searchTerm, setSearchTerm] = useState("");
  const rolesPermission = userRoles.filter(
    (item) => item.name == "Sub Category"
  );

  const columns = useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
      },
      {
        Header: "category Name",
        Cell: ({ cell }) => cell.row.original.category_name || cell.row.original.slug,
      },
      {
        Header: "Image",
        accessor: "image",
        Cell: ({ cell }) => {
          return (
            <Image
              src={cell.row.original.image}
              alt={cell.row.original.name}
              width={50}
              height={50}
              unoptimized
            />
          );
        },
      },
      {
        Header: "Name",
        accessor: "name",
        Cell: ({ cell }) => {
          const category_name = cell.row.original.category_slug;
          const name = cell.row.original.slug;
          return (
            <Link
              href={`/product-category/${category_name}/${name}`}
              className={styles.titleColumn}
              passHref
            >
              {cell.row.original.name}
            </Link>
          );
        },
      },
      {
        Header: "Status",
        accessor: "status",
        Cell: ({ cell }) => cell.row.original.status,
        // Cell: ({ cell }) => {
        //   console.log("Cell Original Data:", cell.row.original);
        //   return cell.row.original.status || "Unknown";
        // },
      },
      {
        Header: "Actions",
        accessor: "Actions",
        Cell: ({ cell }) => {
          return (
            <div>
              {isAdminStatus == 1 ? (
                <div>
                  {/* <EditButton onClick={() => onEdit(cell.row.original._id)} /> */}
                  <EditButton
                    onClick={() => {
                      console.log("cell.row.original:", cell.row.original);
                      onEdit(cell.row.original);
                    }}
                  />
                  <DeleteButton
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
    console.log(
      "Fetching subcategories with token from Redux:",
      fetchSubCategories
    );
    dispatch(fetchSubCategories());
  }, [dispatch]);

    const mappedSubCategories = useMemo(() => {
    if (!subCategories) return [];

    const trimmedTerm = searchTerm.trim();
    if (!trimmedTerm) return subCategories;

    return subCategories.filter((cat) =>
    (typeof cat.name === 'string' && cat.name.toLowerCase().includes(trimmedTerm.toLowerCase())) ||
    (typeof cat.category_name === 'string' && cat.category_name.toLowerCase().includes(trimmedTerm.toLowerCase()))
  );

  }, [subCategories, searchTerm]);
  // const mappedSubCategories = useMemo(() => {
  //   if (!subCategories) return [];

  //   return subCategories.map((item) => ({
  //     ...item,
  //     status: item.status || item.data?.status || "Unknown",
  //     category_name: item.category_name || "Unknown",
  //     image: item.image || (item.data && item.data.image) || "",
  //     name: item.name || (item.data && item.data.name) || "Unknown",
  //     slug: item.slug || (item.data && item.data.slug) || "",
  //     id: item.id || (item.data && item.data.id) || "",
  //     category_slug: item.category_slug || (item.data && item.data.category_slug) || "",
  //   }));
  // }, [subCategories]);

  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(mappedSubCategories);
      XLSX.utils.book_append_sheet(workbook, worksheet, "SubCategories");
      XLSX.writeFile(workbook, "SubCategories.xlsx");
    } catch (error) {
      console.error("Error exporting to Excel:", error);
    }
  };

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Sub Categories Management</title>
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
      <CategoryPageLayout>
        <>
          <ConfirmationModel
            showModal={!!categoryToDelete}
            ctaTitle={"Delete"}
            label={"Delete Confirmation"}
            message={`Are you sure you want to delete the sub category ${categoryToDelete?.name}, Id: ${categoryToDelete?.id}`}
            hideModal={closeDeleteConfirmModal}
            confirmModal={onDeleteConfirmed}
          />
          <div className={styles.container}>
            <div>
              <Card className={styles.card}>
                <div className={styles.cardHeader}>
                  <p className={styles.title}>Sub Categories Management</p>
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
                    <Button
                      className={styles.addButton}
                      onClick={exportToExcel}
                    >
                      Export to Excel
                    </Button>
                    {/* {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateSubCategory} passHref>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Sub Categories
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&
                          <Link href={pagePaths.adminCreateSubCategory} passHref>
                            <Button className={styles.addButton}>
                              <MdAdd /> Add Sub Categories
                            </Button>
                          </Link>
                        }
                      </div>
                    ))}
                  </>
                )} */}
                    <Button asChild className={styles.addButton}>
                      <Link
                        style={{ color: "white" }}
                        href="/admin/sub-category/add"
                      >
                        <MdAdd /> Add Sub Categories
                      </Link>
                    </Button>
                  </div>
                </div>

                {mappedSubCategories?.length ? (
                  <RTable columns={columns} data={mappedSubCategories} />
                ) : (
                  <p className={styles.noRecordFoundMessage}>
                    No Sub Categories found, please add new Sub Categories.
                  </p>
                )}
              </Card>
            </div>
          </div>
        </>
      </CategoryPageLayout>
    </AdminDashboardLayout>
  );
};

export default SubCategoriesManagementPage;
