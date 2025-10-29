import { GeneratePodcastProps, UploadResult } from "@/types";
import { useState } from "react";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Loader } from "lucide-react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";
import { useUploadFiles } from "@xixixao/uploadstuff/react";
import { axiosApi, GetAudioBlob } from "@/lib/utils";

const MAX_LENGTH = 300;

const useGeneratePodcast = ({
  voicePrompt,
  voiceType,
  setAudioStorageId,
  setAudio,
}: GeneratePodcastProps) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const { startUpload } = useUploadFiles(generateUploadUrl);
  const getAudioUrl = useMutation(api.podcasts.getUrl);

  const generatePodcast = async () => {
    setIsGenerating(true);
    try {
      if (!voicePrompt || !voiceType) {
        setIsGenerating(false);
        return toast.error("Please provide prompt and voice type");
      }

      if (voicePrompt.length > MAX_LENGTH) {
        setIsGenerating(false);
        return toast.error("Prompt is too long, please shorten it");
      }

      const { data: response } = await axiosApi.post("/audio", {
        voicePrompt,
        voiceType,
      });

      if (!response) {
        setIsGenerating(false);
        return toast.error("Something went wrong please try later");
      }

      const blob = GetAudioBlob(response);
      const file = new File([blob], `podcast-${uuidv4()}.wav`, {
        type: "audio/wav",
      });

      const uploaded = await startUpload([file]);
      const storageId = (uploaded[0] as UploadResult).response.storageId;

      setAudioStorageId(storageId);

      const audioUrl = await getAudioUrl({ storageId });
      setAudio(audioUrl!);
      setIsGenerating(false);
      toast.success("Podcast generated successfully");
    } catch (error) {
      console.log("error when generating podcast", error);
      setIsGenerating(false);
    }
  };

  return {
    isGenerating,
    generatePodcast,
  };
};

const GeneratePodcast = (props: GeneratePodcastProps) => {
  const { isGenerating, generatePodcast } = useGeneratePodcast(props);

  const isTooLong = props.voicePrompt.length > MAX_LENGTH;

  return (
    <div>
      <div className="flex flex-col gap-2.5">
        <Label className="text-16 font-bold text-white-1">
          AI Prompt to generate Podcast
        </Label>
        <Textarea
          className="input-class font-light"
          placeholder="Provide text to generate audio"
          rows={5}
          value={props.voicePrompt}
          maxLength={MAX_LENGTH}
          onChange={(e) => props.setVoicePrompt(e.target.value)}
        />
        <div className="flex justify-end text-sm mt-1 text-white">
          {props.voicePrompt.length} / {MAX_LENGTH}
        </div>
        {props.voicePrompt.length === MAX_LENGTH && (
          <p className="text-destructive text-xs mt-1">
            You have reached the maximum allowed characters
          </p>
        )}
      </div>

      <div className="mt-5 w-full max-w-[200px]">
        <Button
          type="button"
          className="text-16 bg-orange-1 py-4 font-bold text-white-1 cursor-pointer"
          onClick={() => {
            if (isTooLong) {
              return toast.error("Context too long. Please shorten it");
            }
            generatePodcast();
          }}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <>
              Generating
              <Loader size={20} className="animate-spin ml-2" />
            </>
          ) : (
            "Generate"
          )}
        </Button>
      </div>

      {props.audio && (
        <audio
          controls
          src={props.audio}
          autoPlay
          className="mt-5"
          onLoadedMetadata={(e) =>
            props.setAudioDuration(e.currentTarget.duration)
          }
        />
      )}
    </div>
  );
};

export default GeneratePodcast;
