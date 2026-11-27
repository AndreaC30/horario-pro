import { Link, useLocation } from "react-router-dom";
import { IoAdd } from "react-icons/io5";

type FabProps = {
  to: string;
  label: string;
};

export function Fab({ to, label }: FabProps) {
  const location = useLocation();

  return (
    <Link
      to={to}
      state={{ from: location.pathname }}
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-primary-solid text-primary-foreground shadow-fab transition-all duration-200 ease-out hover:bg-primary-solid-hover active:scale-95 animate-pulse-soft"
      aria-label={label}
    >
      <IoAdd className="h-6 w-6" />
    </Link>
  );
}
