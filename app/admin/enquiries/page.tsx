import { redirect } from "next/navigation";
import EnquiriesPanel from "@/components/admin/EnquiriesPanel";
import { getAdminSession } from "@/lib/auth";
import {
  getAllEnquiriesAdmin,
  getAllEnquiryTypesAdmin,
  getEffectiveMailerSettings,
  getEmailSettingsSafe,
} from "@/lib/enquiries";
import { isEffectiveMailerReady } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [enquiriesResult, typesResult, emailSettings, effectiveMailer] =
    await Promise.all([
      getAllEnquiriesAdmin(),
      getAllEnquiryTypesAdmin(),
      getEmailSettingsSafe(),
      getEffectiveMailerSettings(),
    ]);

  return (
    <EnquiriesPanel
      initialEnquiries={enquiriesResult.enquiries}
      initialTypes={typesResult.types}
      initialEmailSettings={emailSettings}
      initialAlertsReady={isEffectiveMailerReady(effectiveMailer)}
      dbConfigured={enquiriesResult.dbConfigured}
      dbError={enquiriesResult.dbError || typesResult.dbError}
    />
  );
}
