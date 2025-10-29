import { Loader } from "lucide-react";




const LoaderSpinner = () => {
  return (
    <div className="flex gap-1 tex-white">
      <Loader className="animate-spin" />
      <span>Loading</span>
    </div>
  );
};

export default LoaderSpinner;
