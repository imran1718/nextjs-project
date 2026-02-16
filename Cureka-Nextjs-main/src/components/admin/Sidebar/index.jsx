// "use client";
// import { TbPentagon } from "react-icons/tb";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { pagePaths } from "../../../routes/constant";
// // import Impersonation from "../../../components/Impersonation";
// import styles from "./styles.module.scss";
// import dynamic from "next/dynamic";
// const Impersonation = dynamic(
//   () => import("../../../components/Impersonation"),
//   { ssr: false }
// );
// // const sideBarItems = [
// //   {
// //     label: "Dashboard",
// //     path: [pagePaths.adminDashboard],
// //     id: 2,
// //   },
// //   {
// //     label: "Blogs",
// //     path: [pagePaths.adminBlogs],
// //     id: 1,
// //   },
// //   {
// //     label: "Brands Management",
// //     path: [pagePaths.adminBrandManagement],
// //     id: 3,
// //   },
// //   {
// //     label: "Products Management",
// //     path: [pagePaths.adminProductManagement],
// //     id: 4,
// //   },
// //   {
// //     label: "Categories Management",
// //     path: [
// //       pagePaths.adminCategories,
// //       pagePaths.adminSubCategory,
// //       pagePaths.adminSubSubCategory,
// //       pagePaths.adminSubSubSubCategory,
// //     ],
// //     id: 5,
// //   },
// //   {
// //     label: "Concerns Management",
// //     path: [pagePaths.adminConcern],
// //     id: 6,
// //   },
// //   {
// //     label: "Orders Management",
// //     path: [pagePaths.adminOrders],
// //     id: 22,
// //   },
// //   {
// //     label: "Terms & Conditions",
// //     path: [pagePaths.adminTermsAndCondition],
// //     id: 7,
// //   },
// //   {
// //     label: "Privacy & Policy",
// //     path: [pagePaths.adminPrivacyPolicyPage],
// //     id: 8,
// //   },
// //   {
// //     label: "Disclaimer of Warranties",
// //     path: [pagePaths.adminDisclaimerOfWarranties],
// //     id: 9,
// //   },
// //   {
// //     label: "Cancellation & Refund",
// //     path: [pagePaths.adminCancellationRefund],
// //     id: 10,
// //   },
// //   {
// //     label: "Import Products",
// //     path: [pagePaths.adminImportProducts],
// //     id: 11,
// //   },
// //   {
// //     label: "Import Products Images",
// //     path: [pagePaths.adminImportProductsImages],
// //     id: 12,
// //   },
// //   {
// //     label: "Import Products Prices",
// //     path: [pagePaths.adminImportProductsPrices],
// //     id: 25,
// //   },
// //   {
// //     label: "Users Management",
// //     path: [pagePaths.adminUserManagement],
// //     id: 13,
// //   },
// //   {
// //     label: "Abandoned Cart",
// //     path: [pagePaths.adminAbandonedCart],
// //     id: 14,
// //   },
// //   {
// //     label: "Coupons Management",
// //     path: [pagePaths.adminCoupon],
// //     id: 15,
// //   },
// //   {
// //     label: "Employees Management",
// //     path: [pagePaths.adminEmployee],
// //     id: 16,
// //   },
// //   {
// //     label: "Rating & Review Management",
// //     path: [pagePaths.adminRatingAndReview],
// //     id: 17,
// //   },
// //   {
// //     label: "FAQ Management",
// //     path: [pagePaths.adminFaqManagement],
// //     id: 18,
// //   },
// //   {
// //     label: "Single Add Management",
// //     path: [pagePaths.adminSingleAddManagement],
// //     id: 19,
// //   },
// //   {
// //     label: "Multiple Add Management",
// //     path: [pagePaths.adminMultipleAddManagement],
// //     id: 20,
// //   },
// //   {
// //     label: "Curated Add Management",
// //     path: [pagePaths.adminCuratedAddManagement],
// //     id: 21,
// //   },
// //   {
// //     label: "Self Add Management",
// //     path: [pagePaths.adminSelfAddManagement],
// //     id: 23,
// //   },
// //   {
// //     label: "Popup Management",
// //     path: [pagePaths.adminPopupManagement],
// //     id: 24,
// //   },
// //   // {
// //   //   label: "Wallet Transaction",
// //   //   path: [pagePaths.adminUserWalletTransaction],
// //   //   id: 26,
// //   // },
// //   {
// //     label: "Home Page  Vision",
// //     path: [pagePaths.adminHomePageVision],
// //     id: 24,
// //   },
// //   {
// //     label: "Health Page Mission",
// //     path: [pagePaths.adminHomePageMision],
// //     id: 24,
// //   },
// //   // {
// //   //   label: "Vendor Products Management",
// //   //   path: [pagePaths.vendorProductManagement],
// //   //   id: 25,
// //   // },
// //   // {
// //   //   label: "Vendor Orders Management",
// //   //   path: [pagePaths.vendorOrders],
// //   //   id: 26,
// //   // },
// // ];

