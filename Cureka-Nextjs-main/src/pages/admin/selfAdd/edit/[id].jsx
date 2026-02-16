//   import AdminCreateSelfAddPage from "../../../../pages/admin/selfAdd/add/index";
import dynamic from "next/dynamic";
  const AdminCreateSelfAddPage = dynamic(
  () => import("../../../../pages/admin/selfAdd/add/index"),
  { ssr: false }
);
  import { useRouter } from "next/router";

  export default function EditSelfAddPage() {
        const router = useRouter();
    const { id } = router.query;
    return <AdminCreateSelfAddPage isEditPage={true}  id={id}/>;
  }