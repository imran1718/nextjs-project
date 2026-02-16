"Use Client";
import _ from "lodash";
import { useCallback, useEffect, useMemo, useState } from "react";
import Button from "react-bootstrap/Button";
import { MdAdd } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
// import { Link, useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Card from "../../../components/Card";
import ConfirmationModel from "../../../components/ConfirmationModel";
import DeleteButton from "../../../components/DeleteButton/index";
import EditButton from "../../../components/EditButton/index";
import AdminBreadcrumbs from "../../../components/admin/AdminBreadcrumbs";
import {
  deleteEmployee,
  fetchEmployees,
  fetchAllRoles,
} from "../../../redux/action";
import { setEmployees } from "../../../redux/slices/admin.slice";
import { pagePaths } from "../../../routes/constant";
// import lazyLoadable from "../../../routes/lazyLoadable";
import dynamic from "next/dynamic";
import Head from "next/head";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";

const RTable = dynamic(() => import("../../../components/Table/index"), {
  ssr: false,
});

const EmployeesManagementPage = () => {
  const { employees } = useSelector((state) => state.admin);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const { roles, isAdminStatus, userRoles } = useSelector(
    (state) => state.auth
  );
  const [searchTerm, setSearchTerm] = useState("");
console.log(employees,'employees');
  const dispatch = useDispatch();
  const router = useRouter();

  const onDeleteButtonClicked = (brand) => {
    setEmployeeToDelete(brand);
  };

  const onDeleteConfirmed = () => {
    if (employeeToDelete?.id && employees?.length) {
      dispatch(
        deleteEmployee(employeeToDelete.id, () => {
          const updatedEmployeesList = employees.filter(
            (item) => item.id !== employeeToDelete.id
          );
          dispatch(setEmployees(updatedEmployeesList || []));
          setEmployeeToDelete(null);
        })
      );
    }
  };

  const closeDeleteConfirmModal = () => {
    setEmployeeToDelete(null);
  };

  const onEdit = useCallback(
    (id) => {
      router.push(`/admin/Employee/edit/${id}`);
    },
    [router]
  );

  console.log("roles from API:", roles);
  console.log("employee roles:", employees[0]?.roles);
  const getRoleNames = (rolesArray, rolesOfEmployee) => {
    if (!rolesOfEmployee || rolesOfEmployee.length === 0) {
      return "No Roles";
    }

    const roleNames = rolesOfEmployee
      .map((empRole) => {
        const role = rolesArray.find(
          (r) => String(r.id) === String(empRole.roleId)
        );
        return role ? role.name : null;
      })
      .filter(Boolean); // remove nulls

    const uniqueRoleNames = [...new Set(roleNames)];
    return uniqueRoleNames.length ? uniqueRoleNames.join(", ") : "No Roles";
  };

  const rolesPermission = userRoles.filter(
    (item) => item.name == "Employees Management"
  );

  const columns = useMemo(
    () => [
      {
        Header: "ID",
        accessor: "id",
      },
      {
        Header: "Name",
        accessor: "name",
        Cell: ({ cell }) => {
          return (
            <span className={styles.titleColumn}>
              {`${cell.row.original.first_name} ${cell.row.original.last_name}`}
            </span>
          );
        },
      },
      {
        Header: "Roles",
        accessor: "roles",
        Cell: ({ cell }) => {
          const rolesOfEmployee = cell.row.original.roles || [];
          return (
            <span className={styles.titleColumn}>
              {getRoleNames(roles, rolesOfEmployee)}
            </span>
          );
        },
      },
      {
        Header: "Created By",
        accessor: "created_by",
      },
      {
        Header: "Status",
        accessor: "status",
        Cell: ({ cell }) => {
          const status = cell.row.original.status;
          return (
            <span
              className={
                status?.toLowerCase() === "active"
                  ? styles.activeStatus
                  : styles.inactiveStatus
              }
            >
              {status || "N/A"}
            </span>
          );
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
                  <EditButton onClick={() => onEdit(cell.row.original.id)} />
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
                            onClick={() => onEdit(cell.row.original.id)}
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
    [onEdit, roles, isAdminStatus, rolesPermission]
  );

  useEffect(() => {
    dispatch(fetchEmployees());
    dispatch(fetchAllRoles());
  }, [dispatch]);

  // const mappedEmployees = employees.map((item) => {
  //   return {
  //     ...item,
  //   };
  // });
  const mappedEmployees = useMemo(() => {
    if (!searchTerm.trim()) return employees;

    const lowercasedSearchTerm = searchTerm.toLowerCase();

    return employees.filter((au) => {
      const firstName = au.first_name?.toLowerCase() ?? "";
      const lastName = au.last_name?.toLowerCase() ?? "";
      const id = au.id?.toString().toLowerCase() ?? "";
      return (
        firstName.includes(lowercasedSearchTerm) ||
        lastName.includes(lowercasedSearchTerm) ||
        id.includes(lowercasedSearchTerm)
      );
    });
  }, [employees, searchTerm]);

  return (
    <AdminDashboardLayout>
      <Head>
        <title>Cureka | Employee Management</title>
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
          showModal={!!employeeToDelete}
          ctaTitle={"Delete"}
          label={"Delete Confirmation"}
          message={`Are you sure you want to delete the employee ${employeeToDelete?.name}, Id: ${employeeToDelete?.id}`}
          hideModal={closeDeleteConfirmModal}
          confirmModal={onDeleteConfirmed}
        />
        <div className={styles.container}>
          <AdminBreadcrumbs
            items={[
              {
                path: "/admin/Employee",
                label: "Employees Management",
              },
            ]}
          />
          <div>
            <Card className={styles.card}>
              <div className={styles.cardHeader}>
                <p className={styles.title}>Employee Management</p>

                <div>
                  {/* {isAdminStatus == 1 ? (
                  <Link href={pagePaths.adminCreateEmployee}>
                    <Button className={styles.addButton}>
                      <MdAdd /> Add Employees
                    </Button>
                  </Link>
                ) : (
                  <>
                    {rolesPermission && rolesPermission.map(role => (
                      <div key={role.roleId}>
                        {role.isAdd == 1 &&
                          <Link href={pagePaths.adminCreateEmployee}>
                            <Button className={styles.addButton}>
                              <MdAdd /> Add Employees
                            </Button>
                          </Link>
                        }
                      </div>
                    ))}
                  </>
                )} */}
                  <Button asChild className={styles.addButton}>
                    <Link style={{ color: "white" }} href="/admin/Employee/add">
                      <MdAdd /> Add Employees
                    </Link>
                  </Button>
                </div>
              </div>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
              {mappedEmployees?.length ? (
                <RTable columns={columns} data={mappedEmployees || []} />
              ) : (
                <p className={styles.noRecordFoundMessage}>
                  No Employee found, please add new employee.
                </p>
              )}
            </Card>
          </div>
        </div>
      </>
    </AdminDashboardLayout>
  );
};

export default EmployeesManagementPage;
