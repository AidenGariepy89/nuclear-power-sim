import React, { createContext, useContext, useMemo } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";

interface PowerCtx {
    loading: boolean;
    power: Record<string, number>;
}

const PowerContext = createContext<PowerCtx>(null!);

export function usePower() {
    return useContext(PowerContext);
}

export function PowerProvider({ children }: React.PropsWithChildren) {
    const { versions, getPower } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.power == 0,
        power: getPower(),
    }), [versions.power]);

    return (
        <PowerContext.Provider value={value}>
            {children}
        </PowerContext.Provider>
    );
}
