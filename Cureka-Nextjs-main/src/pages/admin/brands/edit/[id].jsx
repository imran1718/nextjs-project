import { useRouter } from "next/router";
import BrandForm from "../../../../pages/admin/brands/BrandForm";

export default function EditBrandPage() {
  const router = useRouter();
  const { id } = router.query; 

  if (!id) return null;

  return <BrandForm isEditPage={true} brandId={id} />;
}
