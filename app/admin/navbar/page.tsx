import { redirect } from "next/navigation";
import NavbarPanel from "@/components/admin/NavbarPanel";
import { getAdminSession } from "@/lib/auth";
import { getAllNavbarLinksAdmin } from "@/lib/navbar";

export const dynamic = "force-dynamic";

export default async function AdminNavbarPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { links, dbConfigured, dbError } = await getAllNavbarLinksAdmin();

  return (
    <NavbarPanel
      initialLinks={links}
      dbConfigured={dbConfigured}
      dbError={dbError}
    />
  );
}
