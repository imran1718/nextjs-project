"Use Client"
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import AcceptButton from "../../../components/AcceptButton";
import Card from "../../../components/Card";
import RejectButton from "../../../components/RejectButton";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { editReviewStatus, fetchRatingAndReview } from "../../../redux/action";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";
import { actions } from "react-table";


const RTable = dynamic(() => import("../../../components/Table/index"),{
  ssr:false,
});

const AdminRatingAndReviewPage = () => {
  const { ratingAndReviews } = useSelector((state) => state.admin);
  const [searchTerm, setSearchTerm] = useState('');
  const dispatch = useDispatch();
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);

  const onEdit = (id, status) => {
    editReviewStatus(id, status).then((rep) => {
      if (rep.status === 200) {
        dispatch(fetchRatingAndReview());
      }
    })
  };
  const rolesPermission = userRoles.filter(item => item.name == "RatingAndReview")

  const columns = useMemo(() => [
    {
      Header: "Id",
      accessor: "id",
    },
    {
      Header: "Product Name",
      accessor: "vendor_article_name",
    },
    {
      Header: "Review Comment",
      accessor: "comments",
    },
    {
      Header: "Rating",
      accessor: "rating",
    },
    {
      Header: "Status",
      accessor: "status",
    },
    {
      Header: "Actions",
      accessor: "Actions",
      Cell: ({ cell }) => {
        const { status, id } = cell.row.original; 

        return (
          <div>
            {isAdminStatus == 1 ? (
              <div className="d-flex">
                {status !== "Approved" && (
                  // <AcceptButton onClick={() => onEdit(cell.row.original.id, "Approved")} />
                  <AcceptButton onClick={() => onEdit(id, "Approved")} />
                )}
                {status === "Approved" && (
                  // <RejectButton onClick={() => onEdit(cell.row.original.id, "Rejected")} />
                  <RejectButton onClick={() => onEdit(id, "Rejected")} />
                )}
              </div>
            ) : (
              <>
                {rolesPermission &&
                  rolesPermission.map((role) => (
                    <div key={role.roleId} className="d-flex">
                      {role.isUpdate == 1 && status !== "Approved" && (
                        // <AcceptButton onClick={() => onEdit(cell.row.original.id, "Approved")} />
                        <AcceptButton onClick={() => onEdit(id, "Approved")} />
                      )}
                      {role.isDelete == 1 && status === "Approved" && (
                        // <RejectButton onClick={() => onEdit(cell.row.original.id, "Rejected")} />
                        <RejectButton onClick={() => onEdit(id, "Rejected")} />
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
    [onEdit],
  );

  useEffect(() => {
    dispatch(fetchRatingAndReview());
  }, [dispatch]);

  // const mappedRateAndReview = useMemo(() => {
  //   if (!searchTerm.trim()) return ratingAndReviews;

  //   return ratingAndReviews.filter(item =>
  //     item && item.vendor_article_name?.toLowerCase().includes(searchTerm.toLowerCase())

  //   );
  // }, [ratingAndReviews, searchTerm]);

  const mappedRateAndReview = useMemo(() => {
  const data = ratingAndReviews.map(review => ({
    id: review.id,
    vendor_article_name: review.productId?.vendor_article_name || 'N/A',
    comments: review.comments,
    rating: review.rating,
    status: review.status,
    actions: review.actions
  }));

  if (!searchTerm.trim()) return data;

  return data.filter(item =>
    item && item.vendor_article_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
}, [ratingAndReviews, searchTerm]);

  return (
    <AdminDashboardLayout>
        <Head>
        <title>Cureka | Rating and Review Management</title>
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
            path: "/admin/ratingAndReview",
            label: "RatingAndReview",
          },
        ]}
      />
      <div>

        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <p className={styles.title}>Rating and Review Management</p>
          </div>

          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          {mappedRateAndReview?.length ? (
            <RTable columns={columns} data={mappedRateAndReview} />
          ) : (
            <p className={styles.noRecordFoundMessage}>No Rating and Reviews found, please add new blog.</p>
          )}
        </Card>
      </div>
    </div>
    </AdminDashboardLayout>
  );
};

export default AdminRatingAndReviewPage;
