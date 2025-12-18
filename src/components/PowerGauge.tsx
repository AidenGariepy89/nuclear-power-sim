import { Box, useTheme } from "@mui/material";
import { usePower } from "./PowerProvider";
import { useReactorSelector } from "./ReactorSelector";
import { useEffect, useState } from "react";
import { useReactor } from "./ReactorProvider";
import Loading from "./Loading";

function PowerGauge() {
    const theme = useTheme();
    const { reactors } = useReactor();
    const { loading, power: powerAll } = usePower();
    const powerList = useReactorSelector(powerAll);
    const [maxPower, setMaxPower] = useState(1200);
    const [reactorColors, setReactorColors] = useState<Record<string, string>>({});

    useEffect(() => {
        const p = theme.palette;
        const availableColors = [
            p.warning.main,
            p.secondary.main,
            p.error.main,
            p.info.main,
            p.success.main,
            p.warning.light,
            p.secondary.light,
            p.error.light,
            p.info.light,
            p.success.light,
            p.warning.dark,
            p.secondary.dark,
            p.error.dark,
            p.info.dark,
            p.success.dark,
        ];
        const colors: Record<string, string> = {};

        for (let i = 0; i < reactors.length; i++) {
            const r = reactors[i];
            const idx = i % availableColors.length;
            colors[r.id] = availableColors[idx];
        }

        setReactorColors(colors);
    }, [reactors, theme]);

    const getColor = (id: string) => {
        return reactorColors[id] ?? "transparent";
    };

    const renderLegend = () => {
        const legend = [];

        if (loading) {
            return [<Loading key={-1} />];
        }

        for (let i = 0; i < powerList.length; i++) {
            const r = powerList[i].reactor;
            if (!r) continue;
            legend.push(
                <Box
                    key={r.id}
                    sx={{
                        fontSize: "12px",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                    }}
                >
                    <Box sx={{
                        width: "10px",
                        height: "10px",
                        background: getColor(r.id),
                    }} />
                    {r.name}
                </Box>
            );
        }

        return legend;
    };

    const mapPowerToAngle = (power: number) => {
        const loAngle = -90;
        const hiAngle = 90;
        const angleSpan = hiAngle - loAngle;

        if (power > maxPower) {
            setMaxPower(power);
            return hiAngle;
        }

        const loPower = 0;
        const hiPower = maxPower;
        const powerSpan = hiPower - loPower;

        const powerProgress = power / powerSpan;
        const angle = powerProgress * angleSpan + loAngle;

        return angle;
    };

    const renderNeedles = () => {
        const needles = [];
        for (let i = 0; i < powerList.length; i++) {
            const data = powerList[i];
            if (!data || !data.reactor) continue;
            const color = getColor(data.reactor.id);
            const angle = mapPowerToAngle(data.entry);

            needles.push(
                <Box
                    key={data.reactor.id}
                    sx={{
                        width: "4px",
                        height: "140px",
                        background: color,
                        position: "absolute",
                        bottom: 0,
                        left: "calc(50% - 2px)",
                        transform: `rotate(${angle}deg)`,
                        transformOrigin: "bottom",
                        transition: "400ms",
                    }}
                ></Box>
            );
        }
        return needles;
    };

    const renderTicks = () => {
        const ticks = [];
        const tickCount = 10;
        const tickInc = maxPower / (tickCount - 1);

        for (let i = 0; i < tickCount; i++) {
            const tickVal = i * tickInc;
            const angle = mapPowerToAngle(tickVal);

            ticks.push(
                <Box
                    key={i}
                    sx={{
                        width: "2px",
                        height: "20px",
                        background: theme.palette.primary.light,
                        position: "absolute",
                        bottom: 0,
                        left: "calc(50% - 1px)",
                        transform: `rotate(${angle}deg) translateY(-120px)`,
                        transformOrigin: "bottom",
                        transition: "400ms",
                        display: "flex",
                        justifyContent: "center",
                    }}
                >
                    <Box
                        sx={{
                            fontSize: "10px",
                            transform: "translateY(-20px)",
                        }}
                    >{tickVal.toFixed(0)}</Box>
                </Box>
            );
        }

        return ticks;
    };

    return (
        <Box
            sx={{
                width: "320px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                paddingTop: "25px",
            }}
        >
            <Box sx={{
                position: "relative",
                height: "140px",
                width: "280px",
            }}>
                <Box
                    sx={{
                        background: theme.palette.primary.dark,
                        position: "absolute",
                        height: "280px",
                        width: "280px",
                        borderRadius: "50%",
                        clipPath: "polygon(0 0, 100% 0, 100% 50%, 0 50%)",
                    }}
                ></Box>
                {renderTicks()}
                {renderNeedles()}
                <Box
                    sx={{
                        width: "20px",
                        height: "20px",
                        background: theme.palette.primary.light,
                        borderRadius: "50%",
                        position: "absolute",
                        bottom: "-10px",
                        left: "calc(50% - 10px)",
                        clipPath: "polygon(0 0, 100% 0, 100% 50%, 0 50%)",
                    }}
                ></Box>
                <Box
                    sx={{
                        background: "black",
                        position: "absolute",
                        width: "100%",
                        height: "10px",
                        bottom: "-10px",
                    }}
                ></Box>
                <Box
                    sx={{
                        position: "absolute",
                        bottom: "-25px",
                        width: "100%",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            fontSize: "12px",
                        }}
                    >
                        Megawatts (MW)
                    </Box>
                </Box>
            </Box>
            <Box sx={{
                paddingTop: "50px",
                display: "flex",
                justifyContent: "center",
                alignContent: "center",
                flexWrap: "wrap",
                gap: "5px",
            }}>
                {renderLegend()}
            </Box>
        </Box>
    );
}

export default PowerGauge;
