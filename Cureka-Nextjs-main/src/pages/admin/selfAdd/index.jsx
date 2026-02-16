import _ from "lodash";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
// import { Link, useNavigate } from "react-router-dom";
import { useRouter } from "next/router";
import Link from "next/link";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteCuratedAdd, fetchCuratedAdds } from "../../../redux/action";
import { setCuratedAdds } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import styles from "./styles.module.css";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";

const RTable = dynamic(() => import("../../../components/Table/index").then(mod => mod.default), {
  ssr: false,
});


const SelfAddManagementPage = () => {
    useEffect(() => {
    console.log({
      AdminDashboardLayout,
      AdminBreadcrumbs,
      Card,
      ConfirmationModel,
      DeleteButton,
      EditButton,
      RTable,
    });
  }, []);
  const {
    curatedAdds,
    curatedAdds: { YOURSELF },
  } = useSelector((state) => state.admin);
  const [selfAddToDelete, setSelfAddToDelete] = useState(null);
  // const navigate = useNavigate();
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCuratedAdds());
  }, [dispatch]);

  const onDeleteButtonClicked = (selfAdd) => {
    setSelfAddToDelete(selfAdd);
  };

  const onDeleteConfirmed = () => {
    if (selfAddToDelete?._id && YOURSELF?.length) {
      dispatch(
        deleteCuratedAdd(
          selfAddToDelete._id,
          () => {
            const updatedSelfAddList = YOURSELF.filter(
              (item) => item._id !== selfAddToDelete._id
            );
            let curatedAddsCopy = _.cloneDeep(curatedAdds);
            curatedAddsCopy.YOURSELF = updatedSelfAddList;
            dispatch(setCuratedAdds(curatedAddsCopy || []));
            setSelfAddToDelete(null);
          },
          closeDeleteConfirmModal
        )
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setSelfAddToDelete(null);
  };

  const onEdit = useCallback(
    (id) => {
    //   router.push(pagePaths.adminCreateSelfAddEdit.replace(":id", id));
        router.push(`/admin/selfAdd/edit/${id}`);
    },
    [router]
  );
  const rolesPermission = userRoles.filter(
    (item) => item.name == "Self Add Management"
  );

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
          return (
            <img
              style={{ height: 50, width: 50 }}
              src={cell.row.original.image}
            />
          );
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
          return <>{moment(cell.row.original.start_date).format("ll")}</>;
        },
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
    [onEdit]
  );

  const mappedSelfAdds = YOURSELF.map((item) => {
    return {
      ...item,
      url: item.url || item.link || "",
      status: item.status || (item.is_active ? "Active" : "Inactive"),
      type: "YOURSELF",
    };
  });

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Self Add</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
    <>
      <ConfirmationModel
        showModal={!!selfAddToDelete}
        ctaTitle={"Delete"}
        label={"Delete Confirmation"}
        message={`Are you sure you want to delete the self add ${selfAddToDelete?.name}`}
        hideModal={closeDeleteConfirmModal}
        confirmModal={onDeleteConfirmed}
      />
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            {
              path: "/admin/selfAdd",
              label: "Self Add Management",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Self Add Management</p>
              {/* <div>
                {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateSelfAdd} passHref>
                    <Button  className={styles.addButton}>
                      <MdAdd /> Add Self Add
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission &&
                      rolesPermission.map((role) => (
                        <div key={role.roleId}>
                          {role.isAdd == 1 && (
                            <Link href={pagePaths.adminCreateSelfAdd} passHref>
                              <Button  className={styles.addButton}>
                                <MdAdd /> Add Self Add
                              </Button>
                            </Link>
                          )}
                        </div>
                      ))}
                  </>
                )}
              </div> */}
              <div className="ml-auto">
                  <Button asChild className={styles.addButton}>
                    <Link style={{ color: "white" }} href="/admin/selfAdd/add" >
                      <MdAdd /> Add Self Add
                    </Link>
                  </Button>
                </div>
            </div>
            {mappedSelfAdds?.length ? (
              <RTable columns={columns} data={mappedSelfAdds || []} />
            ) : (
              <p className={styles.noRecordFoundMessage}>
                No Self Add found, please add new Self Add.
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
    </AdminDashboardLayout>
  );
};

export default SelfAddManagementPage;
