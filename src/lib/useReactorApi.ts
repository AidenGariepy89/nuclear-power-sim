import { useEffect, useRef, useState } from "react";
import type Reactor from "../types/Reactor.interface";
import type { CoolantState } from "../types/CoolantState.type";
import { cToF, type TempReadings } from "../types/Temperature";
import { type ReactorRodData } from "../types/ReactorRodData.interface";
import { ApiKey } from "../secrets";
import type { CoolantDataDto, FuelDto, OutputDto, PlantData, ReactorStateDto, RodData, TemperatureDto } from "../schemas";
import type { ReactorLogs } from "../types/ReactorLogs.interface";
import type { ReactorState } from "../types/ReactorState.type";

const api = "https://nuclear.dacoder.io";

export interface ReactorApi {
    getPlantName: () => string;
    setPlantName: (name: string) => void;
    getReactors: () => Reactor[];
    getCoolant: () => Record<string, CoolantState>;
    getRState: () => Record<string, ReactorState>;
    getTemp: () => Record<string, TempReadings>;
    getPower: () => Record<string, number>;
    getLogs: () => ReactorLogs;
    getFuel: () => Record<string, number>;
    getRodData: () => Record<string, ReactorRodData>;
    setCoolant: (reactorId: string, state: CoolantState) => void;
    setReactorName: (reactorId: string, name: string) => void;
    dropRod: (reactorId: string, count?: number) => void;
    raiseRod: (reactorId: string, count?: number) => void;
    emergencyShutdown: (reactorId: string) => void;
    controlledShutdown: (reactorId: string) => void;
    maintenance: (reactorId: string) => void;
    refuel: (reactorId: string) => void;
    startReactor: (reactorId: string) => void;
    versions: {
        plantName: number;
        reactors: number;
        coolant: number;
        rstate: number;
        temp: number;
        power: number;
        logs: number;
        fuel: number;
        rods: number;
    };
    reset: () => void;
}

