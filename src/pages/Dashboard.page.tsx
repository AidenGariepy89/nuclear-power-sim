import { Box, Button, Typography } from "@mui/material";
import StatusBanner from "../components/StatusBanner";
import { PanelManager, type FallbackInputHandler } from "../components/PanelManager";
import Panel from "../components/Panel";
import { useReactor } from "../components/ReactorProvider";
import Loading from "../components/Loading";
import TextInput from "../components/TextInput";
import ReactorList from "../components/ReactorList";
import PowerGauge from "../components/PowerGauge";
import Logs from "../components/Logs";
import { useRodData } from "../components/RodDataProvider";
import { useFuel } from "../components/FuelProvider";
import { fToC } from "../types/Temperature";
import { useTemperature } from "../components/TemperatureProvider";
import { useReactorState } from "../components/ReactorStateProvider";
import { useCoolant } from "../components/CoolantProvider";
import EmergencyShutdown from "../components/EmergencyShutdown";
import Operations from "../components/Operations";
import { usePanelInput } from "../lib/usePanelInput";
import { useReactorSelector } from "../components/ReactorSelector";

interface NavNode {
    up?: string;
    down?: string;
    left?: string;
    right?: string;
}

function Dashboard() {
    const { loading, plantName, setPlantName } = useReactor();

    const nav: Record<string, NavNode> = {
        "reactor-list": {
            up: "plant-name",
            right: "power-gauge",
            down: "logs",
        },
        "plant-name": {
            down: "power-gauge",
            left: "reactor-list",
            right: "ops",
        },
        "power-gauge": {
            left: "reactor-list",
            up: "plant-name",
            down: "rstate",
            right: "ops",
        },
        "logs": {
            up: "reactor-list",
        },
        "e-shutdown": {
            up: "rstate",
            left: "reactor-list",
            right: "ops",
        },
        "ops": {
            up: "temp",
            left: "power-gauge",
            down: "coolant",
        },
        "coolant": {
            up: "ops",
            left: "e-shutdown",
            right: "fuel",
            down: "reset",
        },
        "temp": {
            up: "plant-name",
            down: "ops",
            left: "power-gauge",
        },
        "fuel": {
            up: "ops",
            left: "coolant",
            right: "rods",
            down: "reset",
        },
        "rods": {
            up: "ops",
            left: "fuel",
            right: "reset",
            down: "reset",
        },
        "reset": {
            up: "ops",
            left: "e-shutdown",
        },
        "rstate": {
            up: "power-gauge",
            left: "reactor-list",
            right: "ops",
            down: "e-shutdown",
        },
        "--fallback--": {
            up: "reactor-list",
            down: "reactor-list",
            left: "reactor-list",
            right: "reactor-list",
        },
    };

    const fallback: FallbackInputHandler = (input, focused, setFocused) => {
        let dir: "left" | "right" | "up" | "down" | null = null;

        if (input.up) {
            dir = "up";
        }
        if (input.down) {
            dir = "down";
        }
        if (input.left) {
            dir = "left";
        }
        if (input.right) {
            dir = "right";
        }

        if (dir) {
            if (focused) {
                const node = nav[focused] ?? nav["--fallback--"];
                if (node) {
                    const link = node[dir];
                    if (link) {
                        setFocused(link);
                        return true;
                    }
                }
            } else {
            }
        }

        return false;
    };

    return (
        <PanelManager
            defaultFocused="reactor-list"
            fallbackInputHandler={fallback}
        >
            <Box sx={{
                height: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
            }}>
                <StatusBanner />

                <Box sx={{ display: "flex", justifyContent: "center", paddingTop: "20px" }}>
                    <Panel id="plant-name">
                        <Box sx={{ display: "flex", gap: "10px", padding: "10px" }}>
                            {loading ?
                                <>
                                    <Typography color="secondary">Loading Power Plant: </Typography>
                                    <Loading />
                                </>
                                :
                                <TextInput
                                    value={plantName}
                                    setValue={setPlantName}
                                />
                            }
                        </Box>
                    </Panel>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        padding: "20px",
                        gap: "20px",
                        height: "80vh",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "20px",
                            width: "500px",
                        }}
                    >
                        <Panel id="reactor-list" style={{ width: "100%" }}>
                            <ReactorList />
                        </Panel>
                        <Panel id="logs" style={{ flexGrow: 1, width: "100%" }}>
                            <Logs />
                        </Panel>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "20px",
                            alignItems: "center",
                            justifyContent: "space-between",
                            // width: "500px",
                        }}
                    >
                        <Panel id="power-gauge">
                            <PowerGauge />
                        </Panel>
                        <Panel id="rstate">
                            <RStateTest />
                        </Panel>
                        <Panel id="e-shutdown">
                            <EmergencyShutdown />
                        </Panel>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "20px",
                            flex: 1,
                        }}
                    >
                        <Panel id="temp" style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                            <TempTest />
                        </Panel>
                        <Panel id="ops" style={{ width: "100%" }}>
                            <Operations />
                        </Panel>
                        <Box style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
                            <Panel id="coolant">
                                <CoolantTest />
                            </Panel>
                            <Panel id="fuel">
                                <FuelTest />
                            </Panel>
                            <Panel id="rods">
                                <RodsTest />
                            </Panel>
                        </Box>
                        <Panel id="reset">
                            <ResetBtn />
                        </Panel>
                    </Box>
                </Box>

                <Box sx={{ marginTop: "auto" }}>
                    <StatusBanner />
                </Box>
            </Box>
        </PanelManager>
    );
}

