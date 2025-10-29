import { cn } from "@/lib/utils";
import Link from "next/link";

const Header = ({ title, classes }: { title?: string; classes?: string }) => {
  return (
    <header className="flex items-center justify-between">
      {title ? (
        <h1 className={cn("text-18 font-bold text-white-1", classes)}>
          {title}
        </h1>
      ) : (
        <div />
      )}
      <Link
        href={"/discover"}
        className={cn("text-16 font-semibold text-orange-1")}
      >
        See All
      </Link>
    </header>
  );
};

export default Header;
