import { cn } from "@/lib/utils";

// Deterministic, distinct crest color per club so fallbacks stay consistent everywhere.
const CREST_COLORS = [
    "#006b3f",
    "#f4b400",
    "#0ea5a4",
    "#7c3aed",
    "#f97316",
    "#0284c7",
    "#dc2626",
    "#0f766e",
];

function colorForTeam(seed: string) {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
        hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    }
    return CREST_COLORS[hash % CREST_COLORS.length];
}

function initials(name: string) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

const sizeClasses = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-9 w-9 text-xs",
    lg: "h-14 w-14 text-lg",
};

export function TeamCrest({
    name,
    shortName,
    logo,
    size = "md",
    className,
}: {
    name: string;
    shortName?: string;
    logo?: string;
    size?: keyof typeof sizeClasses;
    className?: string;
}) {
    if (logo) {
        return (
            // eslint-disable-next-line @next/next/no-img-element -- club crests are arbitrary remote/data URLs
            <img
                src={logo}
                alt={`${name} crest`}
                className={cn("flex-shrink-0 rounded-full object-cover ring-1 ring-black/5", sizeClasses[size], className)}
            />
        );
    }

    return (
        <span
            aria-hidden
            className={cn(
                "flex flex-shrink-0 items-center justify-center rounded-full font-display font-semibold text-white ring-1 ring-black/10",
                sizeClasses[size],
                className,
            )}
            style={{ backgroundColor: colorForTeam(shortName || name) }}
        >
            {initials(shortName || name)}
        </span>
    );
}
