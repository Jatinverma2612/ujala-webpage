import { redirect } from "next/navigation";
import AddProductPanel from "@/components/admin/AddProductPanel";
import { getAdminSession } from "@/lib/auth";
import { getAllProductsAdmin } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { products, dbConfigured, dbError } = await getAllProductsAdmin();

  return (
    <AddProductPanel
      initialProducts={products}
      dbConfigured={dbConfigured}
      dbError={dbError}
      adminEmail={session.email}
    />
  );
}
