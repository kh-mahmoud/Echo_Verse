import PodcastForm from '@/components/form/PodcastForm';
import React from 'react';


const page = () => {
  return (
    <div className='py-5'>
      <h1 className='text-20 font-bold text-white-1'>Create Podcast</h1>
      <PodcastForm/>
    </div>
  );
}

export default page;
