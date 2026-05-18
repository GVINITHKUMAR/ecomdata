interface UserAvatarProps {
  name: string;
  size?: "sm" | "md";
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function UserAvatar({ name, size = "md" }: UserAvatarProps) {
  const sizeClass = size === "sm" ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm";

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-semibold text-white ${sizeClass}`}
      aria-hidden
    >
      {getInitials(name || "U")}
    </div>
  );
}
