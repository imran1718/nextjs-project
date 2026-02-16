// src/pages/admin/standard-size/[id].jsx
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import {
  deleteStandardSizeList,
  fetchListStandardSize,
} from "@/redux/action";
import { setListStandardSize } from "@/redux/slices/admin.slice";
import { pagePaths } from "@/routes/constant";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import CategoryPageLayout from "@/layouts/CategoryPageLayout";

const RTable = dynamic(() => import("@/components/Table"), { ssr: false });

const StandardSizeManagementPage = () => {
  const { listStandardSize } = useSelector((state) => state.admin);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = router.query;

  const onDeleteButtonClicked = (listId) => {
    setCategoryToDelete(listId);
  };

  const onDeleteConfirmed = () => {
    if (categoryToDelete?.id && listStandardSize?.length) {
      dispatch(
        deleteStandardSizeList(categoryToDelete.id, () => {
          const updatedConcernsList = listStandardSize.filter(
            (item) => item.id !== categoryToDelete.id
          );
          dispatch(setListStandardSize(updatedConcernsList || []));
          setCategoryToDelete(null);
        })
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setCategoryToDelete(null);
  };

//   const onEdit = useCallback(
//     // (tableId) => {
//     //   const removeId = pagePaths.adminEditStandardArticalType.replace(":id", id);
//     //   const lastUrl = removeId.replace(":standardEdit", tableId);
//     //   router.push(lastUrl);
//     // },
//     (standardSizeId) => {
//         const editUrl = pagePaths.adminCreateStandardArticalType
//         .replace(":mode", "edit")
//         .replace(":id", standardSizeId);
//         router.push(editUrl);
//     },
//     [router]
//   );

const onEdit = (articleId, standardId) => {
  router.push(`/admin/standard-artical-type/edit/${articleId}/${standardId}`);
};

  const columns = useMemo(
    () => [
      {
        Header: "id",
        accessor: "id",
      },
      {
        Header: "Standard Size Title",
        accessor: "name",
      },
      {
        Header: "Status",
        accessor: "status",
        Cell: ({ cell }) => {
        const value = cell.row.original.status;
        // return value === "Active" ? "Active" : "Inactive";
        return (value === true || value === "true" || value === "Active") ? "Active" : "Inactive";
      },
      },
      {
        Header: "Actions",
        accessor: "Actions",
        Cell: ({ cell }) => {
            const rowData = cell.row.original;
          return (
            <>
              {/* <EditButton onClick={() => onEdit(cell.row.original.id)} /> */}
              <EditButton onClick={() => onEdit(rowData.artical_type_id, rowData.id)} />
              <DeleteButton
                // onClick={() => onDeleteButtonClicked(cell.row.original)}
                onClick={() => onDeleteButtonClicked(rowData)}
              />
            </>
          );
        },
      },
    ],
    [onEdit]
  );

useEffect(() => {
  if (id) {
    dispatch(fetchListStandardSize({ artical_type_id: id }));
  }
}, [dispatch, id]);

  const mappedSubSubSubcategories = listStandardSize?.map((item) => {
    return {
      ...item,
    };
  });

  return (
    <AdminDashboardLayout>
        <CategoryPageLayout>
    <>
      <ConfirmationModel
        showModal={!!categoryToDelete}
        ctaTitle={"Delete"}
        label={"Delete Confirmation"}
        message={`Are you sure you want to delete the standard artical type ${categoryToDelete?.name}, Id: ${categoryToDelete?.id}`}
        hideModal={closeDeleteConfirmModal}
        confirmModal={onDeleteConfirmed}
      />
      <div className={styles.container}>
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Standard Sizes List </p>
              <Button
                className={styles.addButton}
                onClick={() =>
                  router.push(
                    // pagePaths.adminCreateStandardArticalType.replace(":id", id)
                    pagePaths.adminCreateStandardArticalType.replace(":mode", "add").replace(":id", id)
                  )
                }
              >
                <MdAdd /> Add Standard size
              </Button>
            </div>
            {mappedSubSubSubcategories?.length ? (
              <RTable columns={columns} data={mappedSubSubSubcategories} />
            ) : (
              <p className={styles.noRecordFoundMessage}>
                No standard artical types found, please add new standard artical
                type.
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

export default StandardSizeManagementPage;
