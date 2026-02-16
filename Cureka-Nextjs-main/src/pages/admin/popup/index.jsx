import { useCallback, useEffect, useMemo,useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
// import { Link, useNavigate } from "react-router-dom";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import Card from "../../../components/Card";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { fetchAdminPopupList, deletePopup } from "../../../redux/action";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import styles from "./styles.module.scss";
import { setAdminEmail, setIsLoggedIn, setUserRoles } from "../../../redux/slices/auth.slice";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import { setAdminPopupList } from "../../../redux/slices/admin.slice";
import Link from "next/link";
import Head from "next/head";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"),{
  ssr: false,
});

const PopupManagementPage = () => {
  const { adminPopupList} = useSelector((state) => state.admin);
  const [popupToDelete, setPopupToDelete] = useState(null);
  // const navigate = useNavigate();
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const onEdit = useCallback((id) => {
    // router.push(pagePaths.adminPopupManagementEdit.replace(":id", id));
    router.push(`/admin/popup/edit/${id}`);
  }, [router]);
  const onDeleteButtonClicked = (brand) => {
    setPopupToDelete(brand);
  };
  const onDeleteConfirmed = () => {
  if (popupToDelete?._id && adminPopupList?.length) {
    deletePopup(popupToDelete._id, () => {
      const updatedPopupList = adminPopupList.filter(
        (item) => item._id !== popupToDelete._id
      );
      dispatch(setAdminPopupList(updatedPopupList || []));
      setPopupToDelete(null);
    });
  }
};

  const closeDeleteConfirmModal = () => {
    setPopupToDelete(null);
  };
  useEffect(() => {
    (fetchAdminPopupList());
  }, [dispatch]);
  const rolesPermission = userRoles.filter(item => item.name == "Popup Management")

  const columns = useMemo(() => [
    {
      Header: "Popup ID",
      accessor: "id",
    },
    {
      Header: "Popup Name",
      accessor: "name",
    },
    {
      Header: "Image",
      accessor: "image",
      Cell: ({ cell }) =>
       {
      const firstImageUrl = cell.row.original.image;
      return <img style={{ height: 50, width: 50 }} src={firstImageUrl} />;
      // return firstImageUrl ? (
      //      <img src={firstImageUrl} alt="popup" style={{ height: 50, width: 50 }} />
      //  ) : (
      //     <span>No Image</span>
      // );
       }
    },
    {
      Header: "Coupon",
      accessor: "coupon_code",
      Cell: ({ cell }) => {
        return <span className={styles.titleColumn}>{cell.row.original.coupon_code?cell.row.original.coupon_code:"No Coupons"}</span>;
      },
    },
    {
      Header: "Count Down",
      accessor: "count_down",
  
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
    },],
    []);
  const mappedCustomerOrders = adminPopupList.map((item) => {
    return {
      ...item,
    };
  });

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Popup Management</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
    <div className={styles.container}>
      <AdminBreadcrumbs
        items={[
          {
            path: "/admin/popup",
            label: "Popup Management",
          },
        ]}
      />
      <div>
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.title}>Popup Management</p>
            {/* <div>
              {isAdminStatus == 1 ? (
                <Link href={pagePaths.adminPopupManagementAdd}>
                  <Button className={styles.addButton}>
                    <MdAdd /> Add Popup
                  </Button>
                </Link>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isAdd == 1 &&
                        <Link href={pagePaths.adminPopupManagementAdd}>
                          <Button className={styles.addButton}>
                            <MdAdd /> Add Popup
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
                    <Link style={{ color: "white" }} href="/admin/popup/add" >
                      <MdAdd /> Add Popup
                    </Link>
                  </Button>
                </div>
          </div>
          {mappedCustomerOrders?.length ? (
            <RTable columns={columns} data={mappedCustomerOrders || []} />
          ) : (
            <p className={styles.noRecordFoundMessage}>No Popup found, please add new Popup.</p>
          )}
        </Card>
      </div>
      <ConfirmationModel
        showModal={!!popupToDelete}
        ctaTitle={"Delete"}
        label={"Delete Confirmation"}
        message={`Are you sure you want to delete the popup ${popupToDelete?.name}`}
        hideModal={closeDeleteConfirmModal}
        confirmModal={onDeleteConfirmed}
      />
    </div>
    </AdminDashboardLayout>
    
  );
};

export default PopupManagementPage;
