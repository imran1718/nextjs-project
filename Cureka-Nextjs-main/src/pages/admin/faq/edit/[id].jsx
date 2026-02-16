// import AdminCreateFaqsPage from "../../../../pages/admin/faq/add/index";
// import { useRouter } from "next/router";

// export default function EditFaqPage() {
//       const router = useRouter();
//   const { id } = router.query;
//   if (!id) return null;
//   return <AdminCreateFaqsPage isEditPage={true}  id={id}/>;
// }


import dynamic from "next/dynamic";
import { useRouter } from "next/router";

const AdminCreateFaqsPage = dynamic(
  () => import("../../../../pages/admin/faq/add/index"),
  { ssr: false }
);

export default function EditFaqPage() {
  const router = useRouter();
  const { id } = router.query;

//   if (!id) return null;
if (!router.isReady) return null; 

  return <AdminCreateFaqsPage isEditPage={true} id={id} />;
}

