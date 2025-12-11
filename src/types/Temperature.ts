export interface TempReadings {
    regions: TempRegion[];
    lastReading: number;
    preferedUnits: "fahrenheit" | "celsius";
}

export interface TempRegion {
    status: string;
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
