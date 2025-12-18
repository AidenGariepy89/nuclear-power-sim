import type React from "react";
import type Reactor from "../types/Reactor.interface";
import { usePowerPlantData } from "./PowerPlantDataProvider";
import { createContext, useContext, useMemo } from "react";

interface ReactorCtx {
    loading: boolean;
    plantName: string;
    reactors: Reactor[];
    reactorsById: Record<string, Reactor>;
    reset: () => void;
    setPlantName: (name: string) => void;
    emergencyShutdown: (reactorId: string) => void;
    controlledShutdown: (reactorId: string) => void;
    maintenance: (reactorId: string) => void;
    refuel: (reactorId: string) => void;
    startReactor: (reactorId: string) => void;
}

const ReactorContext = createContext<ReactorCtx>(null!);

export function useReactor() {
    return useContext(ReactorContext);
}

export function ReactorProvider({ children }: React.PropsWithChildren) {
    const {
        versions,
        getPlantName,
        setPlantName,
        getReactors,
        reset,
        emergencyShutdown,
        setReactorName,
        controlledShutdown,
        maintenance,
        refuel,
        startReactor,
    } = usePowerPlantData();

    const value = useMemo(() => {
        const reactors = getReactors();
        const reactorsById: Record<string, Reactor> = {};
        for (const reactor of reactors) {
            reactorsById[reactor.id] = reactor;
        }
        return {
            loading: !(versions.plantName !== 0 && versions.reactors !== 0),
            plantName: getPlantName(),
            setPlantName: setPlantName,
            reactors,
            reactorsById,
            reset,
            emergencyShutdown,
            setReactorName,
            controlledShutdown,
            maintenance,
            refuel,
            startReactor,
        };
    }, [versions.plantName, versions.reactors]);

    return (
        <ReactorContext.Provider value={value}>
            {children}
        </ReactorContext.Provider>
    );
}
