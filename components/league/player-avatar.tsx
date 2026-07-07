import { cn } from "@/lib/utils";

function initials(name: string) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

const sizeClasses = {
    md: "h-12 w-12 text-sm",
    lg: "h-20 w-20 text-xl",
};

export function PlayerAvatar({
    name,
    photo,
    size = "md",
    className,
}: {
    name: string;
    photo?: string;
    size?: keyof typeof sizeClasses;
    className?: string;
}) {
    const base = cn("flex-shrink-0 overflow-hidden rounded-full ring-2 ring-white/70 dark:ring-slate-800", sizeClasses[size], className);

    if (photo) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- player photos are arbitrary remote/data URLs
            <img src={photo} alt={name} className={cn(base, "object-cover")} />
        );
    }

    return (
        <span
            aria-hidden
            className={cn(base, "flex items-center justify-center bg-gradient-to-br from-brand to-brand-dark font-display font-semibold text-white")}
        >
            {initials(name)}
        </span>
    );
}
