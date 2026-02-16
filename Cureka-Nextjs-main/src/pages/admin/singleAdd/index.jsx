"Use Client"
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
// import { Link,useNavigate } from "react-router-dom";
import { useRouter } from "next/router";
import Link from "next/link";
import Card from "../../../components/Card";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteSingleAdd, fetchSingleAdds } from "../../../redux/action";
import { setSingleAdds } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import Image from "next/image";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";

const RTable = dynamic(() => import("../../../components/Table/index"), {
  ssr: false,
});

const SingleAddManagementPage = () => {
  const { singleAdds } = useSelector((state) => state.admin);
  const [singleAddToDelete, setSingleAddToDelete] = useState(null);
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);


  useEffect(() => {
    dispatch(fetchSingleAdds());
  }, [dispatch]);

  const onDeleteButtonClicked = (brand) => {
    setSingleAddToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (singleAddToDelete?._id && singleAdds?.length) {
      dispatch(
        deleteSingleAdd(
          singleAddToDelete._id,
          () => {
            const updatedSingleAddList = singleAdds.filter(
              (item) => String(item._id) !== String(singleAddToDelete._id)
            );
            dispatch(setSingleAdds(updatedSingleAddList || []));
            setSingleAddToDelete(null);
          },
          () => {
            console.error("Failed to delete single add");
          }
        )
      );
    }
  };


  const closeDeleteConfirmModal = () => {
    setSingleAddToDelete(null);
  };

  const onEdit = useCallback((id) => {
    // router.push(pagePaths.adminCreateSingleAddEdit.replace(":id", id));
    router.push(`/admin/singleAdd/edit/${id}`);
  }, [router]);
  const rolesPermission = userRoles.filter(item => item.name == "Single Add Management")

  const columns = useMemo(() => [
    {
      Header: "ID",
      accessor: "id",
    },
    // {
    //   Header: "Image",
    //   accessor: "image",
    //   Cell: ({ cell }) => {
    //     return <Image 
    //     // style={{ height: 50, width: 50 }} 
    //     src={cell.row.original.image} 
    //     alt="preview"
    //     width={50}
    //     height={50}
    //     />;
    //   },
    // },
    {
      Header: "Image",
      accessor: "image",
      Cell: ({ cell }) => {
        return <img style={{ height: 50, width: 50 }} src={cell.row.original.image} />;
      },
    },
    {
      Header: "Url",
      accessor: "url",
    },
    {
      Header: "Status",
      accessor: "status",
    },
    {
      Header: "Updated At",
      accessor: "updated_at",
      Cell: ({ cell }) => {
        return <>{moment(cell.row.original.start_date).format('ll')}</>;
      }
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
  ], [onEdit]);

  const mappedSingleAdds = singleAdds.map((item) => {
    return {
      ...item,
    };
  });

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Single Add</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <>
        <ConfirmationModel
          showModal={!!singleAddToDelete}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          message={`Are you sure you want to delete the single add ${singleAddToDelete?.name}, Id: ${singleAddToDelete?._id}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/singleAdd",
                label: "Single Add Management",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Single Add Management</p>
                {/* <Link to={pagePaths.adminCreateSingleAdd}>
                <Button className={styles.addButton}>
                  <MdAdd /> Add Single Add
                </Button>
              </Link> */}
                {/* <div>
                {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateSingleAdd}>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Single Add
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&
                          <Link href={pagePaths.adminCreateSingleAdd}>
                            <Button className={styles.addButton}>
                              <MdAdd /> Add Single Add
                            </Button>
                          </Link>
                        }
                      </div>
                    ))}
                  </>
                )}
              </div> */}
                <div className="ml-auto">
                  <Button asChild className={styles.addButton}>
                    <Link style={{ color: "white" }} href="/admin/singleAdd/add" >
                      <MdAdd /> Add Single Add
                    </Link>
                  </Button>
                </div>
              </div>
              {mappedSingleAdds?.length ? (
                <RTable columns={columns} data={mappedSingleAdds || []} />
              ) : (
                <p className={styles.noRecordFoundMessage}>
                  No single Add found, please add new Single Add.
                </p>
              )}
            </Card>
          </div>
        </div>
      </>
    </AdminDashboardLayout>
  );
};

export default SingleAddManagementPage;