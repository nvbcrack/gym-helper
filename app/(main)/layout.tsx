import { Nav } from "@/components/nav";
import { requireProfile } from "@/lib/data";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const { t } = await requireProfile();
  return (
    <>
      <div className="pb-24">{children}</div>
      <Nav t={t.nav} />
    </>
  );
}
