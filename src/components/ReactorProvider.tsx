import type React from "react";
import type Reactor from "../types/Reactor.interface";
import { usePowerPlantData } from "./PowerPlantDataProvider";
import { createContext, useContext, useMemo } from "react";

interface ReactorCtx {
    loading: boolean;
    plantName: string;
    reactors: Reactor[];
    reset: () => void;
}

const ReactorContext = createContext<ReactorCtx>(null!);

export function useReactor() {
    return useContext(ReactorContext);
}

export function ReactorProvider({ children }: React.PropsWithChildren) {
    const { versions, getPlantName, getReactors, reset } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: !(versions.plantName !== 0 && versions.reactors !== 0),
        plantName: getPlantName(),
        reactors: getReactors(),
        reset,
    }), [versions.plantName, versions.reactors]);

    return (
        <ReactorContext.Provider value={value}>
            {children}
        </ReactorContext.Provider>
    );
}