function CoolantTest() {
    const { loading, coolant } = useCoolant();
    const filtered = useReactorSelector(coolant);

    return (
        <div style={{ fontSize: "12px", padding: "10px" }}>
            Coolant
            {loading ? <Loading /> : filtered.map(r => 
                <Box key={r.reactor?.id}>
                    {r.reactor?.name} : {r.entry}
                </Box>
            )}
        </div>
    );
}

function RStateTest() {
    const { loading, state } = useReactorState();
    const filtered = useReactorSelector(state);

    return (
        <div style={{ fontSize: "12px", padding: "10px" }}>
            State
            {loading ? <Loading /> : filtered.map(r => 
                <div key={r.reactor?.id}>
                    {r.reactor?.name} : {r.entry}
                </div>
            )}
        </div>
    );
}

function TempTest() {
    const { loading, temp } = useTemperature();
    const filtered = useReactorSelector(temp);

    return (
        <div style={{ fontSize: "12px", padding: "10px" }}>
            Temperature
            {loading ? <Loading /> : filtered.map(r => { 
                if (!r.reactor || r.entry === undefined || r.entry.regions.length === 0) {
                    return (
                        <div key={r.reactor?.id}>
                            {r.reactor?.name} : No Data
                        </div>
                    );
                }

                const last = r.entry.regions[r.entry.regions.length - 1];
                const unit = r.entry.preferedUnits === "fahrenheit" ? "F" : "C";
                let val = last.values[last.values.length - 1];
                if (unit === "C") {
                    val = fToC(val);
                }

                return (
                    <div key={r.reactor.id}>
                        {r.reactor.name} : {`${val ?? "No Data"}°${unit}`} [{last.status}]
                    </div>
                );
            })}
        </div>
    );
}

function FuelTest() {
    const { loading, fuel } = useFuel();
    const filtered = useReactorSelector(fuel);

    return (
        <div style={{ fontSize: "12px", padding: "10px" }}>
            Fuel
            {loading ? <Loading /> : filtered.map(r => 
                <div key={r.reactor?.id}>
                    {r.reactor?.name} : {r.entry.toFixed(1)}%
                </div>
            )}
        </div>
    );
}

function RodsTest() {
    const { loading, rods } = useRodData();
    const filtered = useReactorSelector(rods);

    return (
        <div style={{ fontSize: "12px", padding: "10px" }}>
            Rods
            {loading ? <Loading /> : filtered.map(r => 
                <div key={r.reactor?.id}>
                    {r.reactor?.name} : (in: {r.entry.in}, out: {r.entry.out})
                </div>
            )}
        </div>
    );
}

function ResetBtn() {
    const { reset } = useReactor();

    usePanelInput(input => {
        if (input.enter) {
            reset();
            return true;
        }
    });

    return (
        <Button onClick={reset}>Reset</Button>
    );
}

export default Dashboard;
