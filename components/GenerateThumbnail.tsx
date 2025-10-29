"use client";

import React, { useRef, useState } from "react";
import { Button } from "./ui/button";
import { axiosApi, cn, GetThumbnailBlob } from "@/lib/utils";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { GenerateThumbnailProps, UploadResult } from "@/types";
import { Loader } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { useMutation } from "convex/react";
import { useUploadFiles } from "@xixixao/uploadstuff/react";
import { api } from "@/convex/_generated/api";
import { v4 as uuidv4 } from "uuid";

const GenerateThumbnail = ({
  setImagePrompt,
  imagePrompt,
  image,
  setImage,
  setImageId,
}: GenerateThumbnailProps) => {
  const [isActive, setIsActive] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const imageRef = useRef<HTMLInputElement>(null);
  const generateUploadUrl = useMutation(api.files.generateUploadUrl);
  const { startUpload } = useUploadFiles(generateUploadUrl);
  const getImageUrl = useMutation(api.podcasts.getUrl);

  const uploadImage = async (blob: Blob, fileName: string) => {
    const file = new File([blob], fileName, { type: "image/png" });

    //display the image
    const localUrl = URL.createObjectURL(file);
    setImage(localUrl);

    //upload image
    const uploaded = await startUpload([file]);

    const storageId = (uploaded[0] as UploadResult).response.storageId;
    setImageId(storageId);
    toast.success("Image uploaded successfully");

    //get image url
    const ImageUrl = await getImageUrl({ storageId });
    if (!ImageUrl) {
      setImage("");
    } else {
      setImage(ImageUrl);
    }
  };

  const handleImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    try {
      setIsImageLoading(true);
      const files = e.target.files;
      if (!files) return;
      const file = files[0];
      const blob = new Blob([file], { type: file.type });
      await uploadImage(blob, file.name);
      setIsImageLoading(false);
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong please try later");
      setIsImageLoading(false);
    }
  };

  const generateImage = async () => {
    if (!imagePrompt) return toast.error("Please provide a prompt");
    setIsImageLoading(true);
    const { data: response } = await axiosApi.post("/thumbnail", {
      imagePrompt,
    });
    if (!response) return toast.error("Something went wrong please try later");
    const blob = GetThumbnailBlob(response.image!);
    await uploadImage(blob, `thumbnail-${uuidv4()}.png`);
    setIsImageLoading(false);
  };

  return (
    <>
      <div className="generate_thumbnail">
        <Button
          type="button"
          onClick={() => setIsActive(true)}
          className={cn("flex-1", {
            "bg-black-6 hover:bg-black-6": isActive,
          })}
        >
          Generate Thumbnail With AI
        </Button>
        <Button
          type="button"
          onClick={() => setIsActive(false)}
          className={cn("flex-1", {
            "bg-black-6 hover:bg-black-6": !isActive,
          })}
        >
          Upload Custom image
        </Button>
      </div>

      {isActive ? (
        <div className="flex flex-col gap-2.5 mt-4">
          <Label className="text-16 font-bold text-white-1">
            AI Prompt to generate Podcast
          </Label>
          <Textarea
            className="input-class font-light "
            placeholder="Provide text to generate audio"
            rows={5}
            value={imagePrompt}
            onChange={(e) => setImagePrompt(e.target.value)}
          />

          <div className="w-full max-w-[200px]">
            <Button
              className="text-16 bg-orange-1 py-4 font-bold text-white-1"
              onClick={generateImage}
              type="button"
              disabled={isImageLoading}
            >
              {isImageLoading ? (
                <>
                  Generating
                  <Loader size={20} className="animate-spin ml-2" />
                </>
              ) : (
                "Generate"
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="image_div" onClick={() => imageRef?.current?.click()}>
          <input
            type="file"
            className="hidden"
            onChange={(e) => handleImage(e)}
            ref={imageRef}
          />
          {!isImageLoading ? (
            <Image
              src={"/icons/upload-image.svg"}
              width={40}
              height={40}
              alt="upload"
            />
          ) : (
            <div className="text-16 flex-center text-white-1">
              <Loader size={20} className="animate-spin" />
            </div>
          )}

          <div className="flex flex-col items-center gap-1">
            <h2 className="text-12 font-bold text-orange-1">Click to Upload</h2>
            <p className="text-12 text-gray-1">SVG, PNG, JPG or GIF</p>
          </div>
        </div>
      )}

      {image && (
        <div className="flex self-center">
          <Image
            src={image}
            className="mt-5"
            width={400}
            height={400}
            alt="thumbnail"
            unoptimized
          />
        </div>
      )}
    </>
  );
};

export default GenerateThumbnail;
