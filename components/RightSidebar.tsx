"use client";

import { SignedIn, UserButton, useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import Header from "./Header";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import PodcastersCarousel from "./carousel/PodcastersCarousel";



const RightSidebar = () => {
  const { user } = useUser();
  const topPodcasters = useQuery(api.users.getTopPodcasters);
  const router = useRouter();


  return (
    <section
      className={cn("right_sidebar h-[100vh]")}
    >
      <SignedIn>
        <Link href={`/profile/${user?.id}`} className="flex gap-3 pb-12">
          <div className="scale-100 flex justify-center items-center">
            <UserButton />
          </div>
          <div className="flex w-full items-center justify-between">
            <h1 className="text-16 truncate font-semibold text-white-1">
              {user?.firstName} {user?.lastName}
            </h1>
            <Image
              src="/icons/right-arrow.svg"
              alt="arrow"
              width={29}
              height={29}
            />
          </div>
        </Link>
      </SignedIn>
      <section className="flex flex-col gap-2">
        <Header title="Fans Like You" />
        {topPodcasters && <PodcastersCarousel topPodcasters={topPodcasters!} />}
      </section>
      <section className="flex flex-col gap-5 pt-12">
        <Header title="Top Podcastrs" />
        <div className="flex flex-col gap-6 h-36 overflow-auto">
          {topPodcasters
            ?.filter((item) => item.totalPodcasts > 0)
            ?.slice(0, 4)
            .map((podcaster) => (
              <div
                key={podcaster._id}
                className="flex cursor-pointer justify-between"
                onClick={() => router.push(`/profile/${podcaster.clerkId}`)}
              >
                <figure className="flex items-center gap-2">
                  <div className="relative h-10 w-10  rouded-full">
                    <Image
                      src={podcaster.image}
                      alt={podcaster.name}
                      fill
                      className="rounded-full h-10 w-10"
                    />
                  </div>
                  <h2 className="text-14 font-semibold text-white-1 line-clamp-1">
                    {podcaster.name}
                  </h2>
                </figure>
                <div className="flex items-center">
                  <p className="text-12 font-normal text-white-1">
                    {podcaster.totalPodcasts} {podcaster.totalPodcasts > 1 ? "Podcasts" : "Podcast"}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </section>
    </section>
  );
};

export default RightSidebar;
