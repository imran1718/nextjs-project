import { faUpload } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import _ from "lodash";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
// import { Link, useNavigate } from "react-router-dom";
import { useRouter } from "next/router";
import Link from 'next/link';
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteCuratedAdd, fetchCuratedAdds } from "../../../redux/action";
import { setCuratedAdds } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from 'next/dynamic';
import styles from "../../../pages/admin/curatedAdd/styles.module.css";
import AdminDashboardLayout from '../../../layouts/AdminDashboardLayout';
import Head from 'next/head';

const RTable = dynamic(() => import("../../../components/Table/index"), {
  ssr: false,
});

const CuratedAddManagementPage = () => {
  const { curatedAdds, curatedAdds: { CURATED } } = useSelector((state) => state.admin);
  const [curatedAddToDelete, setCuratedAddToDelete] = useState(null);
  // const navigate = useNavigate();
  const router = useRouter();
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchCuratedAdds());
  }, [dispatch]);

  const onDeleteButtonClicked = (brand) => {
    setCuratedAddToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (curatedAddToDelete?._id && CURATED?.length) {
      dispatch(
        deleteCuratedAdd(curatedAddToDelete._id, () => {
          const updatedCuratedAddList = CURATED.filter((item) => item._id !== curatedAddToDelete._id);
          let curatedAddsCopy = _.cloneDeep(curatedAdds);
          curatedAddsCopy.CURATED = updatedCuratedAddList;
          dispatch(setCuratedAdds(curatedAddsCopy || []));
          setCuratedAddToDelete(null);
        }, closeDeleteConfirmModal),
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setCuratedAddToDelete(null);
  };

  const onEdit = useCallback((_id) => {
    router.push(`/admin/curatedAdd/edit/${_id}`);
  }, [router]);
  
  const handleUpload = (id) => {
    window.open(`/admin/curatedAdd/upload/images/${id}`, '_blank');
  };
 
  const rolesPermission = userRoles.filter(item => item.name == "Curated Add Management")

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
                {/* <EditButton onClick={() => onEdit(cell.row.original.id)} />
              <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
              <button className={styles.upload} onClick={() => handleUpload(cell.row.original.id)}> */}
                <EditButton onClick={() => onEdit(cell.row.original._id)} />
                <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                <button className={styles.upload} onClick={() => handleUpload(cell.row.original.id)}>
                  <FontAwesomeIcon icon={faUpload} />
                </button>
              </div>
            ) : (
              <>
                {rolesPermission && rolesPermission.map(role => (
                  <div key={role.roleId}>
                    {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original._id)} />}
                    {role.isDelete == 1 && <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />}
                    {role.isUpdate == 1 && <button className={styles.upload} onClick={() => handleUpload(cell.row.original._id)}>
                      <FontAwesomeIcon icon={faUpload} />
                    </button>}
                  </div>
                ))}
              </>
            )}
          </div>
        );
      },
    },
  ], [onEdit]);

  const mappedCuratedAdds = CURATED?.map((item) => {
    return {
      ...item,
      url: item.url || item.link || "",
      status: item.status || (item.is_active ? "Active" : "Inactive"),
      type: "CURATED",
    };
  });

  console.log("CURATED from Redux:", CURATED);
  console.log("Mapped Curated Adds:", mappedCuratedAdds);


  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Curated Add Management</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <>
        <ConfirmationModel
          showModal={!!curatedAddToDelete}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          // message={`Are you sure you want to delete the curated add ${curatedAddToDelete?.name}, Id: ${curatedAddToDelete?.id}`}
          message={`Are you sure you want to delete the curated add ${curatedAddToDelete?.name}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/curatedAdd",
                label: "Curated Add Management",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Curated Add Management</p>
                {/* <div>
                {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateCuratedAdd}>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Curated Add
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&

                          <Link href={pagePaths.adminCreateCuratedAdd}>
                            <Button className={styles.addButton}>
                              <MdAdd /> Add Curated Add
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
                    <Link style={{ color: "white" }} href="/admin/curatedAdd/add" >
                      <MdAdd /> Add Curated Add
                    </Link>
                  </Button>
                </div>
              </div>
              {mappedCuratedAdds?.length ? (
                <RTable columns={columns} data={mappedCuratedAdds || []} />
              ) : (
                <p className={styles.noRecordFoundMessage}>
                  No curated Add found, please add new Curated Add.
                </p>
              )}
            </Card>
          </div>
        </div>
      </>
    </AdminDashboardLayout>
  );
};

export default CuratedAddManagementPage;