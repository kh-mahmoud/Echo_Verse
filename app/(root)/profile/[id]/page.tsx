import ProfileDetails from '@/components/ProfileDetails'
import React from 'react'

const page = ({params}:{params:{id:string}}) => {
  return (
    <div>
      <ProfileDetails id={params.id}/>
    </div>
  )
}

export default page
