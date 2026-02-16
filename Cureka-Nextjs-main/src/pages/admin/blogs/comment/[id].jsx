
"use client";

import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Card from "@/components/Card";
import ConfirmationModel from "@/components/ConfirmationModel";
import AdminBreadcrumbs from "@/components/admin/AdminBreadcrumbs";
import { blogCommentAction, fetchBlogsListUserComment } from "@/redux/action";
import { setBlogs } from "@/redux/slices/customer.slice";
import { pagePaths } from "@/routes/constant";
import AcceptButton from "@/components/AcceptButton";
import RejectButton from "@/components/RejectButton";
import DeleteButton from "@/components/DeleteButton";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";

// Dynamically import table
const RTable = dynamic(() => import("@/components/Table/index"), { ssr: false });

export default function AdminBlogsPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const { blogsComments } = useSelector((state) => state.admin);
  const { nestedCategories } = useSelector((state) => state.customer);

  const id = params?.id;
  const [blogToDelete, setBlogToDelete] = useState({ isShow: null, id: null, type: null });
  const [category, setCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search_term") || "");

  const onDeleteButtonClicked = (blogId, type) => {
    setBlogToDelete({ isShow: true, id: blogId, type });
  };

  const onDeleteConfirmed = () => {
    if (blogToDelete?.id && blogsComments?.results.length) {
      dispatch(
        blogCommentAction({ id: blogToDelete.id, action: blogToDelete?.type }, () => {
          const updatedBlogsList = blogsComments?.results?.filter((item) => item.id !== blogToDelete.id);
          dispatch(setBlogs(updatedBlogsList || []));
          setBlogToDelete(null);
          router.push("/admin/blogs");
        })
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setBlogToDelete({ isShow: false, id: null, type: null });
  };

  const onEdit = useCallback(
    (id, replay = "edit") => {
      if (replay === "replay") {
        router.push(pagePaths.adminCreateBlogsComment.replace(":id", id));
        return;
      }
      router.push(pagePaths.adminCreateBlogsEdit.replace(":id", id));
    },
    [router]
  );

  const columns = useMemo(
    () => [
      { Header: "Id", accessor: "id" },
      {
        Header: "User comment",
        accessor: "comment",
        Cell: ({ cell }) => (
          <span className={styles.titleColumn}>
            {cell.row.original.comment || "N/A"}
          </span>
        ),
      },
      {
        Header: "User Name",
        accessor: "user_name",
        Cell: ({ cell }) => (
          <span className={styles.titleColumn}>
            {cell.row.original.user_name || "N/A"}
          </span>
        ),
      },
      {
        Header: "User Email",
        accessor: "user_email",
        Cell: ({ cell }) => (
          <span className={styles.titleColumn}>
            {cell.row.original.user_email || "N/A"}
          </span>
        ),
      },
      { Header: "Comment Date", accessor: "commented_at" },
      {
        Header: "Status",
        accessor: "is_approved",
        Cell: ({ cell }) => {
          const isApproved = cell.row.original.is_approved === 1;
          return <span>{isApproved ? "Approved" : "Waiting"}</span>;
        },
      },
      {
        Header: "Actions",
        accessor: "Actions",
        Cell: ({ cell }) => (
          <>
            <AcceptButton onClick={() => onDeleteButtonClicked(cell.row.original.id, "accept")} />
            <RejectButton onClick={() => onDeleteButtonClicked(cell.row.original.id, "reject")} />
            <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original.id, 'delete')} />
          </>
        ),
      },
    ],
    [onEdit]
  );

  useEffect(() => {
    if (id) {
      dispatch(fetchBlogsListUserComment(id));
    }
  }, [id, dispatch]);

  const blogTitle = blogsComments?.results?.[0]?.blog_title || "";   // Get blog title from the first comment if available

  const mappedBlogs = blogsComments?.results?.map((item) => ({
    ...item,
    blog_date: dayjs(item.blog_date).format("YYYY-MM-DD"),
  }));

  function handleSearch(event) {
    setSearchTerm(event.target.value);
  }

  const onSearchClicked = () => {
    let searchPageUrl = `${pagePaths.products}?search_term=${searchTerm}`;
    if (category?.id) {
      searchPageUrl += `&category_id=${category.id}`;
    }
    router.push(searchPageUrl);
  };

  const onSearchFormSubmit = (e) => {
    e.preventDefault();
    onSearchClicked();
  };

  useEffect(() => {
    const categoryId = searchParams.get("category_id") || "";
    if (nestedCategories?.length && categoryId) {
      const categoryItem = nestedCategories.find((item) => item.id === Number(categoryId));
      setCategory(categoryItem || null);
    }
  }, [nestedCategories, searchParams]);

  return (
    <>
      <AdminDashboardLayout>
        <Head>
          <title>Blog comment</title>
          <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
          <link rel="icon" href="/fav.png" />
          <meta property="og:type" content="website" />
          <meta property="og:title" content="Cureka" />
          <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
          <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
        </Head>
        <ConfirmationModel
          showModal={blogToDelete?.isShow}
          ctaTitle={blogToDelete?.type === "reject" ? "Reject" : "Accept"}
          label={"Message"}
          message={`Are you sure you want to ${blogToDelete?.type === "reject" ? "reject" : "accept"} the user message, Id: ${blogToDelete?.id}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
          type={blogToDelete?.type}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              { path: "/admin/blogs", label: "Blogs" },
              { path: "/admin/blogs", label: mappedBlogs?.[0]?.blog_title || "" },
              // ...(blogTitle ? [{ label: blogTitle }] : []),
            ]}
          />
          {/* <AdminBreadcrumbs
                    items={[
                        {
                            path: pagePaths.adminDashboard,
                            label: "Dashboard",
                        },
                        {
                            path: pagePaths.adminBlogs,
                            label: "Blogs",
                        },
                        {
                            label: blogTitle,
                            isLast: true
                        },
                    ]}
                /> */}
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Blog comment page</p>
              </div>
              {mappedBlogs?.length ? (
                <RTable columns={columns} data={mappedBlogs} />
              ) : (
                <p className={styles.noRecordFoundMessage}>No blog comments found.</p>
              )}
            </Card>
          </div>
        </div>
      </AdminDashboardLayout>
    </>
  );
}
