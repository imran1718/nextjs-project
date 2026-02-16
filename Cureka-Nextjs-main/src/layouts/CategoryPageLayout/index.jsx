"use client";

import { useRouter, usePathname } from "next/navigation";
import Tabs from "../../components/Tabs";
import AdminBreadcrumbs from "../../components/admin/AdminBreadcrumbs";
import { pagePaths } from "../../routes/constant";
import styles from "./styles.module.css";

const tabs = [
  {
    label: "Category",
    path: ["/admin/categories"],
    // id:  ["/admin/categories"],
    id: "/admin/categories"
  },
  {
    label: "Sub Category",
    path: ["/admin/sub-category"],
    // id: ["/admin/sub-category"],
    id: "/admin/sub-category"

  },
  {
    label: "Sub Sub Category",
    path: ["/admin/sub-sub-category"],
    // id: ["/admin/sub-sub-category"],
    id: "/admin/sub-sub-category"

  },
  {
    label: "Article Type Management",
    path: ["/admin/artical-type"],
    // id: ["/admin/artical-type"],
    id: "/admin/artical-type"

  },
  {
    label: "Preference Type Management",
    path: ["/admin/preference-type"],
    // id:  ["/admin/preference-type"],
    id: "/admin/preference-type"
  },
  //   { label: "Category", path: "/admin/categories" },
  // { label: "Sub Category", path: "/admin/sub-category" },
  // { label: "Sub Sub Category", path: "/admin/sub-sub-category" },
  // { label: "Article Type Management", path: "/admin/artical-type" },
  // { label: "Preference Type Management", path: "/admin/preference-type" },
];

const CategoryPageLayout = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();

  const onTabClick = (tab) => {
    // Always navigate to the first path in the array
    // router.push(tab.id);
    router.push(tab.path[0]);
    // router.push(tab.path);
  };

  return (
    <div className={styles.container}>
      <AdminBreadcrumbs
        items={[
          {
            path: "/admin/categories",
            label: "Categories Management",
          },
        ]}
      />

      <Tabs
        tabs={tabs}
        selectedTabId={pathname}
        onClick={onTabClick}
      />

      {/* Replaces <Outlet /> in Next.js */}
      <div>{children}</div>
    </div>
  );
};

export default CategoryPageLayout;
