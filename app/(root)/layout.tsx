import LeftSidebar from "@/components/LeftSidebar";
import MobileNav from "@/components/MobileNav";
import PodcastPlayer from "@/components/PodcastPlayer";
import RightSidebar from "@/components/RightSidebar";
import Image from "next/image";
import Link from "next/link";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <main className="flex bg-black-3">
        <LeftSidebar />
        <section className="flex-1 min-h-screen flex-col px-4 sm:px-14">
          <div className="flex items-center h-16 justify-between md:hidden">
            <Link href="/">
              <Image src={"/logo.png"} alt="logo" width={39} height={36} />
            </Link>
            <MobileNav />
          </div>
          <div className="pt-8">{children}</div>
        </section>
        <RightSidebar />
      </main>
      <PodcastPlayer />
    </div>
  );
}
