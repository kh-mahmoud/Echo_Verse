'use client'


import { api } from '@/convex/_generated/api'
import { PodcastCardProps } from '@/types'
import { useMutation } from 'convex/react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React from 'react'

const PodcastCard = ({podcast}: {podcast:PodcastCardProps}) => {
   const router = useRouter()
   const updateView = useMutation(api.podcasts.updatePodcastViews)


  const handleViews = async()=>{
     await updateView({podcastId:podcast._id})
     router.push(`/podcast/${podcast._id}`,{scroll:true})
  }



  return (
    <div className="cursor-pointer" onClick={handleViews} >
      <figure className="flex flex-col gap-2">
        <Image 
          src={podcast.imageUrl}
          width={174}
          height={174}
          alt={podcast.title}
          className="aspect-square h-fit w-full rounded-xl 2xl:size-[200px]"
          unoptimized
        />
        <div className="flex flex-col">
          <h1 className="text-16 truncate font-bold text-white-1">{podcast.title}</h1>
          <h2 className="text-12 truncate font-normal capitalize text-white-4">{podcast.description}</h2>
        </div>
      </figure>
    </div>
  )
}

export default PodcastCard