import AdminCreateMultipleAddPage from "../../../../pages/admin/multipleAdd/add/index";
import { useRouter } from "next/router";

export default function EditMultipleAddPage() {
      const router = useRouter();
  const { id } = router.query;
  return <AdminCreateMultipleAddPage isEditPage={true}  id={id}/>;
}