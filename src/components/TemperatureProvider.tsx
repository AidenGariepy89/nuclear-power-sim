import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePowerPlantData } from "./PowerPlantDataProvider";
import type { TempReadings, TempStatus } from "../types/Temperature";

interface TemperatureCtx {
    loading: boolean;
    temp: Record<string, TempReadings>;
}

const TemperatureContext = createContext<TemperatureCtx>(null!);

interface TemperatureStatusCtx {
    loading: boolean;
    currentStatus: Record<string, TempStatus>;
}

const TemperatureStatusContext = createContext<TemperatureStatusCtx>(null!);

export function useTemperature() {
    return useContext(TemperatureContext);
}

export function useTemperatureStatus() {
    return useContext(TemperatureStatusContext);
}

export function TemperatureProvider({ children }: React.PropsWithChildren) {
    const { versions, getTemp } = usePowerPlantData();
    const tempStatusRef = useRef<Record<string, TempStatus>>({});
    const [tempStatusVersion, setTempStatusVersion] = useState(0);

    const tempCtx = useMemo(() => ({
        loading: versions.temp == 0,
        temp: getTemp(),
    }), [versions.temp]);

    useEffect(() => {
        const temp = getTemp();
        let same = true;
        Object.keys(temp).forEach(key => {
            if (temp[key] && temp[key].regions.length > 0) {
                const last = temp[key].regions[temp[key].regions.length - 1];
                if (tempStatusRef.current[key] !== last.status) {
                    same = false;
                    tempStatusRef.current[key] = last.status;
                }
            }
        });
        if (!same) {
            setTempStatusVersion(prev => prev + 1);
        }
    }, [versions.temp]);

    const tempStatusCtx = useMemo(() => ({
        loading: versions.temp == 0,
        currentStatus: tempStatusRef.current,
    }), [tempStatusVersion]);

    return (
        <TemperatureContext.Provider value={tempCtx}>
            <TemperatureStatusContext.Provider value={tempStatusCtx}>
                {children}
            </TemperatureStatusContext.Provider>
        </TemperatureContext.Provider>
    );
}
