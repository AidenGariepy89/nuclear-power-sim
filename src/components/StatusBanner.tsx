import { Box, Typography, useTheme, type PaletteColor } from "@mui/material";
import { useTemperatureStatus } from "./TemperatureProvider";
import type { TempStatus } from "../types/Temperature";

function StatusBanner() {
    const theme = useTheme();
    const { currentStatus } = useTemperatureStatus();

    const statusMessage: Record<TempStatus, string> = {
        "Safe": "All systems nominal",
        "Caution": "Experiencing high temperatures",
        "Danger": "Danger! Reactors reaching critical temperature",
        "Meltdown": "REACTOR MELTDOWN!",
    };
    const statusColor: Record<TempStatus, PaletteColor> = {
        "Safe": theme.palette.primary,
        "Caution": theme.palette.warning,
        "Danger": theme.palette.error,
        "Meltdown": theme.palette.error,
    };

    let worstStatus: TempStatus = "Safe";
    for (const key of Object.keys(currentStatus)) {
        if (currentStatus[key]) {
            const status = currentStatus[key];
            if (status === "Meltdown") {
                worstStatus = status;
                break;
            } else if (status === "Danger") {
                worstStatus = status;
            } else if (status === "Caution" && worstStatus === "Safe") {
                worstStatus = status;
            }
        }
    }

    const color = statusColor[worstStatus];
    const message = statusMessage[worstStatus];
    const messageEl = (
        <Typography>
            <Box component="span" sx={{ color: color.light, fontWeight: "bold", padding: 0 }}>REACTOR STATUS </Box>
            : {message}
        </Typography>
    );
    const flash = worstStatus === "Meltdown";

    return (
        <Box
            component="div"
            sx={{
                overflow: "hidden",
                width: "100%",
                whiteSpace: "nowrap",
                position: "relative",
                padding: "10px 0",
                "&::before,&::after": {
                    content: '""',
                    position: "absolute",
                    left: 0,
                    right: 0,
                    height: "8px",
                    background: `repeating-linear-gradient(45deg, ${color.main} 0px, ${color.main} 10px, #000 10px, #000 20px)`,
                    zIndex: 10,
                    pointerEvents: "none",
                    animation: flash ? "flash 1s linear infinite" : undefined,
                },
                "&::before": {
                    top: 0,
                },
                "&::after": {
                    bottom: 0,
                },
                "@keyframes flash": {
                    "0%": {
                        opacity: "100%",
                    },
                    "50%": {
                        opacity: "0%",
                    },
                },
            }}
        >
            <Box component="div" sx={{
                display: "flex",
                "&>span": {
                    margin: 0,
                    paddingRight: "1rem",
                    animation: "scroll 5s linear infinite",
                },
                "@keyframes scroll": {
                    "0%": {
                        transform: "translateX(0%)",
                    },
                    "100%": {
                        transform: "translateX(-100%)",
                    },
                },
            }}>
                <span>{messageEl}</span>
                <span>{messageEl}</span>
                <span>{messageEl}</span>
                <span>{messageEl}</span>
                <span>{messageEl}</span>
                <span>{messageEl}</span>
            </Box>
        </Box>
    );
}

export default StatusBanner;