// const sideBarItems = [
//   // { label: "Dashboard", path: "/admin/dashboard", id: 2 },
//   // { label: "Blogs", path: "/admin/blogs", id: 1 },
//   // { label: "Brands Management", path: "/admin/brands", id: 3 },
//   { label: "Dashboard", path: ["/admin/dashboard"], id: 2 },
//   { label: "Blogs", path: ["/admin/blogs"], id: 1 },
//   { label: "Brands Management", path: ["/admin/brands"], id: 3 },
//   // { label: "Products Management", path: [pagePaths.adminProductManagement], id: 4 },
//   // { label: "Categories Management", path: [pagePaths.adminCategories, pagePaths.adminSubCategory, pagePaths.adminSubSubCategory, pagePaths.adminSubSubSubCategory], id: 5 },
//   // { label: "Concerns Management", path: [pagePaths.adminConcern], id: 6 },
//   // { label: "Orders Management", path: [pagePaths.adminOrders], id: 22 },
//   // { label: "Terms & Conditions", path: [pagePaths.adminTermsAndCondition], id: 7 },
//   // { label: "Privacy & Policy", path: [pagePaths.adminPrivacyPolicyPage], id: 8 },
//   // { label: "Disclaimer of Warranties", path: [pagePaths.adminDisclaimerOfWarranties], id: 9 },
//   // { label: "Cancellation & Refund", path: [pagePaths.adminCancellationRefund], id: 10 },
//   // { label: "Import Products", path: [pagePaths.adminImportProducts], id: 11 },
//   // { label: "Import Products Images", path: [pagePaths.adminImportProductsImages], id: 12 },
//   // { label: "Import Products Prices", path: [pagePaths.adminImportProductsPrices], id: 25 },
//   // { label: "Users Management", path: [pagePaths.adminUserManagement], id: 13 },
//   // { label: "Abandoned Cart", path: [pagePaths.adminAbandonedCart], id: 14 },
//   // { label: "Coupons Management", path: [pagePaths.adminCoupon], id: 15 },
//   // { label: "Employees Management", path: [pagePaths.adminEmployee], id: 16 },
//   // { label: "Rating & Review Management", path: [pagePaths.adminRatingAndReview], id: 17 },
//   // { label: "FAQ Management", path: [pagePaths.adminFaqManagement], id: 18 },
//   // { label: "Single Add Management", path: [pagePaths.adminSingleAddManagement], id: 19 },
//   // { label: "Multiple Add Management", path: [pagePaths.adminMultipleAddManagement], id: 20 },
//   // { label: "Curated Add Management", path: [pagePaths.adminCuratedAddManagement], id: 21 },
//   // { label: "Self Add Management", path: [pagePaths.adminSelfAddManagement], id: 23 },
//   // { label: "Popup Management", path: [pagePaths.adminPopupManagement], id: 24 },
//   // { label: "Home Page Vision", path: [pagePaths.adminHomePageVision], id: 26 },
//   // { label: "Health Page Mission", path: [pagePaths.adminHomePageMision], id: 27 },
// ];


// const Sidebar = () => {
//   // const pathname = usePathname();
//   const pathname = usePathname() || "";

//   return (
//     <div className={styles.sidebar}>
//       {sideBarItems.map((item) => {
//         return (
//           <Impersonation moduleId={item.id} key={item.id}>
//             <Link
//               href={item.path[0]}
//               className={`${styles.link} ${item.path.includes(pathname) ? styles.selected : ""}`}
//             >
//               <div className={styles.left}>
//                 <TbPentagon color="#004A98" />
//                 {item.label}
//               </div>
//               <div
//                 style={{
//                   color: "#004A98",
//                 }}
//               >
//                 {">"}
//               </div>
//             </Link>
//           </Impersonation>
//         );
//       })}
//     </div>

//   );
// };

// export default Sidebar;


// app/(wherever)/Sidebar.tsx
"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { TbPentagon } from "react-icons/tb";
import { usePathname } from "next/navigation";
import styles from "./styles.module.scss";

// IMPORTANT: keep this client-side too (no SSR)
const Impersonation = dynamic(() => import("../../../components/Impersonation"), {
  ssr: false,
});

