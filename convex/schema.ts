import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  podcasts: defineTable({
    title: v.string(),
    description: v.string(),
    audioStorageId: v.optional(v.id("_storage")),
    url: v.optional(v.string()),
    imageStorageId: v.optional(v.id("_storage")),
    author: v.string(),
    authorId: v.string(),
    authorImageUrl: v.string(),
    voicePrompt: v.string(),
    imagePrompt: v.string(),
    imageUrl: v.string(),
    voiceType: v.string(),
    audioDuration: v.number(),
    views: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .searchIndex("search_author", { searchField: "author" })
    .searchIndex("search_title", { searchField: "title" })
    .searchIndex("search_desc", { searchField: "description" })
    .index("by_author", { fields: ["authorId"] })
    .index("by_views", { fields: ["views"] })
    .index("by_voiceType", { fields: ["voiceType"] }),
  users: defineTable({
    email: v.string(),
    image: v.string(),
    clerkId: v.string(),
    name: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", { fields: ["email"] })
    .index("by_clerkId", { fields: ["clerkId"] })
    .searchIndex("search_name", { searchField: "name" }),
});
