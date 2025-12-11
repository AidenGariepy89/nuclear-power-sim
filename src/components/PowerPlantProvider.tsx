import type React from "react";
import { ReactorProvider } from "./ReactorProvider";
import { CoolantProvider } from "./CoolantProvider";
import { ReactorStateProvider } from "./ReactorStateProvider";
import { TemperatureProvider } from "./TemperatureProvider";
import { PowerProvider } from "./PowerProvider";
import { LogsProvider } from "./LogsProvider";
import { FuelProvider } from "./FuelProvider";
import { RodDataProvider } from "./RodDataProvider";

export function PowerPlantProvider({ children }: React.PropsWithChildren) {
    return (
        <ReactorProvider>
            <CoolantProvider>
                <ReactorStateProvider>
                    <TemperatureProvider>
                        <PowerProvider>
                            <LogsProvider>
                                <FuelProvider>
                                    <RodDataProvider>
                                        {children}
                                    </RodDataProvider>
                                </FuelProvider>
                            </LogsProvider>
                        </PowerProvider>
                    </TemperatureProvider>
                </ReactorStateProvider>
            </CoolantProvider>
        </ReactorProvider>
    );
}