export function useReactorApi(): ReactorApi {
    const plantNameRef = useRef("");
    const reactorsRef = useRef<Reactor[]>([]);
    const coolantRef = useRef<Record<string, CoolantState>>({});
    const rstateRef = useRef<Record<string, ReactorState>>({});
    const tempRef = useRef<Record<string, TempReadings>>({});
    const powerRef = useRef<Record<string, number>>({});
    const logsRef = useRef<ReactorLogs>({
        logsPerReactor: {},
        timeline: [],
    });
    const fuelRef = useRef<Record<string, number>>({});
    const rodsRef = useRef<Record<string, ReactorRodData>>({});

    const [versions, setVersions] = useState({
        plantName: 0,
        reactors: 0,
        coolant: 0,
        rstate: 0,
        temp: 0,
        power: 0,
        logs: 0,
        fuel: 0,
        rods: 0,
    });
    const [resets, setResets] = useState(0);

    const bumpVersion = (key: keyof typeof versions) => {
        setVersions(v => ({ ...v, [key]: v[key] + 1 }));
    }

    const plantDataPoll = async () => {
        const res = await fetch(`${api}/reactors?apiKey=${ApiKey}`);
        const data = await res.json() as PlantData;

        if (data.plant_name !== plantNameRef.current) {
            plantNameRef.current = data.plant_name;
            bumpVersion("plantName");
        }

        let same = data.reactors.length === reactorsRef.current.length;
        if (same) {
            for (let i = 0; i < data.reactors.length; i++) {
                if (data.reactors[i].id !== reactorsRef.current[i].id
                    || data.reactors[i].name !== reactorsRef.current[i].name) {
                    same = false;
                    break;
                }
            }
        }

        if (!same) {
            reactorsRef.current = data.reactors;
            bumpVersion("reactors");
        }
    };

    useEffect(() => {
        const interval = setInterval(plantDataPoll, 1000);
        return () => clearInterval(interval);
    }, [resets]);

    useEffect(() => {
        if (reactorsRef.current.length === 0) return;

        const getIds = () => reactorsRef.current.map(r => r.id);

        const coolantPoll = async () => {
            try {
                const ids = getIds();
                const results: CoolantDataDto[] = await Promise.all(ids.map(id =>
                    fetch(`${api}/reactors/coolant/${id}?apiKey=${ApiKey}`).then(r => r.json())
                ));

                let same = true;
                for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];
                    if (coolantRef.current[id] !== results[i].coolant) {
                        same = false;
                        break;
                    }
                }

                if (!same) {
                    ids.forEach((id, i) => {
                        coolantRef.current[id] = results[i].coolant;
                    });
                    bumpVersion("coolant");
                }
            } catch (err) {
                console.error(err);
            }
        };

        const rstatePoll = async () => {
            try {
                const ids = getIds();
                const results: ReactorStateDto[] = await Promise.all(ids.map(id =>
                    fetch(`${api}/reactors/reactor-state/${id}?apiKey=${ApiKey}`).then(r => r.json())
                ));

                let same = true;
                for (let i = 0; i < ids.length; i++) {
                    const id = ids[i];
                    if (rstateRef.current[id] !== results[i].state) {
                        same = false;
                        break;
                    }
                }

                if (!same) {
                    ids.forEach((id, i) => {
                        rstateRef.current[id] = results[i].state;
                    });
                    bumpVersion("rstate");
                }
            } catch (err) {
                console.error(err);
            }
        };

        const tempPoll = async () => {
            try {
                const ids = getIds();
                const results: TemperatureDto[] = await Promise.all(ids.map(id =>
                    fetch(`${api}/reactors/temperature/${id}?apiKey=${ApiKey}`).then(r => r.json())
                ));

                ids.forEach((id, i) => {
                    if (tempRef.current[id] === undefined) {
                        tempRef.current[id] = {
                            regions: [],
                            lastReading: 0,
                            preferedUnits: "fahrenheit",
                        };
                    }

                    const t = tempRef.current[id];

                    const { amount, unit, status } = results[i].temperature;
                    let val = amount;
                    if (unit !== "fahrenheit") {
                        val = cToF(amount);
                    }

                    t.preferedUnits = unit;

                    if (t.regions.length === 0
                        || t.regions[t.regions.length - 1].status !== status) {
                        t.regions.push({
                            status: status,
                            values: [val],
                        });
                    } else {
                        t.regions[t.regions.length - 1].values.push(val);
                    }
                });

                bumpVersion("temp");
            } catch (err) {
                console.error(err);
            }
        };

        const powerPoll = async () => {
            try {
                const ids = getIds();
                const results: OutputDto[] = await Promise.all(ids.map(id =>
                    fetch(`${api}/reactors/output/${id}?apiKey=${ApiKey}`).then(r => r.json())
                ));

                let same = true;
                ids.forEach((id, i) => {
                    const last = powerRef.current[id];
                    let value = results[i].output.amount;
                    if (results[i].output.unit === "Gigawatt (GW)") {
                        value *= 1000;
                    }
                    powerRef.current[id] = results[i].output.amount;
                    if (powerRef.current[id] !== last) {
                        same = false;
                    }
                });

                if (!same) {
                    bumpVersion("power");
                }
            } catch (err) {
                console.error(err);
            }
        };

        const logsPoll = async () => {
            try {
                const ids = getIds();
                const results: Record<string, string[]>[] =
                    await fetch(`${api}/reactors/logs?apiKey=${ApiKey}`).then(r => r.json());

                const resultMap: Record<string, string[]> = {};
                for (const result of results) {
                    Object.keys(result).forEach(key => {
                        resultMap[key] = result[key];
                    });
                }

                let same = true;

                ids.forEach(id => {
                    const currentLogs: string[] | undefined = logsRef.current.logsPerReactor[id];

                    const logs: string[] | undefined = resultMap[id];
                    if (logs) {
                        if (currentLogs) {
                            let logsMatch = false;

                            if (logs.length === currentLogs.length) {
                                logsMatch = true;
                                for (let i = 0; i < logs.length; i++) {
                                    if (logs[i] !== currentLogs[i]) {
                                        logsMatch = false;
                                        break;
                                    }
                                }
                            }

                            if (!logsMatch) {
                                same = false;
                                logsRef.current.logsPerReactor[id] = logs;
                            }
                        } else {
                            same = false;
                            logsRef.current.logsPerReactor[id] = logs;
                        }
                    }
                });

                if (!same) {
                    bumpVersion("logs");

                    // Prune
                    const validIds = Object.keys(resultMap);
                    Object.keys(logsRef.current).forEach(key => {
                        if (!validIds.includes(key)) {
                            delete logsRef.current.logsPerReactor[key];
                        }
                    });

                    // Aggregate
                    const allLogs = Object
                        .keys(logsRef.current.logsPerReactor)
                        .map(key => logsRef.current.logsPerReactor[key].map(l => ({ id: key, log: l })))
                        .reduce((acc, v) => [...acc, ...v], [])
                        .map(l => {
                            const timeEndIdx = l.log.indexOf(": The");
                            const timeStr = l.log.substring(0, timeEndIdx);
                            const timestamp = new Date(timeStr);

                            const idStartIdx = l.log.indexOf("ID ");
                            const msgStartIdx = l.log.indexOf(": ", idStartIdx) + 2;
                            const msg = l.log.substring(msgStartIdx);

                            return {
                                timestamp,
                                reactor: reactorsRef.current.find(r => r.id === l.id),
                                message: msg,
                            };
                        })
                        .filter(v => v.reactor)
                        .map(v => ({ ...v, reactor: v.reactor! }))
                        .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

                    logsRef.current.timeline = allLogs;
                }
            } catch (err) {
                console.error(err);
            }
        };

        const fuelPoll = async () => {
            try {
                const ids = getIds();
                const results: FuelDto[] = await Promise.all(ids.map(id =>
                    fetch(`${api}/reactors/fuel-level/${id}?apiKey=${ApiKey}`).then(r => r.json())
                ));

                let same = true;

                ids.forEach((id, i) => {
                    const last = fuelRef.current[id];
                    fuelRef.current[id] = results[i].fuel.percentage;
                    if (fuelRef.current[id] !== last) {
                        same = false;
                    }
                });

                if (!same) {
                    bumpVersion("fuel");
                }
            } catch (err) {
                console.error(err);
            }
        };

        const rodsPoll = async () => {
            try {
                const ids = getIds();
                const results: RodData[] = await Promise.all(ids.map(id =>
                    fetch(`${api}/reactors/rod-state/${id}?apiKey=${ApiKey}`).then(r => r.json())
                ));

                let same = true;

                ids.forEach((id, i) => {
                    if (!rodsRef.current[id]
                        || (rodsRef.current[id].in !== results[i].control_rods.in
                            || rodsRef.current[id].out !== results[i].control_rods.out)
                    ) {
                        same = false;
                        rodsRef.current[id] = results[i].control_rods;
                    }
                });

                if (!same) {
                    bumpVersion("rods");
                }
            } catch (err) {
                console.error(err);
            }
        };

        const intervals: number[] = [];

        intervals.push(setInterval(coolantPoll, 1000));
        intervals.push(setInterval(rstatePoll, 1000));
        intervals.push(setInterval(tempPoll, 500));
        intervals.push(setInterval(powerPoll, 500));
        intervals.push(setInterval(logsPoll, 1000));
        intervals.push(setInterval(fuelPoll, 750));
        intervals.push(setInterval(rodsPoll, 1000));

        return () => intervals.forEach(clearInterval);
    }, [versions.reactors]);

    const reset = async () => {
        plantNameRef.current = "";
        reactorsRef.current = [];
        coolantRef.current = {};
        rstateRef.current = {};
        tempRef.current = {};
        powerRef.current = {};
        logsRef.current = {
            logsPerReactor: {},
            timeline: [],
        };
        fuelRef.current = {};
        rodsRef.current = {};
        setResets(prev => prev + 1);
        setVersions({
            plantName: 0,
            reactors:  0,
            coolant:   0,
            rstate:    0,
            temp:      0,
            power:     0,
            logs:      0,
            fuel:      0,
            rods:      0,
        });

        await fetch(`${api}/reactors/reset?apiKey=${ApiKey}`, {
            method: "POST",
        });
    };

    const setPlantName = async (name: string) => {
        const body = {
            name,
        };
        await fetch(`${api}/reactors/plant-name?apiKey=${ApiKey}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });
    };

    const emergencyShutdown = async (reactorId: string) => {
        await fetch(`${api}/reactors/emergency-shutdown/${reactorId}?apiKey=${ApiKey}`, {
            method: "POST",
        });
    };

    const setCoolant = async (reactorId: string, state: CoolantState) => {
        const body = {
            coolant: state,
        };
        await fetch(`${api}/reactors/coolant/${reactorId}?apiKey=${ApiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });
    };

    const setReactorName = async (reactorId: string, name: string) => {
        const body = {
            name,
        };
        await fetch(`${api}/reactors/set-reactor-name/${reactorId}?apiKey=${ApiKey}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });
    };

    const dropRod = (reactorId: string, count?: number) => {
        let c = count ?? 1;
        for (let i = 0; i < c; i++) {
            fetch(`${api}/reactors/drop-rod/${reactorId}?apiKey=${ApiKey}`, {
                method: "POST",
            });
        }
    };

    const raiseRod = (reactorId: string, count?: number) => {
        let c = count ?? 1;
        for (let i = 0; i < c; i++) {
            fetch(`${api}/reactors/raise-rod/${reactorId}?apiKey=${ApiKey}`, {
                method: "POST",
            });
        }
    };

    const controlledShutdown = async (reactorId: string) => {
        await fetch(`${api}/reactors/controlled-shutdown/${reactorId}?apiKey=${ApiKey}`, {
            method: "POST",
        });
    };

    const maintenance = async (reactorId: string) => {
        await fetch(`${api}/reactors/maintenance/${reactorId}?apiKey=${ApiKey}`, {
            method: "POST",
        });
    };

    const refuel = async (reactorId: string) => {
        await fetch(`${api}/reactors/refuel/${reactorId}?apiKey=${ApiKey}`, {
            method: "POST",
        });
    };

    const startReactor = async (reactorId: string) => {
        await fetch(`${api}/reactors/start-reactor/${reactorId}?apiKey=${ApiKey}`, {
            method: "POST",
        });
    };

    return {
        getPlantName: () => plantNameRef.current,
        setPlantName,
        getReactors: () => reactorsRef.current,
        getCoolant: () => coolantRef.current,
        getRState: () => rstateRef.current,
        getTemp: () => tempRef.current,
        getPower: () => powerRef.current,
        getLogs: () => logsRef.current,
        getFuel: () => fuelRef.current,
        getRodData: () => rodsRef.current,
        emergencyShutdown,
        setCoolant,
        setReactorName,
        dropRod,
        raiseRod,
        controlledShutdown,
        maintenance,
        refuel,
        startReactor,
        versions,
        reset,
    };
}
