"use client";

import { sidebarLinks } from "@/constants";
import { cn } from "@/lib/utils";
import { SignedIn, SignedOut, useClerk } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import { Button } from "./ui/button";

const LeftSidebar = () => {
  const path = usePathname();
  const { signOut } = useClerk();

  return (
    <section className="left_sidebar h-[100vh]">
      <nav>
        <Link href={"/"} className="flex gap-2 cursor-pointer pb-10">
          <div className="relative h-[34px] w-[38px]">
            <Image src={"/logo.png"} alt="logo" fill />
          </div>
          <h1 className="text-24 font-extrabold text-white max-lg:hidden">
            EchoVerse
          </h1>
        </Link>

        {sidebarLinks.map((item) => {
          const isActive = path === item.route;
          return (
            <Link
              href={item.route}
              key={item.label}
              className={cn("flex gap-3 items-center py-3 mb-5 max-lg:pr-5 hover:nav-focus hover:border-r-4 hover:border-orange-1", {
                "nav-focus border-r-4 border-orange-1": isActive,
              })}
            >
              <Image
                src={item.imgURL}
                alt={item.label}
                width={24}
                height={24}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <SignedOut>
        <div className="flex-center w-full pb-14 max-lg:px-4 lg:pr-8">
          <Button asChild className="text-16 w-full bg-orange-1 font-extrabold">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>
      </SignedOut>
      <SignedIn>
        <div className="flex-center w-full pb-14 max-lg:px-4 lg:pr-8">
          <Button
            className="text-16 w-full bg-orange-1 hover:bg-orange-1 font-extrabold"
            onClick={() => signOut({redirectUrl: "/"})}
          >
            Log Out
          </Button>
        </div>
      </SignedIn>
    </section>
  );
};

export default LeftSidebar;
