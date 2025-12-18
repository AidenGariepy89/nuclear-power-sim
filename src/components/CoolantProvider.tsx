import React, { createContext, useContext, useMemo } from "react";
import type { CoolantState } from "../types/CoolantState.type";
import { usePowerPlantData } from "./PowerPlantDataProvider";


interface CoolantCtx {
    loading: boolean;
    coolant: Record<string, CoolantState>;
    setCoolant: (reactorId: string, state: CoolantState) => void;
}

const CoolantContext = createContext<CoolantCtx>(null!);

export function useCoolant() {
    return useContext(CoolantContext);
}

export function CoolantProvider({ children }: React.PropsWithChildren) {
    const { versions, getCoolant, setCoolant } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.coolant == 0,
        coolant: getCoolant(),
        setCoolant,
    }), [versions.coolant]);

    return (
        <CoolantContext.Provider value={value}>
            {children}
        </CoolantContext.Provider>
    );
}
