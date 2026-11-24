import { BottomNav } from "@/components/layout/BottomNav";

export default function ShelfLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="pb-24 lg:pb-0">{children}</div>
      <BottomNav />
    </>
  );
}
