"use client";

import LoaderSpinner from "@/components/LoaderSpinner";
import PodcastCard from "@/components/PodcastCard";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { usePaginatedQuery } from "convex/react";

export default function Home() {
  const { results, status, loadMore } = usePaginatedQuery(
    api.podcasts.getPodcasts,
    {},
    { initialNumItems: 10 }
  );

  return (
    <div>
      <h1 className="text-20 font-bold text-white-1">Trending Podcasts</h1>
      <div className="podcast_grid mt-5">
        {status === "LoadingFirstPage" || status === "LoadingMore" ? (
          <LoaderSpinner />
        ) : (
          results &&
          results
            .sort((a, b) => b.views - a.views)
            .map((podcast) => (
              <PodcastCard key={podcast._id} podcast={podcast} />
            ))
        )}
      </div>
      {status === "CanLoadMore" && (
        <div className="flex w-full justify-center mt-5">
          <Button
            onClick={() => loadMore(10)}
            disabled={status !== "CanLoadMore"}
          >
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
