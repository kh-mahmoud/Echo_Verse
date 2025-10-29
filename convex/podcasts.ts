import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";

//GET podcastUrl
export const getUrl = mutation({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

export const createPodcast = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    audioStorageId: v.id("_storage"),
    url: v.string(),
    imageStorageId: v.id("_storage"),
    imagePrompt: v.string(),
    imageUrl: v.string(),
    voicePrompt: v.string(),
    voiceType: v.string(),
    audioDuration: v.number(),
    views: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", identity.email!))
      .unique();

    if (!user) throw new Error("usrer not found");

    const podcast = await ctx.db.insert("podcasts", {
      ...args,
      author: user.name,
      authorId: user.clerkId,
      authorImageUrl: user.image,
      imageUrl: args.imageUrl,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    return podcast;
  },
});

export const getPodcasts = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const podcasts = await ctx.db
      .query("podcasts")
      .order("desc")
      .paginate(args.paginationOpts);

    return podcasts;
  },
});

export const GetPodcastById = query({
  args: { id: v.id("podcasts") },
  handler: async (ctx, args) => {
    const podcast = await ctx.db.get(args.id);
    return podcast;
  },
});

export const getPodcastByVoiceType = query({
  args: {
    podcastId: v.id("podcasts"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new Error("Not authenticated");
    }

    const podcast = await ctx.db.get(args.podcastId);
    if (!podcast) throw new Error("Podcast not found");

    return await ctx.db
      .query("podcasts")
      .withIndex("by_voiceType", (q) => q.eq("voiceType", podcast?.voiceType))
      .filter((q) => q.neq(q.field("_id"), args.podcastId))
      .collect();
  },
});

export const getPodcastByAuthorId = query({
  args: {
    authorId: v.string(),
  },
  handler: async (ctx, args) => {
    const podcasts = await ctx.db
      .query("podcasts")
      .withIndex("by_author", (q) => q.eq("authorId", args.authorId))
      .collect();

    const totalListeners = podcasts.reduce(
      (acc, podcast) => acc + podcast.views,
      0
    );

    return { podcasts, listeners: totalListeners };
  },
});

export const getPodcastBySearch = query({
  args: {
    search: v.string(),
  },
  handler: async (ctx, args) => {
    if (args.search === "") {
      return await ctx.db.query("podcasts").order("desc").collect();
    }

    const filtredPodcasts = await Promise.all([
      ctx.db
        .query("podcasts")
        .withSearchIndex("search_author", (q) =>
          q.search("author", args.search)
        )
        .take(10),
      ctx.db
        .query("podcasts")
        .withSearchIndex("search_title", (q) => q.search("title", args.search))
        .take(10),
      ctx.db
        .query("podcasts")
        .withSearchIndex("search_desc", (q) =>
          q.search("description", args.search)
        )
        .take(10),
    ]);

    let podcasts = filtredPodcasts.reduce((acc, item) => {
      return [...acc, ...item];
    }, []);

    podcasts = [...new Map(podcasts.map((p) => [p._id, p])).values()];

    return podcasts;
  },
});

export const updatePodcastViews = mutation({
  args: {
    podcastId: v.id("podcasts"),
  },
  handler: async (ctx, args) => {
    const podcast = await ctx.db.get(args.podcastId);

    if (!podcast) {
      throw new Error("Podcast not found");
    }

    return await ctx.db.patch(args.podcastId, {
      views: podcast.views + 1,
    });
  },
});

export const deletePodcast = mutation({
  args: {
    podcastId: v.id("podcasts"),
    imageStorageId: v.id("_storage"),
    audioStorageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    const podcast = await ctx.db.get(args.podcastId);

    if (!podcast) {
      throw new Error("Podcast not found");
    }

    await ctx.storage.delete(args.imageStorageId);
    await ctx.storage.delete(args.audioStorageId);
    return await ctx.db.delete(args.podcastId);
  },
});
