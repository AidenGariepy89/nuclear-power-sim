import React, { createContext, useContext, useMemo } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";
import type { ReactorRodData } from "../types/ReactorRodData.interface";

interface RodDataCtx {
    loading: boolean;
    rods: Record<string, ReactorRodData>;
}

const RodDataContext = createContext<RodDataCtx>(null!);

export function useRodData() {
    return useContext(RodDataContext);
}

export function RodDataProvider({ children }: React.PropsWithChildren) {
    const { versions, getRodData } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.rods == 0,
        rods: getRodData(),
    }), [versions.rods]);

    return (
        <RodDataContext.Provider value={value}>
            {children}
        </RodDataContext.Provider>
    );
}
