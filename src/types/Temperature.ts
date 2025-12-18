export interface TempReadings {
    regions: TempRegion[];
    lastReading: number;
    preferedUnits: "fahrenheit" | "celsius";
}

export type TempStatus = "Safe" | "Caution" | "Danger" | "Meltdown";

export interface TempRegion {
    status: TempStatus;
    /**
     * Stored as fahrenheit.
     */
    values: number[];
}

export function fToC(f: number): number {
    return (f - 32) * (5 / 9);
}

export function cToF(c: number): number {
    return (c * 9 / 5) + 32;
}
