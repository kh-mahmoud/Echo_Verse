import PodcastDetail from "@/components/PodcastDetail";
import { Id } from "@/convex/_generated/dataModel";



const page = async ({ params }: { params: Promise<{ id: Id<"podcasts"> }> }) => {
  const { id } = await params;

  return (
    <section className="flex w-full flex-col pb-5">
        <PodcastDetail id={id}/>
    </section>
  );
};

export default page;
