import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";

interface GetStartedButtonProps {
  href: string;
  onClick?: () => void;
  className?: string;
}

export function GetStartedButton({ href, onClick, className }: GetStartedButtonProps) {
  return (
    <Button asChild className={`group relative overflow-hidden ${className ?? ""}`} size="lg">
      <Link href={href} onClick={onClick}>
        <span className="mr-8 transition-opacity duration-500 group-hover:opacity-0">
          Get Started
        </span>
        <span
          aria-hidden="true"
          className="absolute right-1 top-1 bottom-1 rounded-sm z-10 grid w-1/4 place-items-center transition-all duration-500 bg-primary-foreground/15 group-hover:w-[calc(100%-0.5rem)] group-active:scale-95"
        >
          <ChevronRight size={16} strokeWidth={2} />
        </span>
      </Link>
    </Button>
  );
}
