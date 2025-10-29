"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import Image from "next/image";
import PodcastDetailPlayer from "./PodcastDetailPlayer";
import EmptyState from "./EmptyState";
import PodcastCard from "./PodcastCard";
import { useUser } from "@clerk/nextjs";
import LoaderSpinner from "./LoaderSpinner";

const PodcastDetail = ({ id }: { id: Id<"podcasts"> }) => {
  const podcast = useQuery(api.podcasts.GetPodcastById, { id });
  const { user } = useUser();

  const isOwner = user?.id === podcast?.authorId;

  const similarPodcasts = useQuery(
    api.podcasts.getPodcastByVoiceType,
    podcast ? { podcastId: podcast._id } : "skip"
  );

  if (!podcast) return <div className="absolute inset-0 flex justify-center items-center"><LoaderSpinner/></div>;

  return (
    <div>
      <header className="mt-9 flex items-center justify-between">
        <h1 className="text-20 font-bold text-white-1">Currenty Playing</h1>
        <figure className="flex gap-3">
          <Image
            src="/icons/headphone.svg"
            width={24}
            height={24}
            alt="headphone"
          />
          <h2 className="text-16 font-bold text-white-1">{podcast?.views}</h2>
        </figure>
      </header>

      {podcast && (
        <PodcastDetailPlayer
          isOwner={isOwner}
          {...podcast}
          imageStorageId={podcast.imageStorageId!}
          audioStorageId={podcast.audioStorageId!}
          url={podcast.url!}
          podcastId={podcast._id}
        />
      )}
      <p className="text-white-2 text-16 pb-8 pt-[45px] font-medium max-md:text-center">
        {podcast?.description}
      </p>

      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-4">
          <h1 className="text-18 font-bold text-white-1">Transcription</h1>
          <p className="text-16 font-medium text-white-2">
            {podcast?.voicePrompt}
          </p>
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-18 font-bold text-white-1">Thumbnail Prompt</h1>
          <p className="text-16 font-medium text-white-2">
            {podcast?.imagePrompt || "No prompt provided"}
          </p>
        </div>
      </div>

      <section className="mt-8 flex flex-col gap-5">
        <h1 className="text-20 font-bold text-white-1">Similar Podcasts</h1>

        {similarPodcasts && similarPodcasts.length > 0 ? (
          <div className="podcast_grid">
            {similarPodcasts?.map((podcast) => (
              <PodcastCard podcast={podcast} key={podcast._id} />
            ))}
          </div>
        ) : (
          <>
            <EmptyState
              title="No similar podcasts found"
              buttonLink="/discover"
              buttonText="Discover more podcasts"
            />
          </>
        )}
      </section>
    </div>
  );
};

export default PodcastDetail;
