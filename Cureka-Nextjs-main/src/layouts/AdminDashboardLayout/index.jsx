// import { useEffect } from "react";
// import { useSelector } from "react-redux";
// import { Outlet, useNavigate } from "react-router-dom";
// import AdminFooter from "../../components/admin/AdminFooter";
// import AdminHeader from "../../components/admin/AdminHeader";
// import Sidebar from "../../components/admin/Sidebar";
// import { pagePaths } from "../../routes/constant";
// import styles from "./styles.module.scss";

// const AdminDashboardLayout = () => {
//   const { isLoggedIn } = useSelector((state) => state.auth);
//   const navigate = useNavigate();

//   useEffect(() => {
//     if (!isLoggedIn) {
//       navigate(pagePaths.adminLogin);
//     }
//   }, [isLoggedIn, navigate]);

//   return (
//     <>
//       <AdminHeader />
//       <div className={styles.container}>
//         <Sidebar />
//         <div id="admin-main" className={styles.main}>
//           <Outlet />
//           <AdminFooter />
//         </div>
//       </div>
//     </>
//   );
// };

// export default AdminDashboardLayout;
"use client";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import AdminFooter from "../../components/admin/AdminFooter";
import AdminHeader from "../../components/admin/AdminHeader";
import Sidebar from "../../components/admin/Sidebar";
import { pagePaths } from "../../routes/constant";
import styles from "./styles.module.scss";
 
const AdminDashboardLayout = ({ children }) => {
  const { isLoggedIn } = useSelector((state) => state.auth);
  const router = useRouter();
 
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace(pagePaths.adminLogin);
    }
  }, [isLoggedIn, router]);
 
  return (
    <>
      <AdminHeader />
      <div className={styles.container}>
        <Sidebar />
        <div id="admin-main" className={styles.main}>
          {children}
          <AdminFooter />
        </div>
      </div>
    </>
  );
};
 
export default AdminDashboardLayout;
 