// components/Impersonation.tsx
"use client";
import _ from "lodash";
import { useMemo } from "react";
import { useSelector } from "react-redux";

export const Impersonation = ({ children, moduleId, isPage = false }) => {
  const userRoles = useSelector((s) => s?.auth?.userRoles ?? []);
  const hasPermissions = useMemo(() => {
    if (moduleId === -1) return true;
    const found = _.find(userRoles, { roleId: moduleId });
    return !_.isEmpty(found);
  }, [userRoles, moduleId]);

  // RENDER THE SAME SHAPE either way to avoid flip-flop layouts
  if (hasPermissions) return <>{children}</>;

  return isPage ? (
    <h1 className={styles.impersonationContent}>
      You don't have permission to access this page. Please contact Support Team.
    </h1>
  ) : (
    // render a stable placeholder so DOM depth stays the same
    <span style={{ display: "none" }} aria-hidden />
  );
};
export default Impersonation;
