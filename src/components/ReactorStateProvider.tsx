import React, { createContext, useContext, useMemo } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";

interface ReactorStateCtx {
    loading: boolean;
    state: Record<string, string>;
}

const ReactorStateContext = createContext<ReactorStateCtx>(null!);

export function useReactorState() {
    return useContext(ReactorStateContext);
}

export function ReactorStateProvider({ children }: React.PropsWithChildren) {
    const { versions, getRState } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.rstate == 0,
        state: getRState(),
    }), [versions.rstate]);

    return (
        <ReactorStateContext.Provider value={value}>
            {children}
        </ReactorStateContext.Provider>
    );
}
