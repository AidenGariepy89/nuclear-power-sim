import type React from "react";
import { createContext, useContext } from "react";
import { type ReactorApi, useReactorApi } from "../lib/useReactorApi";

const PowerPlantDataContext = createContext<ReactorApi>(null!);

export function PowerPlantDataProvider({ children }: React.PropsWithChildren) {
    const data = useReactorApi();

    return (
        <PowerPlantDataContext.Provider value={data}>
            {children}
        </PowerPlantDataContext.Provider>
    );
}

export function usePowerPlantData() {
    return useContext(PowerPlantDataContext);
}
