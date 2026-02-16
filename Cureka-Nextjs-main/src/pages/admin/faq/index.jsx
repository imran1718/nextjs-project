import moment from "moment";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
// import { Link, useNavigate } from "react-router-dom";
import Link from "next/link";
import { useRouter } from "next/router";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteFaqs, getAllFaqs } from "../../../redux/action";
import { setFaqs } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import Head from "next/head";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"), {
  ssr: false,
});

const FaqManagementPage = () => {
  const { faqs } = useSelector((state) => state.admin);
  const [deleteFaq, setDeleteFaq] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  const router = useRouter();
  const dispatch = useDispatch();

  //   useEffect(() => {
  //   dispatch(getAllFaqs((res) => {
  //     if (res) {
  //       // flatten all category arrays into one list
  //       const allFaqs = Object.values(res)
  //       .flat()
  //       .map((faq) => ({
  //         ...faq,
  //         // _id: faq.id,
  //         }));
  //       dispatch(setFaqs(allFaqs));
  //     }
  //   }));
  // }, [dispatch]);

  useEffect(() => {
    (async () => {
      const allFaqs = await getAllFaqs();
      console.log("Fetched FAQs:", allFaqs); // 🔹 check if array is coming
      dispatch(setFaqs(allFaqs));
    })();
  }, [dispatch]);

  const onDeleteButtonClicked = (faq) => {
    setDeleteFaq(faq);
  };

  const onDeleteConfirmed = () => {
    if (deleteFaq?._id && faqs?.length) {
      deleteFaqs(deleteFaq._id, () => {
        const updatedFaqsList = faqs.filter(
          (item) => item._id !== deleteFaq._id
        );
        dispatch(setFaqs(updatedFaqsList || []));
        setDeleteFaq(null);
      });
    }
  };

  const onEdit = useCallback(
    (id,) => {
      // router.push(pagePaths.adminCreateFaqEdit.replace(":id", id));
      router.push(`/admin/faq/edit/${id}`);
    },
    [router]
  );

  const closeDeleteConfirmModal = () => {
    setDeleteFaq(null);
  };
  const rolesPermission = userRoles.filter(
    (item) => item.name == "FAQ Management"
  );
  const columns = useMemo(
    () => [
      {
        Header: "Id",
        accessor: "_id",
      },
      {
        Header: "Type",
        accessor: "type",
      },
      {
        Header: "Question",
        accessor: "question",
      },
      {
        Header: "Date",
        accessor: "created_at",
        Cell: ({ cell }) => {
          return (
            <span className={styles.titleColumn}>
              {moment(cell.row.original.created_at).format("ll")}
            </span>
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

  const mappedFaqs = useMemo(() => {
    if (!searchTerm.trim()) return faqs;

    return faqs.filter(
      (faq) =>
        faq.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        faq.status.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [faqs, searchTerm]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | FAQ Management</title>
        <meta
          name="description"
          content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts."
        />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta
          property="og:description"
          content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts."
        />
        <meta
          property="og:image"
          content="https://beta.cureka.com/src/assets/images/logo.svg"
        />
      </Head>
      <>
        <ConfirmationModel
          showModal={!!deleteFaq}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          message={`Are you sure you want to delete the faq ${deleteFaq?.name}, Id: ${deleteFaq?.id}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/faq",
                label: "FAQ Management",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>FAQ Management</p>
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
                    <Link href={pagePaths.adminCreateFaq}>
                      <Button className={styles.addButton}>
                        <MdAdd /> Add FAQ
                      </Button>
                    </Link>
                  ) : (
                    <>
                      {rolesPermission && rolesPermission.map(role => (
                        <div key={role.roleId}>
                          {role.isAdd == 1 &&
                            <Link href={pagePaths.adminCreateFaq}>
                              <Button className={styles.addButton}>
                                <MdAdd /> Add FAQ
                              </Button>
                            </Link>
                          }
                        </div>
                      ))}
                    </>
                  )} */}
                  <Button asChild className={styles.addButton}>
                    <Link style={{ color: "white" }} href="/admin/faq/add">
                      <MdAdd /> Add FAQ
                    </Link>
                  </Button>
                </div>
              </div>

              {mappedFaqs?.length ? (
                <RTable columns={columns} data={mappedFaqs} />
              ) : (
                <p className={styles.noRecordFoundMessage}>
                  No faqs found, please add new faq.
                </p>
              )}
            </Card>
          </div>
        </div>
      </>
    </AdminDashboardLayout>
  );
};

export default FaqManagementPage;
