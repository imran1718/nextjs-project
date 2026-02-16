import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import * as XLSX from 'xlsx';
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import { deleteCategories, fetchCategories } from "../../../redux/action";
import { setCategories } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import dynamic from 'next/dynamic';
import styles from "./styles.module.css";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";
import Image from "next/image";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const CategoriesManagementPage = () => {
  const { categories } = useSelector((state) => state.admin);
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const router = useRouter();
  const dispatch = useDispatch();
  const { id } = router.query;

  const onDeleteButtonClicked = (category) => {
    console.log("Delete clicked:", category);
    setCategoryToDelete(category);
  };
  const [searchTerm, setSearchTerm] = useState('');
  const onDeleteConfirmed = () => {
    if (categoryToDelete?.id && categories?.length) {
      dispatch(
        deleteCategories(categoryToDelete.id, "category", () => {
          const updatedCategoriesList = categories.filter(
            (item) => item.id !== categoryToDelete.id,
          );
          dispatch(setCategories(updatedCategoriesList || []));
          setCategoryToDelete(null);
        }),
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setCategoryToDelete(null);
  };

  const onEdit = useCallback(
    (category) => {
      router.push(`/admin/categories/edit/${category.id}`);
    },
    [router],
  );
  const rolesPermission = userRoles.filter(item => item.name == "Categories Management")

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
          return <Image width={50} height={50} src={cell.row.original.image} alt={cell.row.original.name} />;
        },
      },
      {
        Header: "Name",
        accessor: "name",
        Cell: ({ cell }) => {
          const slug = cell.row.original.slug
          return (
            <Link
              className={styles.titleColumn}
              href={`/product-category/${slug}`}
              rel="noopener noreferrer"
            >
              {cell.row.original.name}
            </Link>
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
                  {/* <EditButton onClick={() => onEdit(cell.row.original._id)} /> */}
                  <EditButton onClick={() => onEdit(cell.row.original)} />
                  <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                </div>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original)} />}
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

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  const mappedCategories = useMemo(() => {
    const list = Array.isArray(categories?.data) ? categories.data : categories;
    if (!searchTerm.trim()) return list;

    return list.filter(categories =>
      categories.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      categories.code.toLowerCase().includes(searchTerm.toLowerCase())
    );
    //     return categories.filter(cat =>
    //   (cat.name && cat.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    //   (cat.code && cat.code.toLowerCase().includes(searchTerm.toLowerCase()))
    // );

  }, [categories, searchTerm]);

  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(mappedCategories);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Categories');
      XLSX.writeFile(workbook, 'Categories.xlsx');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
    }
  };

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Categories Management</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <CategoryPageLayout>
        <>
          <ConfirmationModel
            showModal={!!categoryToDelete}
            ctaTitle={"Delete"}
            label={"Delete Confirmation"}
            message={`Are you sure you want to delete the category ${categoryToDelete?.name}, Id: ${categoryToDelete?.id}`}
            hideModal={closeDeleteConfirmModal}
            confirmModal={onDeleteConfirmed}
          />
          <div className={styles.container}>
            <div>
              <Card className={styles.card}>
                <div className={styles.cardHeader}>
                  <p className={styles.title}>Categories Management</p>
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
                    {/* {isAdminStatus == 1 ? (
                      <a href={pagePaths.adminCreateCategory}>
                        <Button className={styles.addButton}>
                          <MdAdd /> Add Categories
                        </Button>
                      </a>
                    ) : (
                      <>
                        {rolesPermission && rolesPermission.map(role => (
                          <div key={role.roleId}>
                            {role.isAdd == 1 &&
                              <Link href={pagePaths.adminCreateCategory}>
                                <Button className={styles.addButton}>
                                  <MdAdd /> Add Categories
                                </Button>
                              </Link>
                            }
                          </div>
                        ))}
                      </>
                    )} */}
                    <Button asChild className={styles.addButton}>
                      <Link style={{ color: "white" }} href="/admin/categories/add" >
                        <MdAdd /> Add Categories
                      </Link>
                    </Button>
                  </div>
                </div>

                {mappedCategories?.length ? (
                  <RTable columns={columns} data={mappedCategories} />
                ) : (
                  <p className={styles.noRecordFoundMessage}>
                    No Categories found, please add new Categories.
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

export default CategoriesManagementPage;