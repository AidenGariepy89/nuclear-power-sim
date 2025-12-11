import { Box, Button, Typography, useTheme } from "@mui/material";
import StatusBanner from "../components/StatusBanner";
import ReactorList from "../components/ReactorList";
import { PanelManager, type FallbackInputHandler } from "../components/PanelManager";
import Panel from "../components/Panel";
import { useReactor } from "../components/ReactorProvider";
import { useCoolant } from "../components/CoolantProvider";
import Loading from "../components/Loading";
import { useReactorState } from "../components/ReactorStateProvider";
import { useTemperature } from "../components/TemperatureProvider";
import { usePower } from "../components/PowerProvider";
import { useLogs } from "../components/LogsProvider";
import { useFuel } from "../components/FuelProvider";
import { useRodData } from "../components/RodDataProvider";
import { fToC } from "../types/Temperature";

function Dashboard() {
    const theme = useTheme();

    const { plantName, reset } = useReactor();

    const reactorMessageText = "All systems nominal";
    const reactorMessage = (
        <Typography>
            <Box component="span" sx={{ color: "primary.light", fontWeight: "bold", padding: 0 }}>REACTOR STATUS </Box>
            : {reactorMessageText}
        </Typography>
    );

    const fallback: FallbackInputHandler = (input, focused, setFocused) => {
        input;
        focused;
        setFocused;
    };

    return (
        <PanelManager defaultFocused="reactor-list" fallbackInputHandler={fallback}>
            <Box sx={{
                height: "100vh",
                display: "flex",
                flexDirection: "column",
            }}>
                <StatusBanner color={theme.palette.primary.main}>{reactorMessage}</StatusBanner>

                <Typography sx={{ textAlign: "center", margin: "10px" }}>{plantName}</Typography>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "auto auto auto auto",
                    gridTemplateRows: "auto auto auto",
                    gap: "20px",
                    padding: "20px",
                    flexWrap: "wrap",
                }}>
                    <Panel id="reactor-list">
                        <ReactorList />
                    </Panel>
                    <Panel id="coolant">
                        <CoolantTest />
                    </Panel>
                    <Panel id="rstate">
                        <RStateTest />
                    </Panel>
                    <Panel id="temp">
                        <TempTest />
                    </Panel>
                    <Panel id="power">
                        <PowerTest />
                    </Panel>
                    <Panel id="logs">
                        <LogsTest />
                    </Panel>
                    <Panel id="fuel">
                        <FuelTest />
                    </Panel>
                    <Panel id="rods">
                        <RodsTest />
                    </Panel>
                    <Panel id="reset">
                        <Button onClick={reset}>Reset</Button>
                    </Panel>
                </div>

                <Box sx={{ marginTop: "auto" }}>
                    <StatusBanner color={theme.palette.primary.main}>{reactorMessage}</StatusBanner>
                </Box>
            </Box>
        </PanelManager>
    );
}

function CoolantTest() {
    const { loading, coolant } = useCoolant();
    const { reactors } = useReactor();

    return (
        <div style={{ fontSize: "12px" }}>
            Coolant
            {loading ? <Loading /> : reactors.map(r => 
                <div key={r.id}>
                    {r.name} : {coolant[r.id]}
                </div>
            )}
        </div>
    );
}

function RStateTest() {
    const { loading, state } = useReactorState();
    const { reactors } = useReactor();

    return (
        <div style={{ fontSize: "12px" }}>
            State
            {loading ? <Loading /> : reactors.map(r => 
                <div key={r.id}>
                    {r.name} : {state[r.id]}
                </div>
            )}
        </div>
    );
}

function TempTest() {
    const { loading, temp } = useTemperature();
    const { reactors } = useReactor();

    return (
        <div style={{ fontSize: "12px" }}>
            Temperature
            {loading ? <Loading /> : reactors.map(r => { 
                if (temp[r.id] === undefined || temp[r.id].regions.length === 0) {
                    return (
                        <div key={r.id}>
                            {r.name} : No Data
                        </div>
                    );
                }

                const last = temp[r.id].regions[temp[r.id].regions.length - 1];
                const unit = temp[r.id].preferedUnits === "fahrenheit" ? "F" : "C";
                let val = last.values[last.values.length - 1];
                if (unit === "C") {
                    val = fToC(val);
                }

                return (
                    <div key={r.id}>
                        {r.name} : {`${val ?? "No Data"}°${unit}`} [{last.status}]
                    </div>
                );
            })}
        </div>
    );
}

function PowerTest() {
    const { loading, power } = usePower();
    const { reactors } = useReactor();

    return (
        <div style={{ fontSize: "12px" }}>
            Power
            {loading ? <Loading /> : reactors.map(r => 
                <div key={r.id}>
                    {r.name} : {power[r.id]}
                </div>
            )}
        </div>
    );
}

function LogsTest() {
    const { loading, logs } = useLogs();

    if (loading) {
        return <div>
            Logs
            <Loading />
        </div>;
    }

    const timestamp = (t: Date): string => {
        return `${t.getMonth()}/${t.getDate()}/${t.getFullYear()} `
            + `${t.getHours()}:${t.getMinutes()}:${t.getSeconds()}`;
    };

    return (
        <div>
            Logs
            <div
                style={{
                    overflow: "scroll",
                    maxWidth: "500px",
                    height: "200px",
                }}
            >
                {logs.timeline.map(l =>
                    <Box key={l.timestamp.toString()} sx={{
                        display: "flex",
                        gap: "10px",
                        textWrap: "nowrap",
                    }}>
                        <Typography fontSize="10px">{timestamp(l.timestamp)}</Typography>
                        <Typography fontSize="10px">[{l.reactor.name}]</Typography>
                        <Typography fontSize="10px">{l.message}</Typography>
                    </Box>
                )}
            </div>
        </div>
    );
}

function FuelTest() {
    const { loading, fuel } = useFuel();
    const { reactors } = useReactor();

    return (
        <div style={{ fontSize: "12px" }}>
            Fuel
            {loading ? <Loading /> : reactors.map(r => 
                <div key={r.id}>
                    {r.name} : {fuel[r.id]?.toFixed(1)}%
                </div>
            )}
        </div>
    );
}

function RodsTest() {
    const { loading, rods } = useRodData();
    const { reactors } = useReactor();

    return (
        <div style={{ fontSize: "12px" }}>
            Rods
            {loading ? <Loading /> : reactors.map(r => 
                <div key={r.id}>
                    {r.name} : (in: {rods[r.id]?.in}, out: {rods[r.id]?.out})
                </div>
            )}
        </div>
    );
}

export default Dashboard;
