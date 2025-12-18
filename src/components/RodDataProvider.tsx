import React, { createContext, useContext, useMemo } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";
import type { ReactorRodData } from "../types/ReactorRodData.interface";

interface RodDataCtx {
    loading: boolean;
    rods: Record<string, ReactorRodData>;
    dropRod: (reactorId: string, count?: number) => void;
    raiseRod: (reactorId: string, count?: number) => void;
}

const RodDataContext = createContext<RodDataCtx>(null!);

export function useRodData() {
    return useContext(RodDataContext);
}

export function RodDataProvider({ children }: React.PropsWithChildren) {
    const { versions, getRodData, dropRod, raiseRod } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.rods == 0,
        rods: getRodData(),
        dropRod,
        raiseRod,
    }), [versions.rods]);

    return (
        <RodDataContext.Provider value={value}>
            {children}
        </RodDataContext.Provider>
    );
}
