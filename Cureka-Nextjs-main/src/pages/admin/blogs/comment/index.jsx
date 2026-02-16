import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Card from "../../../../components/Card";
import ConfirmationModel from "../../../../components/ConfirmationModel";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { blogCommentAction, fetchBlogsListUserComment } from "../../../../redux/action";
import AcceptButton from "../../../../components/AcceptButton";
import RejectButton from "../../../../components/RejectButton";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "../../../../layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../../components/Table/index"), { 
  ssr: false,
  loading: () => <div>Loading comments...</div>
});

const BlogCommentsPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { blogsComments } = useSelector((state) => state.admin);
  const [commentAction, setCommentAction] = useState({ 
    showModal: false, 
    id: null, 
    type: null 
  });

  // Handle comment actions (accept/reject)
  const handleActionClick = (commentId, actionType) => {
    setCommentAction({ showModal: true, id: commentId, type: actionType });
  };

  const confirmAction = () => {
    if (commentAction.id) {
      dispatch(blogCommentAction(
        { id: commentAction.id, action: commentAction.type },
        () => {
          // Refresh comments after action
          // dispatch(fetchBlogsListUserComment());
          dispatch(fetchBlogsListUserComment(Number(router.query.id)));
          setCommentAction({ showModal: false, id: null, type: null });
        }
      ));
    }
  };

  // Table columns configuration
  const columns = useMemo(() => [
    {
      Header: "ID",
      accessor: "id",
      width: 80
    },
    {
      Header: "Comment",
      accessor: "comment",
      Cell: ({ cell }) => (
        <span className={styles.titleColumn}>
          {cell.row.original.comment || "N/A"}
        </span>
      ),
    },
    {
      Header: "User",
      accessor: "user_name",
      Cell: ({ cell }) => (
        <span className={styles.titleColumn}>
          {cell.row.original.user_name || "Anonymous"}
        </span>
      ),
    },
    {
      Header: "Email",
      accessor: "user_email",
      Cell: ({ cell }) => (
        <span className={styles.titleColumn}>
          {cell.row.original.user_email || "N/A"}
        </span>
      ),
    },
    {
      Header: "Date",
      accessor: "commented_at",
      Cell: ({ cell }) => (
        <span>
          {dayjs(cell.row.original.commented_at).format("YYYY-MM-DD")}
        </span>
      ),
    },
    {
      Header: "Status",
      accessor: "is_approved",
      Cell: ({ cell }) => (
        <span className={cell.row.original.is_approved ? styles.approved : styles.pending}>
          {cell.row.original.is_approved ? "Approved" : "Pending"}
        </span>
      ),
    },
    {
      Header: "Actions",
      accessor: "actions",
      Cell: ({ cell }) => (
        <div className={styles.actionButtons}>
          <AcceptButton 
            onClick={() => handleActionClick(cell.row.original.id, 'accept')}
            disabled={cell.row.original.is_approved}
          />
          <RejectButton 
            onClick={() => handleActionClick(cell.row.original.id, 'reject')}
            disabled={!cell.row.original.is_approved}
          />
        </div>
      ),
    },
  ], []);

  // Format comments data
  const formattedComments = useMemo(() => {
    return blogsComments?.results?.map(comment => ({
      ...comment,
      commented_at: dayjs(comment.commented_at).format("YYYY-MM-DD")
    })) || [];
  }, [blogsComments]);

  // Initial data fetch
  // useEffect(() => {
  //   dispatch(fetchBlogsListUserComment());
  // }, [dispatch]);
  useEffect(() => {
  if (router.query.id) {
    dispatch(fetchBlogsListUserComment(Number(router.query.id))); 
  }
}, [dispatch, router.query.id]);


  return (
    <AdminDashboardLayout>
      <ConfirmationModel
        showModal={commentAction.showModal}
        ctaTitle={commentAction.type === 'reject' ? "Reject" : "Approve"}
        label="Confirm Action"
        message={`Are you sure you want to ${commentAction.type} this comment?`}
        hideModal={() => setCommentAction({ showModal: false, id: null, type: null })}
        confirmModal={confirmAction}
      />
      
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            { path: '/admin/blogs', label: 'Blogs' },
            { path: '/admin/blogs/comments', label: 'Comments' }
          ]}
        />
        
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <h3>Blog Comments</h3>
          </div>
          
          {formattedComments.length > 0 ? (
            <RTable
              columns={columns}
              data={formattedComments}
              className="mt-3"
            />
          ) : (
            <p className={styles.noComments}>No comments found</p>
          )}
        </Card>
      </div>
    </AdminDashboardLayout>
  );
};

export default BlogCommentsPage;