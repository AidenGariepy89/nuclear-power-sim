import React, { createContext, useContext, useMemo } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";
import type { ReactorLogs } from "../types/ReactorLogs.interface";

interface LogsCtx {
    loading: boolean;
    logs: ReactorLogs;
}

const LogsContext = createContext<LogsCtx>(null!);

export function useLogs() {
    return useContext(LogsContext);
}

export function LogsProvider({ children }: React.PropsWithChildren) {
    const { versions, getLogs } = usePowerPlantData();

    const value = useMemo(() => ({
        loading: versions.logs == 0,
        logs: getLogs(),
    }), [versions.logs]);

    return (
        <LogsContext.Provider value={value}>
            {children}
        </LogsContext.Provider>
    );
}
