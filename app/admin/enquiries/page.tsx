import { redirect } from "next/navigation";
import EnquiriesPanel from "@/components/admin/EnquiriesPanel";
import { getAdminSession } from "@/lib/auth";
import {
  getAllEnquiriesAdmin,
  getAllEnquiryTypesAdmin,
  getNotificationEmailSetting,
} from "@/lib/enquiries";
import { isMailerConfigured } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [enquiriesResult, typesResult, notificationEmail] = await Promise.all([
    getAllEnquiriesAdmin(),
    getAllEnquiryTypesAdmin(),
    getNotificationEmailSetting(),
  ]);

  return (
    <EnquiriesPanel
      initialEnquiries={enquiriesResult.enquiries}
      initialTypes={typesResult.types}
      initialNotificationEmail={notificationEmail}
      dbConfigured={enquiriesResult.dbConfigured}
      dbError={enquiriesResult.dbError || typesResult.dbError}
      mailerConfigured={isMailerConfigured()}
    />
  );
}
