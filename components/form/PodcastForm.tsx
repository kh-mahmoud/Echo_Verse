"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { voiceCategories } from "@/constants";
import { useState } from "react";
import GenerateThumbnail from "../GenerateThumbnail";
import { Loader } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { VoiceType } from "@/types";
import GeneratePodcast from "../GeneratePodcast";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";

const formSchema = z.object({
  title: z.string().min(2).max(30),
  description: z.string().min(2).max(300),
});

const PodcastForm = () => {
  const router= useRouter()

  //images
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageId, setImageId] = useState<Id<"_storage"> | null>(null);
  const [imageUrl, setImageUrl] = useState<string>("");

  //audio
  const [audioUrl, setAudioUrl] = useState("");
  const [audioStorageId, setAudioStorageId] = useState<Id<"_storage"> | null>(
    null
  );
  const [audioDuration, setAudioDuration] = useState(0);

  //voices
  const [voiceType, setVoiceType] = useState("");
  const [voicePrompt, setVoicePrompt] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  //createPodcast
  const createPodcast = useMutation(api.podcasts.createPodcast);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      if (!voiceType || !imageUrl || !audioUrl) {
        setIsSubmitting(false);
        return toast.error("Please provide prompt and voice type");
      }

      const podcast = await createPodcast({
        title: values.title,
        description: values.description,
        audioStorageId: audioStorageId!,
        url: audioUrl,
        imageStorageId: imageId!,
        imagePrompt: imagePrompt,
        imageUrl,
        voicePrompt,
        voiceType,
        audioDuration,
        views: 0,
      });

      if(podcast.length>0){
         toast.success("Podcast created successfully");
         router.push("/")
      }
    } catch (error) {
      console.log(error);
      setIsSubmitting(false);
      toast.error("Something went wrong please try later");
    }
  }
  return (
    <section className="mt-10 flex flex-col">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-12 flex w-full flex-col"
        >
          <div className="flex flex-col gap-[30px] border-b border-black-5 pb-10">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2.5">
                  <FormLabel className="text-16 font-bold text-white-1">
                    Title
                  </FormLabel>
                  <FormControl>
                    <Input
                      className="input-class"
                      placeholder="Thought Loop Podcast"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />

            <div className="flex flex-col gap-2.5">
              <Label className="text-16 font-bold text-white-1">
                Select AI Voice
              </Label>

              <Select onValueChange={(value) => setVoiceType(value)}>
                <SelectTrigger
                  className={cn(
                    "text-16 w-full border-none bg-black-1 text-gray-1 focus-visible:ring-orange-1 focus-visible:ring-1"
                  )}
                >
                  <SelectValue
                    placeholder="Select AI Voice"
                    className="placeholder:text-gray-1 "
                  />
                </SelectTrigger>
                <SelectContent className="text-16 border-none bg-black-1 font-bold text-white-1 focus:ring-orange-1">
                  {voiceCategories.map((category) => (
                    <SelectItem
                      key={category.label}
                      value={category.value}
                      className="capitalize focus:bg-orange-1"
                    >
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
                {voiceType && (
                  <audio
                    src={`/audios/${voiceType}.wav`}
                    autoPlay
                    className="hidden"
                  />
                )}
              </Select>
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem className="flex flex-col gap-2.5">
                  <FormLabel className="text-16 font-bold text-white-1">
                    Description
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      className="input-class"
                      placeholder="Write a short podcast description"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="text-destructive" />
                </FormItem>
              )}
            />
          </div>
          <div className="flex flex-col pt-10">
            <GeneratePodcast
              audio={audioUrl}
              setAudio={setAudioUrl}
              setAudioDuration={setAudioDuration}
              setAudioStorageId={setAudioStorageId}
              voiceType={voiceType as VoiceType}
              voicePrompt={voicePrompt}
              setVoicePrompt={setVoicePrompt}
            />
            <GenerateThumbnail
              setImagePrompt={setImagePrompt}
              imagePrompt={imagePrompt}
              image={imageUrl}
              setImage={setImageUrl}
              setImageId={setImageId}
            />
            <div className="mt-10 w-full">
              <Button
                type="submit"
                className="text-16 w-full bg-orange-1 cursor-pointer py-4 font-extrabold text-white-1 transition-all duration-500 hover:bg-black-1"
              >
                {isSubmitting ? (
                  <>
                    Submitting
                    <Loader size={20} className="animate-spin ml-2" />
                  </>
                ) : (
                  "Submit & Publish Podcast"
                )}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </section>
  );
};

export default PodcastForm;