// Make every path an array for consistency
const sideBarItems = [
  { label: "Dashboard", path: ["/admin/dashboard"], id: 2 },
  { label: "Blogs", path: ["/admin/blogs"], id: 1 },
  { label: "Brands Management", path: ["/admin/brands"], id: 3 },
  { label: "Products Management", path: ["/admin/products"], id: 4 },
  { label: "Categories Management", path: ["/admin/categories"], id: 5 },
  // {
  //   label: "Categories Management",
  //   children: [
  //     { label: "Category", path: "/admin/categories", id: 101 },
  //     { label: "Sub Category", path: "/admin/sub-category", id: 102 },
  //     { label: "Sub Sub Category", path: "/admin/sub-sub-category", id: 103 },
  //     { label: "Sub Sub Sub Category", path: "/admin/sub-sub-sub-category", id: 104 },
  //     { label: "Article Type Management", path: "/admin/artical-type", id: 105 },
  //     { label: "Preference Type Management", path: "/admin/preference-type", id: 106 },
  //   ],
  //   id: 5,
  // },
  { label: "Concerns Management", path: ["/admin/concern"], id: 6 },
    { label: "Orders Management", path: ["/admin/order"], id: 22 },
    { label: "Terms & Conditions", path: ["/admin/terms-and-conditions"], id: 7 },
    { label: "Privacy & Policy", path: ["/admin/privacy-policy"], id: 8 },
    { label: "Disclaimer of Warranties", path: ["/admin/disclaimer-of-warranties"], id: 9 },
    { label: "Cancellation & Refund", path: ["/admin/cancellation-refund"], id: 10 },
    { label: "Import Products", path: ["/admin/import-products"], id: 11 },
    { label: "Import Products Images", path: ["/admin/import-products-images"], id: 12 },
    { label: "Import Products Prices", path: ["/admin/import-products-prices"], id: 25 },
    { label: "Users Management", path: ["/admin/users"], id: 13 },
    { label: "Abandoned Cart", path: ["/admin/AbandonedCart"], id: 14 },
  //   // { label: "Coupons Management", path: [pagePaths.adminCoupon], id: 15 },
    { label: "Employees Management", path: ["/admin/Employee"], id: 16 },
    { label: "Rating & Review Management", path: ["/admin/ratingAndReview"], id: 17 },
    { label: "FAQ Management", path: ["/admin/faq"], id: 18 },
    { label: "Single Add Management", path: ["/admin/singleAdd"], id: 19 },
    { label: "Multiple Add Management", path: ["/admin/multipleAdd"], id: 20 },
    { label: "Curated Add Management", path: ["/admin/curatedAdd"], id: 21 },
    { label: "Self Add Management", path: ["/admin/selfAdd"], id: 23 },
    { label: "Popup Management", path: ["/admin/popup"], id: 24 },
    // { label: "Wallet Transaction", path: ["/admin/wallet-transaction"], id: 28 },
    { label: "Home Page Vision", path: ["/admin/home-page-vision"], id: 26 },
    { label: "Health Page Mission", path: ["/admin/home-page-mission"], id: 28 },
];

const Sidebar = () => {
  const pathname = usePathname() || "";

  return (
    // <div className={styles.sidebar}>
    //   {sideBarItems.map((item) => {
    //     const isActive = item.path.some((p) => p === pathname);
    //     return (
    //       <Impersonation moduleId={item.id} key={item.id}>
    //         <Link
    //           href={item.path[0]}
    //           className={`${styles.link} ${isActive ? styles.selected : ""}`}
    //         >
    //           <div className={styles.left}>
    //             <TbPentagon color="#004A98" />
    //             {item.label}
    //           </div>
    //           <div style={{ color: "#004A98" }}>{">"}</div>
    //         </Link>
    //       </Impersonation>
    //     );
    //   })}
    // </div>
    <div className={styles.sidebar}>
      {sideBarItems.map((item) => {
        // If item has children, render them
        if (item.children && item.children.length) {
          return (
            <div key={item.id}>
              <div className={styles.groupLabel}>{item.label}</div>
              {item.children.map((child) => {
                const isActive = child.path === pathname;
                return (
                  <Impersonation moduleId={child.id} key={child.id}>
                    <Link
                      href={child.path}
                      className={`${styles.link} ${isActive ? styles.selected : ""}`}
                    >
                      <div className={styles.left}>
                        <TbPentagon color="#004A98" />
                        {child.label}
                      </div>
                      <div style={{ color: "#004A98" }}>{">"}</div>
                    </Link>
                  </Impersonation>
                );
              })}
            </div>
          );
        }

        // For normal items without children
        const isActive = item.path.some((p) => p === pathname);
        return (
          <Impersonation moduleId={item.id} key={item.id}>
            <Link
              href={item.path[0]}
              className={`${styles.link} ${isActive ? styles.selected : ""}`}
            >
              <div className={styles.left}>
                <TbPentagon color="#004A98" />
                {item.label}
              </div>
              <div style={{ color: "#004A98" }}>{">"}</div>
            </Link>
          </Impersonation>
        );
      })}
    </div>
  );
};

export default Sidebar;

