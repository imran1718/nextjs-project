import AdminCreateCuratedAddPage from "../../../../pages/admin/curatedAdd/add/index";
import { useRouter } from "next/router";

export default function EditCuratedAddPage() {
      const router = useRouter();
  const { id } = router.query;
  // return <AdminCreateCuratedAddPage isEditPage={true}  id={id}/>;
  return <AdminCreateCuratedAddPage isEditPage={true}  editId={id}/>;
}