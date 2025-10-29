import { ConvexError, v } from "convex/values";
import { internalMutation, query } from "./_generated/server";

export const getUserById = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();
    return user;
  },
});

export const createUser = internalMutation({
  args: {
    email: v.string(),
    name: v.string(),
    clerkId: v.string(),
    image: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("users", {
      email: args.email,
      name: args.name,
      clerkId: args.clerkId,
      image: args.image,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
  },
});

export const updateUser = internalMutation({
  args: {
    clerkId: v.string(),
    email: v.optional(v.string()),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    await ctx.db.patch(user!._id, {
      ...(args.email && { email: args.email }),
      ...(args.name && { name: args.name }),
      ...(args.image && { image: args.image }),
      updatedAt:Date.now()
    });

    const podcasts = await ctx.db
      .query("podcasts")
      .withIndex("by_author", (q) => q.eq("authorId", user!.clerkId))
      .collect();

    await Promise.all(
      podcasts.map(async (podcast) => {
        return await ctx.db.patch(podcast!._id, {
          ...(args.name && { author: args.name }),
          ...(args.image && { authorImageUrl: args.image }),
          updatedAt:Date.now()
        });
      })
    );
  },
});

export const deleteUser = internalMutation({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) throw new ConvexError("User not found");

    await ctx.db.delete(user!._id);
  },
});



export const getTopPodcasters = query({
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();

    const podcasts = await Promise.all(
      users.map(async (user) => {
        const podcast = await ctx.db
          .query("podcasts")
          .withIndex("by_author", (q) => q.eq("authorId", user.clerkId))
          .collect();

        const sortedPodcasts = podcast.sort((a, b) => b.views - a.views)

        return {
          ...user,
          totalPodcasts: podcast.length,
          podcast: sortedPodcasts.map((p)=>{
            return {
              title:p.title,
              podcastId:p._id
            }
          })
        }

      })
    );


    return podcasts.sort((a,b)=>b.totalPodcasts-a.totalPodcasts);
  },
});
