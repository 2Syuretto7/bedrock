import { Sidebar } from "@/components/shell/sidebar";
import { AppTopBar } from "@/components/shell/top-bar";

/**
 * The app shell: a fixed sidebar on laptops (a drawer on phones), a fixed
 * top bar, and the page content padded clear of both.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Sidebar />
      <AppTopBar />
      <main
        id="main"
        className="flex min-h-dvh flex-1 flex-col pt-topbar transition-[padding] duration-200 ease-in-out lg:pl-sidebar lg:sidebar-collapsed:pl-sidebar-collapsed"
      >
        <div className="w-full max-w-[1200px] flex-1 px-4 py-8 md:px-10 md:py-10">{children}</div>
      </main>
    </>
  );
}
