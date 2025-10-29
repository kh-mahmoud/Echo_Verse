"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { formatTime } from "@/lib/utils";
import { useAudio } from "@/providers/AudioProvider";

import { Progress } from "./ui/progress";

const PodcastPlayer = () => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const { audio, setAudio } = useAudio();

  const togglePlayPause = () => {
    if (audioRef.current?.paused) {
      audioRef.current?.play();
      setIsPlaying(true);
    } else {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted((prev) => !prev);
    }
  };

  const forward = () => {
    if (
      audioRef.current &&
      audioRef.current.currentTime + 5 < audioRef.current.duration
    ) {
      audioRef.current.currentTime += 5;
    }
  };

  const rewind = () => {
    if (audioRef.current && audioRef.current.currentTime - 5 > 0) {
      audioRef.current.currentTime -= 5;
    } else if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if (!audioRef.current || duration === 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const clickedPercent = clickX / width;
    const newTime = clickedPercent * duration;

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
    audioRef.current?.play();
    setIsPlaying(true);
  };

  useEffect(() => {
    const updateCurrentTime = () => {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
      }
    };

    const audioElement = audioRef.current;
    if (audioElement) {
      audioElement.addEventListener("timeupdate", updateCurrentTime);

      return () => {
        audioElement.removeEventListener("timeupdate", updateCurrentTime);
      };
    }
  }, []);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (audio?.url) {
      audioElement?.play().then(() => setIsPlaying(true));
    } else {
      audioElement?.pause();
      setIsPlaying(false);
    }
  }, [audio]);

  const handleLoadedMetadata = () => {
    if (audioRef.current) setDuration(audioRef.current.duration);
  };

  const handleAudioEnded = () => setIsPlaying(false);

  if (!audio?.url) return null;

  return (
    <div className="sticky bottom-0 left-0 flex size-full flex-col">
      <div onClick={handleSeek} className="w-full cursor-pointer">
        <Progress
          value={duration > 0 ? (currentTime / duration) * 100 : 0}
          className="w-full h-[5px] cursor-pointer"
          onClick={handleSeek}
        />
      </div>

      <section className="backdrop-blur-2xl flex flex-col transition-all duration-300">
        <div className="flex w-full justify-between px-6 mt-1">
          <span className="text-[11px] text-white/60 tracking-wider">
            {formatTime(currentTime)}
          </span>
          <span className="text-[11px] text-white/40 tracking-wider">
            {formatTime(duration)}
          </span>
        </div>

        <div className="flex h-[80px] w-full items-center justify-between px-4 max-md:justify-center max-md:gap-5 md:px-12">
          <audio
            ref={audioRef}
            src={audio?.url}
            preload="metadata"
            className="hidden"
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={() =>
              setCurrentTime(audioRef.current?.currentTime || 0)
            }
            onEnded={handleAudioEnded}
          />

          <div className="flex items-center gap-4 max-md:hidden">
            <Link href={`/podcast/${audio?.podcastId}`}>
              <Image
                src={audio?.imageUrl || "/images/player1.png"}
                width={64}
                height={64}
                alt="player1"
                className="aspect-square rounded-xl"
                unoptimized
              />
            </Link>
            <div className="flex w-[160px] flex-col">
              <h2 className="text-14 truncate font-semibold text-white-1">
                {audio?.title}
              </h2>
              <p className="text-12 font-normal text-white-2">
                {audio?.author}
              </p>
            </div>
          </div>

          <div className="flex-center cursor-pointer gap-3 md:gap-6">
            <div
              className="group relative flex items-center gap-1.5 cursor-pointer transition"
              onClick={rewind}
            >
              <div className="absolute inset-0 rounded-full scale-0 group-hover:scale-125 bg-white/10 transition-transform duration-200" />
              <Image
                src="/icons/reverse.svg"
                width={24}
                height={24}
                alt="rewind"
                className="relative z-10"
              />
              <h2 className="text-12 font-bold text-white-4 relative z-10">
                -5
              </h2>
            </div>

            <Image
              src={isPlaying ? "/icons/Pause.svg" : "/icons/Play.svg"}
              width={30}
              height={30}
              alt="play"
              onClick={togglePlayPause}
              className="cursor-pointer"
            />

            <div
              className="group relative flex items-center gap-1.5 cursor-pointer transition"
              onClick={forward}
            >
              <div className="absolute inset-0 rounded-full scale-0 group-hover:scale-125 bg-white/10 transition-transform duration-200" />
              <h2 className="text-12 font-bold text-white-4 relative z-10">
                +5
              </h2>
              <Image
                src="/icons/forward.svg"
                width={24}
                height={24}
                alt="forward"
                className="relative z-10"
              />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 relative">
            <Image
              src={isMuted ? "/icons/unmute.svg" : "/icons/mute.svg"}
              width={24}
              height={24}
              alt="mute unmute"
              onClick={toggleMute}
              className="cursor-pointer"
            />

            <button
              onClick={() => setAudio(undefined)}
              className="group transition relative flex items-center justify-center w-7 h-7 rounded-full border border-white/30 hover:border-white/60 hover:scale-105"
            >
              <div className="w-4 h-4 relative flex items-center justify-center">
                <span className="absolute w-[70%] h-[70%] rounded-full border border-white/60"></span>
                <span className="absolute w-[2px] h-[40%] bg-white -translate-y-[45%] rounded-full"></span>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PodcastPlayer;
