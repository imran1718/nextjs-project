import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import dynamic from 'next/dynamic';
import Head from "next/head";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import { deleteArticleType, fetchArticleType } from "../../../redux/action";
import { setArticleType } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.scss";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const ArticalTypeManagementPage = () => {
  const { articleType } = useSelector((state) => state.admin);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const { results, pagination } = articleType;
  const dispatch = useDispatch();
  const router = useRouter();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState('');

  const onDeleteButtonClicked = (brand) => {
    setCategoryToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (categoryToDelete?.id && results?.length) {
      dispatch(
        deleteArticleType(categoryToDelete.id, () => {
          const updatedConcernsList = results.filter(
            (item) => item.id !== categoryToDelete.id,
          );
          dispatch(setArticleType({ results: updatedConcernsList, pagination: {} } || []));
          setCategoryToDelete(null);
        }),
      );
    }
  };

  const onEdit = useCallback(
    (tableId) => {
      const urlWithID = pagePaths.adminEditArticalType.replace(":id", tableId);
      router.push(urlWithID);
    },
    [router],
  );

  const closeDeleteConfirmModal = () => {
    setCategoryToDelete(null);
  };

  const rolesPermission = userRoles.filter(item => item.name == "Article Type Management");

  const columns = useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
      },
      {
        Header: "Article Name",
        accessor: "name",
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
                  <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                  <EditButton 
                    iconType='standard' 
                    onClick={() => router.push(pagePaths.adminStandardSize.replace(":id", cell?.row?.original?.id))} 
                  />
                </div>
              ) : (
                <>
                  {rolesPermission?.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original.id)} />}
                      {role.isDelete == 1 && <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />}
                      {role.isUpdate == 1 && (
                        <EditButton 
                          iconType='standard' 
                          onClick={() => router.push(pagePaths.adminStandardSize.replace(":id", cell?.row?.original?.id))} 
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
    [isAdminStatus, onEdit, rolesPermission, router],
  );

  useEffect(() => {
    dispatch(fetchArticleType());
  }, [dispatch]);

  const mappedSubSubSubcategories = useMemo(() => {
    if (!results) return [];
    if (!searchTerm.trim()) return results;

    return results.filter(cc =>
      cc.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [results, searchTerm]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Article Type Management</title>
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
        message={`Are you sure you want to delete the article type ${categoryToDelete?.name}, Id: ${categoryToDelete?.id}`}
        hideModal={closeDeleteConfirmModal}
        confirmModal={onDeleteConfirmed}
      />
      <div className={styles.container}>
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Article Type Management</p>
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
                {/* {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateArticalType} passHref>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Article Type
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission?.map(role => (
                      role.isAdd == 1 && (
                        <Link 
                          href={pagePaths.adminCreateArticalType} 
                          key={role.roleId}
                          passHref
                        >
                          <Button className={styles.addButton}>
                            <MdAdd /> Add Article Type
                          </Button>
                        </Link>
                      )
                    ))}
                  </>
                )} */}
                <Button asChild className={styles.addButton}>
                      <Link style={{ color: "white" }} href="/admin/artical-type/add" >
                        <MdAdd /> Add Article Type
                      </Link>
                    </Button>
              </div>
            </div>
           
            {mappedSubSubSubcategories?.length ? (
              <RTable columns={columns} data={mappedSubSubSubcategories} />
            ) : (
              <p className={styles.noRecordFoundMessage}>
                No article types found, please add new article type.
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

export default ArticalTypeManagementPage;