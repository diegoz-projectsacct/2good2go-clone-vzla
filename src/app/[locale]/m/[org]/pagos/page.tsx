import { MerchantComingSoon } from "@/components/shell/coming-soon";

export default async function Page({ params }: { params: Promise<{ org: string }> }) {
  return <MerchantComingSoon org={(await params).org} section="payments" />;
}
