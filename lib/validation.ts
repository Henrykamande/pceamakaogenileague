import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

export const resultCreateSchema = z.object({
    fixtureId: objectId.optional(),
    seasonId: objectId,
    competition: z.enum(["Men", "Ladies"]),
    homeTeam: objectId,
    awayTeam: objectId,
    homeGoals: z.number().int().min(0),
    awayGoals: z.number().int().min(0),
    venue: z.string().optional(),
    matchDate: z.coerce.date(),
    referee: z.string().optional(),
    notes: z.string().optional(),
}).refine((data) => data.homeTeam !== data.awayTeam, {
    message: "A team cannot play against itself",
    path: ["awayTeam"],
});

// Every field optional for partial updates, but the same constraints apply.
export const resultUpdateSchema = z.object({
    fixtureId: objectId,
    seasonId: objectId,
    competition: z.enum(["Men", "Ladies"]),
    homeTeam: objectId,
    awayTeam: objectId,
    homeGoals: z.number().int().min(0),
    awayGoals: z.number().int().min(0),
    venue: z.string(),
    matchDate: z.coerce.date(),
    referee: z.string(),
    notes: z.string(),
}).partial();

export const playerCreateSchema = z.object({
    name: z.string().trim().min(1, "Name is required"),
    photo: z.string().trim().url("Photo must be a valid URL").optional().or(z.literal("")),
    team: objectId,
    competition: z.enum(["Men", "Ladies"]),
    seasonId: objectId.optional(),
    goals: z.number().int().min(0).default(0),
});

export const playerUpdateSchema = z.object({
    name: z.string().trim().min(1),
    photo: z.string().trim().url().or(z.literal("")),
    team: objectId,
    competition: z.enum(["Men", "Ladies"]),
    goals: z.number().int().min(0),
    active: z.boolean(),
}).partial();

// Scorers posted against a match: attribute goals to registered players.
export const matchScorersSchema = z.object({
    scorers: z
        .array(
            z.object({
                player: objectId,
                goals: z.number().int().min(1),
            }),
        )
        .min(1, "Add at least one scorer"),
});
