import Image from "next/image";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex relative justify-center items-center min-h-screen py-5">
      <div className="absolute inset-0">
        <div className="relative w-full h-full">
          <Image src={"/images/bg-img.png"} alt="bg" fill />
        </div>
        <div className="absolute inset-0 w-full h-full bg-black/60 backdrop-blur-xs"></div>
      </div>
      {children}
    </main>
  );
}
