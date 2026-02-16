import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import ReplayButton from "../../../components/ReplayButton";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import { deleteBlog, fetchBlogs } from "../../../redux/action";
import { setBlogs } from "../../../redux/slices/customer.slice";
import { pagePaths } from "../../../routes/constant";
import styles from "./styles.module.css";
import AdminDashboardLayout from "../../../layouts/AdminDashboardLayout";
import Head from "next/head";

const RTable = dynamic(() => import("../../../components/Table/index"), { ssr: false });

const AdminBlogsPage = () => {
  const { blogs } = useSelector((state) => state.admin);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [category, setCategory] = useState(null);
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const { isAdminStatus, userRoles } = useSelector((state) => state.auth);
  const { nestedCategories } = useSelector((state) => state.customer);
  // const canAdd =
  //   isAdminStatus === 1 ||
  //   (Array.isArray(rolesPermission) && rolesPermission.some((r) => r?.isAdd === 1));
  const onDeleteButtonClicked = (blog) => {
    setBlogToDelete(blog);
  };
  const dispatch = useDispatch();
  const onDeleteConfirmed = () => {
    if (blogToDelete?._id) {
      dispatch(
        deleteBlog(blogToDelete._id, () => {
          dispatch(fetchBlogs());
          setBlogToDelete(null);
        })
      );
    }
  };


  const closeDeleteConfirmModal = () => {
    setBlogToDelete(null);
  };

  const onEdit = useCallback(
    (id, replay = 'edit') => {
      console.log(id, 'id')
      if (replay === 'replay') {
        // router.push(pagePaths.adminBlogsComment.replace(":id", id));
        router.push(`/admin/blogs/comment/${id}`);
        return;
      }
      window.open(`/admin/blogs/edit/${id}`, "_blank");
    },
    [router],
  );


  const rolesPermission = userRoles.filter(item => item.name == "Blogs");
  // const dispatch = useDispatch();

  const columns = useMemo(
    () => [
      {
        Header: "Id",
        accessor: "id",
      },
      {
        Header: "Title",
        accessor: "title",
        Cell: ({ cell }) => {
          return <span className={styles.titleColumn}>{cell.row.original.title}</span>;
        },
      },
      {
        Header: "Date",
        accessor: "blog_date",
        Cell: ({ cell }) => {
          return <span>{dayjs(cell.row.original.blog_date).format("YYYY-MM-DD")}</span>;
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
                  <ReplayButton onClick={() => onEdit(cell.row.original.id, 'replay')} />
                  <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />
                </div>
              ) : (
                <>
                  {rolesPermission && rolesPermission.map(role => (
                    <div key={role.roleId}>
                      {role.isUpdate == 1 && <EditButton onClick={() => onEdit(cell.row.original._id)} />}
                      {role.isUpdate == 1 && <ReplayButton onClick={() => onEdit(cell.row.original._id, 'replay')} />}
                      {role.isDelete == 1 && <DeleteButton onClick={() => onDeleteButtonClicked(cell.row.original)} />}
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
    dispatch(fetchBlogs());
  }, [dispatch]);

  function handleSearch(event) {
    setSearchTerm(event.target.value);
  }

  const onSearchClicked = () => {
    let searchPageUrl = `${pagePaths.adminBlogs}?search_term=${searchTerm}`;
    if (category?.name) {
      searchPageUrl += `&category_id=${category?.id}`;
    }
    router.push(searchPageUrl);
  };

  const onSearchFormSubmit = (e) => {
    e.preventDefault();
    onSearchClicked();
  };

  // useEffect(() => {
  //   if (blogs) {
  //   }
  // }, [blogs]);
  // console.log("Blogs state:", blogs);

  useEffect(() => {
    const categoryId = router.query.category_id || "";
    if (nestedCategories?.length && categoryId) {
      const category = nestedCategories.find((item) => item.id === Number(categoryId));
      setCategory(category || null);
    }
  }, [nestedCategories, router.query]);

  const mappedBlogs = useMemo(() => {
    if (!searchTerm.trim()) return blogs || [];

    return blogs.filter(blog =>
      blog.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [blogs, searchTerm]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka/Blogs Management</title>
        <meta name="description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <link rel="icon" href="/fav.png" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Cureka" />
        <meta property="og:description" content="Cureka is one of the leading online healthcare store dealing with the best in class home health careproducts." />
        <meta property="og:image" content="https://beta.cureka.com/src/assets/images/logo.svg" />
      </Head>
      <>
        <ConfirmationModel
          showModal={!!blogToDelete}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          message={`Are you sure you want to delete the blog ${blogToDelete?.title}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/blogs",
                label: "Blogs",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Blogs Management</p>
              </div>
              <div className="d-flex">
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={styles.searchInput}
                />
                {/* <div className="ml-auto">
                  {isAdminStatus == 1 ? (
                    <Link href="/admin/blogs/add">
                      <Button className={styles.addButton}>
                        <MdAdd /> Add Blog
                      </Button>
                    </Link>
                  ) : (
                    <>
                      {rolesPermission && rolesPermission.map(role => (
                        <div key={role.roleId}>
                          {role.isAdd == 1 &&
                            <Link href="/admin/blogs/add">
                              <Button className={styles.addButton}>
                                <MdAdd /> Add Blog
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
                    <Link style={{ color: "white" }} href="/admin/blogs/add" >
                      <MdAdd /> Add Blog
                    </Link>
                  </Button>
                </div>
              </div>
              {mappedBlogs?.length > 0 ? (
                <RTable columns={columns} data={mappedBlogs} />
              ) : (
                <p className={styles.noRecordFoundMessage}>No blogs found, please add new blog.</p>
              )}
            </Card>
          </div>
        </div>
      </>
    </AdminDashboardLayout>
  );
};

export default AdminBlogsPage;