import DiscoverGrid from "@/components/DiscoverGrid"



const Discover = async({ searchParams}: { searchParams : Promise<{ search: string }>}) => {

  const {search} = await searchParams

  return (
    <DiscoverGrid search={search} />
  )
}

export default Discover