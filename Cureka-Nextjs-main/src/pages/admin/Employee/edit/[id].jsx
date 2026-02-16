"use client";
import _ from "lodash";
import { useEffect, useState } from "react";
import { Button, FormGroup, Row, Col } from "react-bootstrap";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import {
  createEmployee,
  fetchAllRoles,
  fetchEmployees,
  updateEmployee,
} from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import styles from "../add/styles.module.scss";
import axios from "axios";
import { env } from "../../../../config/env.config";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";

const staticSubMenus = ["Add", "Update", "Delete"];

const UserRoleManagement = () => {
  const router = useRouter();
  const params = useParams();
  // const { id } = params;
  const id = params?.id;
  console.log(id, "id from useParams");

  const dispatch = useDispatch();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("Active");
  const [selectedRoles, setSelectedRoles] = useState([]);
  const { roles, adminEmail } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  console.log(id, "id");

  useEffect(() => {
  setIsMounted(true);
}, []);


  useEffect(() => {
  dispatch(fetchAllRoles());

  const fetchEditData = async () => {
    if (!id) return;

    try {
      const token = localStorage.getItem("adminToken");
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      const response = await axios.get(
        `${env.REACT_SERVER_BASE_URL}/api/v1/adminusers/employees/${id}`
      );

      const data = response.data.data;

      setFirstName(data.first_name || "");
      setLastName(data.last_name || "");
      setEmail(data.email || "");
      setPassword(data.password || "");
      setStatus(data.status || "Active");
      setSelectedRoles(
          (data.roles || []).map((role) => ({
            ...role,
            roleId: String(role.roleId), 
          }))
        );
 

      setIsDataLoaded(true);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  fetchEditData();
}, [dispatch, id]);

  const handleRoleSelect = (e, roleId) => {
    const checked = e.target.checked;
    if (checked) {
      setSelectedRoles((prevRoles) => [
        ...prevRoles,
        { roleId: roleId, isAdd: false, isUpdate: false, isDelete: false },
      ]);
    } else {
      setSelectedRoles((prevRoles) =>
        prevRoles.filter((role) => role.roleId !== roleId)
      );
    }
  };

  const handleSubmit = async (e) => {
    const newRole = {
      roleId: 2,
      isAdd: 0,
      isUpdate: 0,
      isDelete: 0,
    };
    selectedRoles.push(newRole);

    e.preventDefault();

    try {
      const formData = {
        email: email,
        // password: password,
        first_name: firstName,
        last_name: lastName,
        status: status,
        updated_by: adminEmail,
        roles: selectedRoles,
      };

      console.log(formData, "editdata");

      dispatch(
        updateEmployee(
          id,
          { ...formData },
          () => {
            setLoading(false);
            router.push("/admin/Employee");
          },
          () => {
            setLoading(false);
          }
        )
      );
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <AdminDashboardLayout>
        <Head>
        <title>Cureka | Edit Employee</title>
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
              path: "/admin/Employee",
              label: "Employees Management",
            },
            {
              path: "/admin/Employee/edit",
              label: "Edit Employee",
            },
          ]}
        />
        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Employee Details</p>
            </div>
            <Form onSubmit={handleSubmit} className={styles.formItems}>
              {isDataLoaded && (
                <>
              <FormGroup>
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </FormGroup>

              <FormGroup>
                <Form.Label>Roles</Form.Label>
                <Row>
                 {isMounted &&
                        roles &&
                        roles.map((menu) => {
                          // Check if this role is already assigned to the user
                          const assignedRole = selectedRoles.find(
                            (role) => String(role.roleId) === String(menu.id)
                          );
 
                          return (
                            <Col key={menu.id} sm={3}>
                              <Form.Check
                                type="checkbox"
                                label={menu.name}
                                id={`menu-${menu.id}`}
                                checked={!!assignedRole}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    // Add this role
                                    setSelectedRoles([
                                      ...selectedRoles,
                                      {
                                        roleId: String(menu.id),
                                        isAdd: false,
                                        isUpdate: false,
                                        isDelete: false,
                                      },
                                    ]);
                                  } else {
                                    // Remove this role
                                    setSelectedRoles(
                                      selectedRoles.filter(
                                        (role) =>
                                          String(role.roleId) !==
                                          String(menu.id)
                                      )
                                    );
                                  }
                                }}
                              />
 
                              {/* Render submenus only if role is selected */}
                              {assignedRole && (
                                <div style={{ paddingLeft: "20px" }}>
                                  {staticSubMenus.map((subMenu) => (
                                    <Form.Check
                                      key={`${menu.id}-${subMenu}`}
                                      type="checkbox"
                                      label={subMenu}
                                      id={`submenu-${menu.id}-${subMenu}`}
                                      checked={!!assignedRole[`is${subMenu}`]}
                                      onChange={() => {
                                        const updatedRoles = selectedRoles.map(
                                          (role) =>
                                            String(role.roleId) ===
                                            String(menu.id)
                                              ? {
                                                  ...role,
                                                  [`is${subMenu}`]:
                                                    !role[`is${subMenu}`],
                                                }
                                              : role
                                        );
                                        setSelectedRoles(updatedRoles);
                                      }}
                                    />
                                  ))}
                                </div>
                              )}
                            </Col>
                          );
                        })}
                </Row>
              </FormGroup>

              <FormGroup>
                <Form.Label>Status</Form.Label>
                <Form.Control
                  as="select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </Form.Control>
              </FormGroup>

              <Button type="submit" className={styles.submitButton}>
                Submit
              </Button>
              </>)}
            </Form>
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
};

export default UserRoleManagement;
