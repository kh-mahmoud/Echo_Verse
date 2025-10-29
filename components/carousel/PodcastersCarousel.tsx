import { CarouselProps } from "@/types";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";

const PodcastersCarousel = ({ topPodcasters }: CarouselProps) => {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = topPodcasters.filter((item) => item.totalPodcasts>0);

  return (
    <div className="w-full ">
      <Carousel
        infiniteLoop
        autoPlay
        interval={2500}
        showStatus={false}
        showThumbs={false}
        showArrows={false}
        showIndicators={false}
        swipeable={true}
        stopOnHover={true}
        emulateTouch={true}
        selectedItem={currentSlide}
        onChange={(index) => setCurrentSlide(index)}
      >
        {slides.map((item) => (
          <figure
            key={item._id}
            className="relative  h-[220px] w-full cursor-pointer rounded-xl"
            onClick={() =>
              router.push(`/podcasts/${item.podcast[0]?.podcastId}`)
            }
          >
            <Image
              src={item.image}
              alt="podcaster"
              fill
              className="object-cover"
            />

            <div className="absolute bottom-0 inset-x-0 z-10 
                bg-gradient-to-t from-black/90 via-black/40 to-transparent
                px-4 py-3 flex flex-col">
              <h2 className="text-sm font-semibold text-start text-white truncate">
                {item.podcast[0]?.title}
              </h2>
              <p className="text-xs text-gray-300 text-start mt-1 truncate">
                {item.name}
              </p>
            </div>

          </figure>
        ))}
      </Carousel>

      <div className="mt-3 flex gap-2 justify-center">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all duration-500 ease-in-out cursor-pointer 
              ${currentSlide === index ? "bg-white w-6" : "bg-gray-500/60 w-2"}`}
          />
        ))}
      </div>
    </div>
  );
};

export default PodcastersCarousel;
