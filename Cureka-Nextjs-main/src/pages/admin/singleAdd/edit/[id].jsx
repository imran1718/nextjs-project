import AdminCreateSingleAddPage from "../../../../pages/admin/singleAdd/add/index";
import { useRouter } from "next/router";

export default function EditSingleAddPage() {
      const router = useRouter();
  const { id } = router.query;
  // return <AdminCreateSingleAddPage isEditPage={true}  id={id}/>;
  return <AdminCreateSingleAddPage isEditPage={true}  />;
}