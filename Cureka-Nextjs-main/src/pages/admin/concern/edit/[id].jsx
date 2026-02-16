

import { useRouter } from "next/router";
import AdminCreateConcernsPage from "../../../admin/concern/add/index";

export default function EditConcernPage() {
  const router = useRouter();
  const { id } = router.query;

  // show only if id exists (important for hydration in Next.js)
  if (!id) return null;

  return <AdminCreateConcernsPage isEditPage={true} />;
}
