import { httpRouter } from "convex/server";
import type { WebhookEvent } from "@clerk/backend";
import { Webhook } from "svix";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

const handleClerkWebhook = httpAction(async (ctx, request) => {
  const event = await validateRequest(request);
  if (!event) {
    return new Response("Error occured", {
      status: 400,
    });
  }
  switch (event.type) {
    case "user.created": {
      await ctx.runMutation(internal.users.createUser, {
        clerkId: event.data.id,
        email: event.data.email_addresses[0].email_address,
        name: event.data.first_name!,
        image: event.data.image_url,
      });
      break;
    }

    case "user.updated": {
      await ctx.runMutation(internal.users.updateUser, {
        clerkId: event.data.id,
        email: event.data.email_addresses[0].email_address,
        name: event.data.first_name!,
        image: event.data.image_url,
      });
      break;
    }

    case "user.deleted": {
      await ctx.runMutation(internal.users.deleteUser, {
        clerkId: event.data.id!,
      });
      break;
    }

    default: {
      console.log("ignored Clerk webhook event", event.type);
    }
  }

  return new Response(null, {
    status: 200,
  });
});

const http = httpRouter();
http.route({
  path: "/clerk",
  method: "POST",
  handler: handleClerkWebhook,
});

async function validateRequest(
  req: Request
): Promise<WebhookEvent | undefined> {
  const payloadString = await req.text();

  const svixHeaders = {
    "svix-id": req.headers.get("svix-id")!,
    "svix-timestamp": req.headers.get("svix-timestamp")!,
    "svix-signature": req.headers.get("svix-signature")!,
  };
  const wh = new Webhook(webhookSecret!);
  let evt: Event | null = null;
  try {
    evt = wh.verify(payloadString, svixHeaders) as Event;
  } catch (e) {
    console.log("error verifying", e);
    return;
  }

  return evt as unknown as WebhookEvent;
}

export default http;
