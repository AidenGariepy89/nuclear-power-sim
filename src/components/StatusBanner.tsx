import type React from "react";
import { Box } from "@mui/material";

function StatusBanner({ color, children }: { color: string, children: React.ReactNode }) {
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
                    background: `repeating-linear-gradient(45deg, ${color} 0px, ${color} 10px, #000 10px, #000 20px)`,
                    zIndex: 10,
                    pointerEvents: "none",
                },
                "&::before": {
                    top: 0,
                },
                "&::after": {
                    bottom: 0,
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
                <span>{children}</span>
                <span>{children}</span>
                <span>{children}</span>
                <span>{children}</span>
                <span>{children}</span>
                <span>{children}</span>
            </Box>
        </Box>
    );
}

export default StatusBanner;
