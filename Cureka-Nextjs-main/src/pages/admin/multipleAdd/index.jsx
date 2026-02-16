import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteMultipleAdd, fetchMultipleAdds } from "../../../redux/action";
import { setMultipleAdds } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
import dynamic from "next/dynamic";
import Head from "next/head";
import styles from "./styles.module.css";
import Link from "next/link";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import store from "@/redux/store";

const RTable = dynamic(() => import("../../../components/Table/index"),{
  ssr: false,
});

const MultipleAddManagementPage = () => {
  const { multipleAdds } = useSelector((state) => state.admin);
  const [multipleAddToDelete, setMultipleAddToDelete] = useState(null);
  // const navigate = useNavigate();
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchMultipleAdds());
  }, [dispatch]);

  const onDeleteButtonClicked = (brand) => {
    setMultipleAddToDelete(brand);
  };

  // const onDeleteConfirmed = () => {
  //   if (multipleAddToDelete?._id && multipleAdds?.length) {
  //     dispatch(
  //       deleteMultipleAdd(multipleAddToDelete._id, () => {
  //         const updatedMultipleAddList = multipleAdds.filter(
  //           (item) => String(item._id) !== String(multipleAddToDelete._id)
  //         );
  //         dispatch(setMultipleAdds(updatedMultipleAddList || []));
  //         setMultipleAddToDelete(null);
  //       }),
  //     );
  //   }
  // };
  const onDeleteConfirmed = () => {
  if (multipleAddToDelete?._id) {
    dispatch(deleteMultipleAdd(multipleAddToDelete._id));
    setMultipleAddToDelete(null);
  }
};

//   if (!multipleAddToDelete?.id || !multipleAdds?.length) return;

//   try {
//     // Get admin token from Redux
//     const state = store.getState();
//     const adminToken = state.auth.adminAccessToken;
//     console.log("Deleting Multiple Add ID:", multipleAddToDelete.id);
//     console.log("Using admin token:", adminToken);

//     // Make DELETE request directly
//     const response = await api.delete(apiUrls.deleteMultipleAdd(multipleAddToDelete.id), {
//       headers: {
//         Authorization: `Bearer ${adminToken}`,
//         "Content-Type": "application/json",
//       },
//     });

//     if (response.status === 200) {
//       toast.success(response.data.message);

//       // Update Redux state
//       const updatedMultipleAddList = multipleAdds.filter(
//         (item) => item.id !== multipleAddToDelete.id
//       );
//       dispatch(setMultipleAdds(updatedMultipleAddList || []));
//       setMultipleAddToDelete(null);
//     }
//   } catch (error) {
//     console.error("Delete Multiple Add Error:", error.response?.data || error);
//     setErrorToast(error, genericErrorMsg.delete);
//   }
// };

  const closeDeleteConfirmModal = () => {
    setMultipleAddToDelete(null);
  };

  const onEdit = useCallback((id) => {
    router.push(`/admin/multipleAdd/edit/${id}`);
  }, [router]);
  const rolesPermission = userRoles.filter(item => item.name == "Multiple Add Management")

  const columns = useMemo(() => [
    {
      Header: "ID",
      accessor: "id",
    },
    {
      Header: "Image",
      accessor: "image",
      Cell: ({ cell }) => {
        return <img style={{ height: 50, width: 50 }} src={cell.row.original.image} />;
      },
    },
    // {
    //   Header: "Url",
    //   accessor: "url",
    // },
    {
        Header: "URL",
        accessor: "url",
        Cell: ({ cell }) => (
          <a
            href={cell.row.original.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {cell.row.original.url}
          </a>
        ),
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

  const mappedMultipleAdds = multipleAdds.map((item) => {
    return {
      ...item,
      name: item.name || "Multiple Add",
      image: item.image || (Array.isArray(item.images) ? item.images[0] : null),
      url: item.url || item.link || "",
      updated_at: item.updated_at || item.updatedAt || item.created_at || item.createdAt,
    };
  });

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Multiple Add</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
    <>
      <ConfirmationModel
        showModal={!!multipleAddToDelete}
        ctaTitle={"Delete"}
        label={"Delete Confirmation"}
        message={`Are you sure you want to delete the multiple add ${multipleAddToDelete?.name}`}
        hideModal={closeDeleteConfirmModal}
        confirmModal={onDeleteConfirmed}
      />
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            {
              path: "/admin/multipleAdd",
              label: "Multiple Add Management",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Multiple Add Management</p>
              {/* <div>
                {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateMultipleAdd}>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Multiple Add
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&
                          <Link href={pagePaths.adminCreateMultipleAdd}>
                            <Button className={styles.addButton}>
                              <MdAdd /> Add Multiple Add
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
                    <Link style={{ color: "white" }} href="/admin/multipleAdd/add" >
                      <MdAdd /> Add Multiple Add
                    </Link>
                  </Button>
                </div>
            </div>
            {mappedMultipleAdds?.length ? (
              <RTable columns={columns} data={mappedMultipleAdds || []} />
            ) : (
              <p className={styles.noRecordFoundMessage}>
                No multiple Add found, please add new Multiple Add.
              </p>
            )}
          </Card>
        </div>
      </div>
    </>
    </AdminDashboardLayout>
  );
};

export default MultipleAddManagementPage;