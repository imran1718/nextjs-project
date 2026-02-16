"use client";
import _ from "lodash";
import { useEffect, useState } from "react";
import { Button, FormGroup, Row, Col } from "react-bootstrap";
import Form from "react-bootstrap/Form";
import { useDispatch, useSelector } from "react-redux";
// import { useRouter } from "next/router";
import { useRouter } from "next/navigation";
import Card from "../../../../components/Card";
import AdminBreadcrumbs from "../../../../components/admin/AdminBreadcrumbs";
import { createEmployee, fetchAllRoles } from "../../../../redux/action";
import { pagePaths } from "../../../../routes/constant";
import styles from "./styles.module.scss";
import AdminDashboardLayout from "@/layouts/AdminDashboardLayout";
import Head from "next/head";

const staticSubMenus = ["Add", "Update", "Delete"];

const UserRoleManagement = () => {
  const dispatch = useDispatch();
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("Active");
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [loading, setLoading] = useState(false);

  const { roles, adminEmail } = useSelector((state) => state.auth);

  // -------------------- FETCH ROLES --------------------
  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);

  // -------------------- ROLE SELECTION --------------------
  const handleRoleSelect = (e, id) => {
    const checked = e.target.checked;
    if (checked) {
      setSelectedRoles((prevRoles) => [
        ...prevRoles,
        { roleId: id, isAdd: false, isUpdate: false, isDelete: false },
      ]);
    } else {
      setSelectedRoles((prevRoles) =>
        prevRoles.filter((role) => role.roleId !== id)
      );
    }
  };

  // -------------------- FORM SUBMIT --------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        status,
        created_by: adminEmail,
        roles: selectedRoles.map((role) => ({
          ...role,
          isAdd: role.isAdd ? 1 : 0,
          isUpdate: role.isUpdate ? 1 : 0,
          isDelete: role.isDelete ? 1 : 0,
        })),
      };

      console.log("Submitting payload:", formData); // Debug payload

      //   dispatch(
      //     createEmployee(
      //       formData,
      //       () => {
      //         setLoading(false);
      //         router.push(pagePaths.adminEmployee);
      //       },
      //       (err) => {
      //         setLoading(false);
      //         console.error("Create employee failed:", err);
      //       }
      //     )
      //   );
      dispatch(
        createEmployee(
          formData,
          (res) => {
            // FIX: even if backend sets error:true, still handle success by message
            // if (res?.message?.toLowerCase().includes("success")) {
            if (res?.error === false && res?.data?.id) {
              setLoading(false);
              router.push("/admin/Employee");
            } else {
              setLoading(false);
              console.error("Unexpected response:", res);
            }
          },
          (err) => {
            setLoading(false);
            console.error("Create employee failed:", err);
          }
        )
      );
    } catch (error) {
      setLoading(false);
      console.error("Unexpected error:", error);
    }
  };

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
      <div className={styles.container}>
        <AdminBreadcrumbs
          items={[
            { 
              path: "/admin/Employee", 
              label: "Employees Management" 
            },
            { 
              path: "/admin/Employee/add", 
              label: "Create Employee", 
              // label: isEditPage ? "Edit Employee" : "Create Employee",
            },
          ]}
        />

        <div>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <p className={styles.title}>Add Employee Details</p>
            </div>

            <Form onSubmit={handleSubmit} className={styles.formItems}>
              {/* First Name */}
              <FormGroup>
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </FormGroup>

              {/* Last Name */}
              <FormGroup>
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </FormGroup>

              {/* Email */}
              <FormGroup>
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </FormGroup>

              {/* Password */}
              <FormGroup>
                <Form.Label>Password</Form.Label>
                <Form.Control
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </FormGroup>

              {/* Roles */}
              <FormGroup>
                <Form.Label>Roles</Form.Label>
                <Row>
                  {roles &&
                    roles.map((menu) => (
                      <Col key={menu.id} sm={3}>
                        <Form.Check
                          type="checkbox"
                          label={menu.name}
                          id={`menu-${menu.id}`}
                          checked={selectedRoles.some(
                            (role) => role.roleId === menu.id
                          )}
                          onChange={(e) => handleRoleSelect(e, menu.id)}
                        />

                        {/* If role is selected, show submenus */}
                        {selectedRoles.some(
                          (role) => role.roleId === menu.id
                        ) && (
                          <div style={{ paddingLeft: "20px" }}>
                            {staticSubMenus.map((subMenu) => (
                              <Form.Check
                                key={`${menu.id}-${subMenu}`}
                                type="checkbox"
                                label={subMenu}
                                id={`submenu-${menu.id}-${subMenu}`}
                                checked={
                                  selectedRoles.find(
                                    (role) => role.roleId === menu.id
                                  )[`is${subMenu}`]
                                }
                                onChange={() => {
                                  const updatedRoles = selectedRoles.map(
                                    (role) =>
                                      role.roleId === menu.id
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
                    ))}
                </Row>
              </FormGroup>

              {/* Status */}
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

              {/* Submit Button */}
              <Button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </Button>
            </Form>
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
};

export default UserRoleManagement;
