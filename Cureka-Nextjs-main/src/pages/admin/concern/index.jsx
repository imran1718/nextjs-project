import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteConcerns, fetchAdminConcerns } from "../../../redux/action";
import { setAdminConcerns } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import dynamic from "next/dynamic";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Image from "next/image";
 import Head from "next/head";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const ConcernsManagementPage = () => {
  const { adminConcerns = [] } = useSelector((state) => state.admin);
  const [concernToDelete, setConcernToDelete] = useState(null);
  const router = useRouter();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const onDeleteButtonClicked = (brand) => {
    setConcernToDelete(brand);
  };
  const onDeleteConfirmed = () => {
    if (concernToDelete?._id && adminConcerns?.data?.length) {
      dispatch(
        deleteConcerns(concernToDelete._id, () => {
          const updatedConcernsList = adminConcerns?.data?.filter((item) => item._id !== concernToDelete._id);
          dispatch(setAdminConcerns(updatedConcernsList || []));
          setConcernToDelete(null);
        }),
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setConcernToDelete(null);
  };
  const [searchTerm, setSearchTerm] = useState('');

  const onEdit = useCallback(
    (id) => {
      router.push(pagePaths.adminCreateConcernEdit.replace(":id", id));
    },
    [router],
  );
  const rolesPermission = userRoles.filter(item => item.name == "Concerns Management")

  const columns = useMemo(
    () => [
      {
        Header: "ID",
        accessor: "id",
      },
      {
        Header: "Image",
        accessor: "image",
        Cell: ({ cell }) => {
          return <Image width={50} height={50} src={cell.row.original.image} />;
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
              href={`/concern/${slug}`}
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
                  <EditButton onClick={() => onEdit(cell.row.original._id)} />
                  <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                </div>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original._id)} />}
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
    dispatch(fetchAdminConcerns());
  }, [dispatch]);

  const mappedConcerns = useMemo(() => {
    const list = Array.isArray(adminConcerns?.data) ? adminConcerns.data : adminConcerns;
    if (!searchTerm.trim()) return list;

    return list.filter(concern =>
      concern.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [adminConcerns, searchTerm]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Concerns Management</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <>
        <ConfirmationModel
          showModal={!!concernToDelete}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          message={`Are you sure you want to delete the concern ${concernToDelete?.name}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/concern",
                label: "Concerns Management",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Concerns Management</p>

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
                  <Link href={pagePaths.adminCreateConcern}>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Concern
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&
                          <Link href={pagePaths.adminCreateConcern}>
                            <Button className={styles.addButton}>
                              <MdAdd /> Add Concern
                            </Button>
                          </Link>
                        }
                      </div>
                    ))}
                  </>
                )} */}
                  <div className="ml-auto">
                    <Button asChild className={styles.addButton}>
                      <Link style={{ color: "white" }} href="/admin/concern/add" >
                        <MdAdd /> Add Concern
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>


              {mappedConcerns?.length ? (
                <RTable columns={columns} data={mappedConcerns || []} />
              ) : (
                <p className={styles.noRecordFoundMessage}>
                  No concerns found, please add new concern.
                </p>
              )}
            </Card>
          </div>
        </div>
      </>
    </AdminDashboardLayout>
  );
};

export default ConcernsManagementPage;