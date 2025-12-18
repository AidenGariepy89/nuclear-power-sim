import { List, ListItemButton, ListSubheader, Typography, useTheme } from "@mui/material";
import { useContext, useState } from "react";
import { usePanelInput } from "../lib/usePanelInput";
import { usePanel } from "./Panel";
import Loading from "./Loading";
import { useReactor } from "./ReactorProvider";
import { useReactorState } from "./ReactorStateProvider";
import { useTemperatureStatus } from "./TemperatureProvider";
import Blink from "./Blink";
import type Reactor from "../types/Reactor.interface";
import { ReactorSelectorContext } from "./ReactorSelector";
import { useFuel } from "./FuelProvider";

interface ListState {
    hoverIdx: number;
    lastSelectedIdx: number;
}

function ReactorList() {
    const { loading, reactors } = useReactor();
    const rstate = useReactorState();
    const tempStatus = useTemperatureStatus();
    const reactorFuel = useFuel();
    const { isFocused } = usePanel();
    const theme = useTheme();
    const [listState, setListState] = useState<ListState>({
        hoverIdx: 0,
        lastSelectedIdx: 0,
    });

    const { isSelected, getSelectionList, setBySelectionList } = useContext(ReactorSelectorContext);

    function selectSingle() {
        let selected = getSelectionList();

        if (selected[listState.hoverIdx]) {
            selected = selected.map(_ => false);
        } else {
            selected = selected.map((_, idx) => idx === listState.hoverIdx);
        }

        setBySelectionList(selected);
        setListState(prev => ({ ...prev, lastSelectedIdx: prev.hoverIdx }));
    }

    function selectRange() {
        const selected = getSelectionList();
        const min = Math.min(listState.lastSelectedIdx, listState.hoverIdx);
        const max = Math.max(listState.lastSelectedIdx, listState.hoverIdx);
        for (let i = 0; i < selected.length; i++) {
            selected[i] = (i >= min && i <= max);
        }
        setBySelectionList(selected);
    }

    function selectMultiple() {
        const selected = getSelectionList();
        selected[listState.hoverIdx] = !selected[listState.hoverIdx];
        setBySelectionList(selected);
        setListState(prev => ({ ...prev, lastSelectedIdx: prev.hoverIdx }));
    }

    usePanelInput(input => {
        if (input.down && listState.hoverIdx < reactors.length - 1) {
            setListState(prev => {
                return {
                    ...prev,
                    hoverIdx: Math.min(prev.hoverIdx + 1, reactors.length - 1),
                };
            });
            return true;
        }
        if (input.up && listState.hoverIdx > 0) {
            setListState(prev => {
                return {
                    ...prev,
                    hoverIdx: Math.max(prev.hoverIdx - 1, 0),
                };
            });
            return true;
        }
        if (input.enter && input.ctrl) {
            selectMultiple();
            return true;
        }
        if (input.enter && input.shift) {
            selectRange();
            return true;
        }
        if (input.enter) {
            selectSingle();
            return true;
        }
    });

    function renderListItem(r: Reactor, idx: number) {
        const hovered = isFocused && idx === listState.hoverIdx;
        const selected = isSelected(r);

        let icon = "nf-fa-circle";
        let iconColor = "transparent";
        let iconBlink = false;
        let statusText: string[] = [];
        let statusTextColor = "primary.light";
        const state = rstate.state[r.id];
        const tstatus = tempStatus.currentStatus[r.id];
        const fuel = reactorFuel.fuel[r.id];

        if (state === "Active") {
            iconColor = theme.palette.success.light;
        }

        if (state === "Offline") {
            iconColor = theme.palette.primary.light;
            statusText.push("Offline");
        } else if (state === "Emergency Shutdown") {
            icon = "nf-cod-error";
            iconColor = theme.palette.error.light;
            statusText.push("Emergency Shutdown");
            statusTextColor = "error.dark";
        } else {
            if (state === "Maintenance") {
                icon = "nf-fa-wrench";
                iconColor = theme.palette.warning.dark;
                statusText.push("Maintenance Mode");
                statusTextColor = "warning.dark";
                iconBlink = true;
            }

            if (fuel !== undefined && fuel < 15) {
                icon = "nf-cod-warning";
                iconColor = theme.palette.warning.main;
                statusText.push("Low Fuel");
                statusTextColor = "warning.dark";
                iconBlink = true;
            }

            if (tstatus === "Caution") {
                icon = "nf-cod-warning";
                iconColor = theme.palette.warning.main;
                statusText.push("High Temps");
                statusTextColor = "warning.dark";
                iconBlink = true;
            } else if (tstatus === "Danger") {
                icon = "nf-cod-warning";
                iconColor = theme.palette.error.main;
                statusText.push("High Temps");
                statusTextColor = "error.dark";
                iconBlink = true;
            } else if (tstatus === "Meltdown") {
                icon = "nf-cod-warning";
                iconColor = theme.palette.error.main;
                statusText.push("Meltdown");
                statusTextColor = "error.dark";
                iconBlink = true;
            }
        }

        return (
            <ListItemButton
                key={r.name}
                selected={selected}
                sx={{
                    display: "flex",
                    gap: "10px",
                    transition: "none",
                    padding: 0,
                    paddingLeft: "5px",
                    margin: 0,
                    backgroundColor: hovered ? "primary.dark" : undefined,
                    "&:hover": {
                        cursor: "pointer",
                        backgroundColor: hovered ? "primary.dark" : undefined,
                    },
                    "&.Mui-selected": {
                        backgroundColor: hovered ? "secondary.light" : "secondary.dark",
                        color: "background.paper",
                        "&:hover": {
                            cursor: "pointer",
                            backgroundColor: hovered ? "secondary.light" : "secondary.dark",
                        },
                    },
                }}
                onMouseEnter={() => setListState(prev => {
                    return {
                        ...prev,
                        hoverIdx: idx,
                    };
                })}
                onClick={e => {
                    if (e.type !== "click") return;
                    if (e.shiftKey) {
                        selectRange();
                    } else if (e.ctrlKey) {
                        selectMultiple();
                    } else {
                        selectSingle();
                    }
                }}
            >
                {rstate.loading && <Loading />}
                {!rstate.loading &&
                    <Blink active={iconBlink}>
                        <i style={{ color: iconColor }} className={`nf ${icon}`}></i>
                    </Blink>
                }
                <Typography>{r.name}</Typography>
                <Typography color={statusTextColor}>{statusText.join(" | ")}</Typography>
            </ListItemButton>
        );
    }

    return (
        <List
            sx={{
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                // width: "500px",
                width: "100%",
                height: "fit-content",
            }}
            subheader={
                <ListSubheader sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}>
                    <Typography>Reactors</Typography>
                    <Typography fontSize="12px">Shift, Ctrl to select multiple</Typography>
                </ListSubheader>
            }
        >
            {loading &&
                <Loading />
            }
            {!loading && reactors.map(renderListItem)}
        </List>
    );
}

export default ReactorList;
