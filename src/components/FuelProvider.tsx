import React, { createContext, useContext, useMemo } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";

interface FuelCtx {
    loading: boolean;
    fuel: Record<string, number>;
}

const FuelContext = createContext<FuelCtx>(null!);

export function useFuel() {
    return useContext(FuelContext);
}

export function FuelProvider({ children }: React.PropsWithChildren) {
    const { versions, getFuel } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.fuel == 0,
        fuel: getFuel(),
    }), [versions.fuel]);

    return (
        <FuelContext.Provider value={value}>
            {children}
        </FuelContext.Provider>
    );
}
