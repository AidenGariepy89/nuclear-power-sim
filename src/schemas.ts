import type { ReactorState } from "./types/ReactorState.type";
import type { TempStatus } from "./types/Temperature";

export interface GlobalData {
    id: string;
    name: string;
}

export interface PlantData {
    reactors: GlobalData[];
    plant_name: string;
}

export interface TemperatureInternal {
    amount: number;
    unit: "fahrenheit" | "celsius",
    status: TempStatus;
}

export interface TemperatureDto {
    temperature: TemperatureInternal;
}

export interface CoolantDataDto {
    coolant: "on" | "off";
}

export interface OutputInternal {
    amount: number;
    unit: "Megawatt (MW)" | "Gigawatt (GW)";
}

export interface OutputDto {
    output: OutputInternal;
}

export interface UpdateReactorTemperatureUnitDto {
    unit: "fahrenheit" | "celsius";
}

export interface LogsDto {
    dynamic_id: string[];
}

export interface FuelInternal {
    percentage: number;
}

export interface FuelDto {
    fuel: FuelInternal;
}

export interface ReactorStateDto {
    state: ReactorState;
}

export interface RodDataInternal {
    in: number;
    out: number;
}

export interface RodData {
    control_rods: RodDataInternal;
}

export interface UpdateReactorNameDto {
    name: string;
}

export interface UpdateReactorCoolant {
    coolant: "on" | "off";
}

export interface UpdatePlantName {
    name: string;
}
