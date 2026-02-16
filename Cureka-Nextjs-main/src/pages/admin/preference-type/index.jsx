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
import { deletePreferenceType, fetchPreferenceType } from "../../../redux/action";
import { setSubSubSubCategories,setPreferenceType } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.scss";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const PreferenceTypeManagementPage = () => {
  const { preferenceType } = useSelector((state) => state.admin);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const { results, pagination } = preferenceType;
  const dispatch = useDispatch();
  const router = useRouter();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const [searchTerm, setSearchTerm] = useState('');

  const onDeleteButtonClicked = (brand) => {
    console.log('Selected categoryToDelete:', brand);
    setCategoryToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (categoryToDelete?.id && results?.length) {
        console.log("categoryToDelete.id", categoryToDelete.id);
      dispatch(
        deletePreferenceType(categoryToDelete.id, () => {
          console.log("results in callback function", results);
          // const updatedConcernsList = results.filter(
          const updatedPreferenceList = results.filter(
            (item) => item.id !== categoryToDelete.id
          );
          // dispatch(setSubSubSubCategories(updatedConcernsList || []));
          dispatch(setPreferenceType({ results: updatedPreferenceList, pagination: {} } || []));
          setCategoryToDelete(null);
        }),
      );
    }
  };

  const onEdit = useCallback(
    (id, replay = 'edit') => {
      console.log("replay", replay);
      if (replay === 'replay') {
        router.push("/admin/preference-type/add");
        return;
      }
      router.push(`/admin/preference-type/edit/${id}`);
    },
    [router],
  );

  const closeDeleteConfirmModal = () => {
    setCategoryToDelete(null);
  };

  const rolesPermission = userRoles.filter(item => item.name == "Preference Type Management");

  const columns = useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
      },
      {
        Header: "Preference Name",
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
                </div>
              ) : (
                <>
                  {rolesPermission?.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && (
                        <EditButton onClick={() => onEdit(cell.row.original.id)} />
                      )}
                      {role.isDelete == 1 && (
                        <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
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
    [isAdminStatus, onEdit, rolesPermission],
  );

  useEffect(() => {
    dispatch(fetchPreferenceType());
  }, [dispatch]);

  const mappedSubSubSubcategories = useMemo(() => {
    if (!results) return [];
    if (!searchTerm.trim()) return results;

    return results.filter(pref =>
      pref.name?.toLowerCase()?.includes(searchTerm.toLowerCase())
    );
  }, [results, searchTerm]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Preference Type Management</title>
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
            message={`Are you sure you want to delete the Preference type ${categoryToDelete?.name}, Id: ${categoryToDelete?.id}`}
            hideModal={closeDeleteConfirmModal}
            confirmModal={onDeleteConfirmed}
          />
          <div className={styles.container}>
            <div>
              <Card className={styles.card}>
                <div className={styles.cardHeader}>
                  <p className={styles.title}>Preference Type Management</p>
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
                    <Button asChild className={styles.addButton}>
                      <Link style={{ color: "white" }} href="/admin/preference-type/add">
                        <MdAdd /> Add Preference Type
                      </Link>
                    </Button>
                  </div>
                </div>

                {mappedSubSubSubcategories?.length ? (
                  <RTable columns={columns} data={mappedSubSubSubcategories} />
                ) : (
                  <p className={styles.noRecordFoundMessage}>
                    No Preference types found, please add new Preference type.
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

export default PreferenceTypeManagementPage;
