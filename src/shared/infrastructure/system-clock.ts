import type { Clock } from "@/shared/kernel";

export const systemClock: Clock = { now: () => new Date() };
