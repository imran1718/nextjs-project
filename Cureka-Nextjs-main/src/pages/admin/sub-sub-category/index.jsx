import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import * as XLSX from 'xlsx';
import dynamic from 'next/dynamic';
import Head from "next/head";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import { deleteSubSubCategories, fetchSubsubCategories } from "../../../redux/action";
import { setSubSubCategories } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.scss";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const SubSubSubCategoriesManagementPage = () => {
  const { subCategories, subSubCategories } = useSelector((state) => state.admin);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const router = useRouter();

  const onDeleteButtonClicked = (brand) => {
    setCategoryToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (categoryToDelete?.id && subSubCategories?.length) {
      dispatch(
        deleteSubSubCategories(categoryToDelete.id,"subsubcategory", () => {
          const updatedSubSubCategories = subSubCategories.filter(
            (item) => item.id !== categoryToDelete.id,
          );
          dispatch(setSubSubCategories(updatedSubSubCategories || []));
          setCategoryToDelete(null);
        }),
      );
    }
  };

  const onEdit = useCallback(
    (id) => {
      //   router.push(pagePaths.adminCreateSubSubCategoryEdit.replace(":id", id));
      router.push(`/admin/sub-sub-category/edit/${id}`);
    },
    [router],
  );

  const closeDeleteConfirmModal = () => {
    setCategoryToDelete(null);
  };

  const [searchTerm, setSearchTerm] = useState('');
  const rolesPermission = userRoles.filter(item => item.name == "Sub Sub Category");

  const columns = useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
      },
      {
        Header: "Category Name",
        accessor: row => row.category_name || row.slug,
      },
      {
        Header: "Sub Category Name",
        accessor: "sub_category_name",
      },
      {
        Header: "Image",
        accessor: "image",
        Cell: ({ cell }) => {
          return <Image
            width={50}
            height={50}
            src={cell.row.original.image}
            alt={cell.row.original.name || "Sub-sub-category image"}
          />;
        },
      },
      {
        Header: "Name",
        accessor: "name",
        Cell: ({ cell }) => {
          const category_name = (cell.row.original.category_slug || "")
            .toLowerCase()
            .replace(/\s+/g, '-');
          const sub_category_name = (cell.row.original.sub_category_slug || "")
            .toLowerCase()
            .replace(/\s+/g, '-');
          const name = (cell.row.original.slug || "")
            .toLowerCase()
            .replace(/\s+/g, '-');

          return (
            <Link
              href={`/product-category/${category_name}/${sub_category_name}/${name}`}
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
      },
      {
        Header: "Actions",
        accessor: "Actions",
        Cell: ({ cell }) => {
          return (
            <div>
              {isAdminStatus == 1 ? (
                <div>
                  <EditButton onClick={() => onEdit(cell.row.original.id)} />
                  {/* <EditButton onClick={() => onEdit(cell.row.original)} /> */}
                  <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                </div>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original.id)} />}
                      {/* {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original)} />} */}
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
    [onEdit, isAdminStatus, rolesPermission],
  );

  useEffect(() => {
    dispatch(fetchSubsubCategories());
  }, [dispatch]);

  const mappedSubSubCategories = useMemo(() => {
    if (!subSubCategories) return [];
    const trimmedTerm = searchTerm.trim();
    if (!trimmedTerm) return subSubCategories;

    return subSubCategories.filter(brand =>
      (brand.name?.toLowerCase() ?? '').includes(trimmedTerm.toLowerCase()) ||
      (brand.category_name?.toLowerCase() ?? '').includes(trimmedTerm.toLowerCase()) ||
      (brand.sub_category_name?.toLowerCase() ?? '').includes(trimmedTerm.toLowerCase())
    );
  }, [subSubCategories, searchTerm]);

  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(mappedSubSubCategories);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'subsubCategories');
      XLSX.writeFile(workbook, 'subsubCategories.xlsx');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
    }
  };

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | sub sub category</title>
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
            message={`Are you sure you want to delete the sub sub sub category ${categoryToDelete?.name}, Id: ${categoryToDelete?.id}`}
            hideModal={closeDeleteConfirmModal}
            confirmModal={onDeleteConfirmed}
          />
          <div className={styles.container}>
            <div>
              <Card className={styles.card}>
                <div className={styles.cardHeader}>
                  <p className={styles.title}>Sub Sub Categories Management</p>
                </div>
                <div className="d-flex">
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchInput}
                  />
                  {/* <div className="ml-auto">
                <Button className={styles.addButton} onClick={exportToExcel}>Export to Excel</Button>
                {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateSubSubCategory} passHref>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Sub Sub Categories
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission?.map(role => (
                      role.isAdd == 1 && (
                        <Link href={pagePaths.adminCreateSubSubCategory} key={role.roleId} passHref>
                          <Button className={styles.addButton}>
                            <MdAdd /> Add Sub Sub Categories
                          </Button>
                        </Link>
                      )
                    ))}
                  </>
                )}
              </div> */}
                  <div className="ml-auto">
                    <Button asChild className={styles.addButton}>
                      <Link style={{ color: "white" }} href="/admin/sub-sub-category/add" >
                        <MdAdd /> Add Sub Sub Categories
                      </Link>
                    </Button>
                  </div>
                </div>
                {mappedSubSubCategories?.length ? (
                  <RTable columns={columns} data={mappedSubSubCategories} />
                ) : (
                  <p className={styles.noRecordFoundMessage}>
                    No Sub Sub Categories found, please add new sub sub category.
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

export default SubSubSubCategoriesManagementPage;