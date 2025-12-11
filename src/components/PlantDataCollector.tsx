import type React from "react";
import type { Reactor } from "../types/Reactor.interface";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ApiKey } from "../secrets";
import type { CoolantDataDto, PlantData, ReactorStateDto, TemperatureDto } from "../schemas";
import type { CoolantState } from "../types/CoolantState.type";
import { cToF, type TempRegion } from "../types/Temperature";

interface ReactorContext {
    loading: boolean;
    plantName: string;
    reactors: Reactor[];
    reset: () => void;
}

export const ReactorCtx = createContext<ReactorContext>(null!);

interface CoolantContext {
    loading: boolean;
    coolant: Record<string, CoolantState>;
    // setCoolantState: (id: string, state: CoolantState) => void;
}

export const CoolantCtx = createContext<CoolantContext>(null!);

interface RStateContext {
    loading: boolean;
    state: Record<string, string>;
}

export const RStateCtx = createContext<RStateContext>(null!);

interface TempContext {
    temp: Record<string, TempRegion[]>;
}

export const TempCtx = createContext<TempContext>(null!);

const api = "https://nuclear.dacoder.io";

function post(path: string, body?: string): Promise<Response> {
    return fetch(`${api}${path}?apiKey=${ApiKey}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: body,
    });
}

function PlantDataCollector({ children }: React.PropsWithChildren) {
    // const [plantName, setPlantName]                     = useState<string>("");
    // const [reactors, setReactors]                       = useState<Reactor[]>([]);
    // const [reactorsLoading, setReactorsLoading]         = useState(true);
    // const [coolant, setCoolant]                         = useState<Record<string, CoolantState>>({});
    // const [coolantLoading, setCoolantLoading]           = useState(true);
    // const [reactorState, setReactorState]               = useState<Record<string, string>>({});
    // const [reactorStateLoading, setReactorStateLoading] = useState(true);
    // const [temp, setTemp]                               = useState<Record<string, TempRegion[]>>({});

    const plantNameRef = useRef("");
    const [plantNameV, setPlantNameV] = useState(0);
    const reactorsRef = useRef<Reactor[]>([]);
    const [reactorsV, setReactorsV] = useState(0);
    const [reactorsLoading, setReactorsLoading] = useState(true);
    const coolantRef = useRef<Record<string, CoolantState>>({});
    const [coolantV, setCoolantV] = useState(0);
    const [coolantLoading, setCoolantLoading] = useState(true);
    const rstateRef = useRef<Record<string, string>>({});
    const [rstateV, setRStateV] = useState(0);
    const tempRef = useRef<Record<string, TempRegion[]>>({});
    const [tempV, setTempV] = useState(0);

    useEffect(() => {
        const intervals: number[] = [];

        const plantDataPoll = async () => {
            const reactorsFetch = await fetch(`${api}/reactors?apiKey=${ApiKey}`);
            const reactorsData  = await reactorsFetch.json() as PlantData;

            setPlantName(reactorsData.plant_name);
            setReactors(reactorsData.reactors.map(v => {
                return {
                    id: v.id,
                    name: v.name,
                };
            }));
            setReactorsLoading(false);
        };

        intervals.push(setInterval(plantDataPoll, 1000));

        return () => {
            for (const interval of intervals) {
                clearInterval(interval);
            }
        };
    }, []);

    useEffect(() => {
        const intervals: number[] = [];

        const coolantPoll = async () => {
            if (reactors.length === 0) return;

            const fetches: Promise<Response>[] = [];
            const ids: string[] = [];
            for (const reactor of reactors) {
                fetches.push(fetch(`${api}/reactors/coolant/${reactor.id}?apiKey=${ApiKey}`));
                ids.push(reactor.id);
            }

            const responses = await Promise.all(fetches);
            for (let i = 0; i < responses.length; i++) {
                const data = await responses[i].json() as CoolantDataDto;
                setCoolant(prev => {
                    return {
                        ...prev,
                        [ids[i]]: data.coolant,
                    };
                });
            }

            setCoolantLoading(false);
        };

        const statePoll = async () => {
            if (reactors.length === 0) return;

            const fetches: Promise<Response>[] = [];
            const ids: string[] = [];
            for (const reactor of reactors) {
                fetches.push(fetch(`${api}/reactors/reactor-state/${reactor.id}?apiKey=${ApiKey}`));
                ids.push(reactor.id);
            }

            const responses = await Promise.all(fetches);
            for (let i = 0; i < responses.length; i++) {
                const data = await responses[i].json() as ReactorStateDto;
                setReactorState(prev => {
                    return {
                        ...prev,
                        [ids[i]]: data.state,
                    };
                });
            }

            setReactorStateLoading(false);
        };

        const tempPoll = async () => {
            if (reactors.length === 0) return;

            const fetches: Promise<Response>[] = [];
            const ids: string[] = [];
            for (const reactor of reactors) {
                fetches.push(fetch(`${api}/reactors/temperature/${reactor.id}?apiKey=${ApiKey}`));
                ids.push(reactor.id);
            }

            const responses = await Promise.all(fetches);
            for (let i = 0; i < responses.length; i++) {
                const data = await responses[i].json() as TemperatureDto;
                setTemp(prev => {
                    const id = ids[i];
                    const temps = prev[id];
                    let value: number = data.temperature.amount;
                    if (data.temperature.unit != "fahrenheit") {
                        value = cToF(value);
                    }
                    if (!temps || temps.length === 0) {
                        return {
                            ...prev,
                            [id]: [{
                                status: data.temperature.status,
                                values: [value],
                            }],
                        };
                    }
                    if (temps[temps.length - 1].status === data.temperature.status) {
                        return {
                            ...prev,
                            [id]: temps.map((t, idx) => {
                                if (idx === temps.length - 1) {
                                    return {
                                        status: t.status,
                                        values: [...t.values, value],
                                    }
                                }
                                return t;
                            }),
                        };
                    }
                    return {
                        ...prev,
                        [id]: [
                            ...temps,
                            {
                                status: data.temperature.status,
                                values: [value],
                            },
                        ],
                    };
                });
            }
        };

        intervals.push(setInterval(coolantPoll, 1000));
        intervals.push(setInterval(statePoll, 1000));
        intervals.push(setInterval(tempPoll, 500));

        return () => {
            for (const interval of intervals) {
                clearInterval(interval);
            }
        };
    }, [reactors]);

    const setCoolantState = async (id: string, state: CoolantState) => {
        const body = JSON.stringify({ coolant: state });
        const res = await post(`/reactors/coolant/${id}`, body);
        if (res.status !== 201) {
            console.error(res);
            console.error(await res.json());
        }
    };

    const reset = async () => {
        const res = await post("/reactors/reset");
        if (res.status !== 201) {
            console.error(res);
            console.error(await res.json());
        }
        setTemp({});
    };

    return (
        <PlantContext.Provider value={{
            plantName,
            reactors,
            reactorsLoading,
            coolant,
            coolantLoading,
            setCoolantState,
            reactorState,
            reactorStateLoading,
            temp,
            reset,
        }}>
            {children}
        </PlantContext.Provider>
    );
}

export default PlantDataCollector;
