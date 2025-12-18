import { Box, Typography } from "@mui/material";
import { useReactor } from "./ReactorProvider";
import { useContext, useEffect, useState } from "react";
import { ReactorSelectorContext } from "./ReactorSelector";
import { usePanel } from "./Panel";
import { usePanelInput } from "../lib/usePanelInput";


function EmergencyShutdown() {
    const { reactors, emergencyShutdown } = useReactor();
    const { numSelected, isSelected, allSelected } = useContext(ReactorSelectorContext);
    const [primed, setPrimed] = useState(false);
    const { isFocused } = usePanel();

    const trigger = () => {
        setPrimed(false);

        for (const reactor of reactors) {
            if (allSelected || isSelected(reactor)) {
                emergencyShutdown(reactor.id);
            }
        }
    };

    useEffect(() => {
        setPrimed(false);
    }, [isFocused]);

    usePanelInput(input => {
        if (input.enter) {
            if (primed) {
                trigger();
            } else {
                setPrimed(true);
            }
            return true;
        }
    });

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "30px",
                alignItems: "center",
                padding: "20px",
                width: "240px",
                backgroundColor: primed ? "primary.dark" : "none",
            }}
        >
            {!primed &&
                <Typography color="secondary">Emergency Shutdown</Typography>
            }
            {primed &&
                <Typography
                    color="warning.light"
                    fontSize="12px"
                    textAlign="center"
                >
                    Are you sure you want to shut down
                    <Typography color="white">({allSelected ? reactors.length : numSelected})</Typography>
                    reactors?
                </Typography>
            }
            <Box
                sx={{
                    width: "100px",
                    height: "100px",
                    borderRadius: "50%",
                    border: "3px solid gray",
                    backgroundColor: "error.dark",
                    "&:hover": {
                        cursor: "pointer",
                        backgroundColor: "error.light",
                    },
                }}
                onClick={() => {
                    if (primed) {
                        trigger();
                    } else {
                        setPrimed(true);
                    }
                }}
            >
            </Box>
        </Box>
    );
}

export default EmergencyShutdown;
