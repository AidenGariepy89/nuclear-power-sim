import { List, ListItemButton, ListSubheader, Typography, useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import { usePanelInput } from "../lib/usePanelInput";
import { usePanel } from "./Panel";
import Loading from "./Loading";
import { useReactor } from "./ReactorProvider";
import { useReactorState } from "./ReactorStateProvider";
import { useTemperatureStatus } from "./TemperatureProvider";
import Blink from "./Blink";
import type Reactor from "../types/Reactor.interface";

interface ListState {
    hoverIdx: number;
    reactorSelected: boolean[];
    lastSelectedIdx: number;
}

function ReactorList() {
    const { loading, reactors } = useReactor();
    const rstate = useReactorState();
    const tempStatus = useTemperatureStatus();
    const { isFocused } = usePanel();
    const theme = useTheme();
    const [listState, setListState] = useState<ListState>({
        hoverIdx: 0,
        reactorSelected: [],
        lastSelectedIdx: 0,
    });

    useEffect(() => {
        setListState(prev => ({
            ...prev,
            reactorSelected: new Array(reactors.length).fill(false),
        }));
    }, [reactors]);

    function selectSingle() {
        setListState(prev => {
            let newSelected: boolean[];
            if (prev.reactorSelected[prev.hoverIdx]) {
                newSelected = prev.reactorSelected.map(_ => false);
            } else {
                newSelected = prev.reactorSelected.map((_, idx) => idx === prev.hoverIdx);
            }

            return {
                ...prev,
                reactorSelected: newSelected,
                lastSelectedIdx: prev.hoverIdx,
            };
        });
    }

    function selectRange() {
        setListState(prev => {
            const min = Math.min(prev.hoverIdx, prev.lastSelectedIdx);
            const max = Math.max(prev.hoverIdx, prev.lastSelectedIdx);
            const list = [...prev.reactorSelected];
            for (let i = 0; i < reactors.length; i++) {
                list[i] = (i >= min && i <= max);
            }
            return {
                ...prev,
                reactorSelected: list,
            };
        });
    }

    function selectMultiple() {
        setListState(prev => {
            return {
                ...prev,
                reactorSelected: prev.reactorSelected.map((v, idx) => (idx === prev.hoverIdx) ? !v : v),
                lastSelectedIdx: prev.hoverIdx,
            };
        });
    }

    usePanelInput(input => {
        if (input.down) {
            setListState(prev => {
                return {
                    ...prev,
                    hoverIdx: Math.min(prev.hoverIdx + 1, reactors.length - 1),
                };
            });
            return true;
        }
        if (input.up) {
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

        return false;
    });

    function renderListItem(r: Reactor, idx: number) {
        const hovered = isFocused && idx === listState.hoverIdx;
        const selected = listState.reactorSelected[idx];

        let icon = "nf-fa-circle";
        let iconColor = "transparent";
        let iconBlink = false;
        let statusText: string|null = null;
        let statusTextColor = "primary.light";
        const state = rstate.state[r.id];
        const tstatus = tempStatus.currentStatus[r.id];
        if (!rstate.loading && state) {
            if (state === "Offline") {
                iconColor = theme.palette.primary.light;
                statusText = "Offline";
            } else if (state === "Active") {
                iconColor = theme.palette.success.main;
            }
        }
        if (!tempStatus.loading && tstatus) {
            if (tstatus === "Caution") {
                iconColor = theme.palette.warning.main;
                icon = "nf-cod-warning";
                iconBlink = true;
                statusText = "Hi Temp";
                statusTextColor = "warning.dark";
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
                {statusText &&
                    <Typography color={statusTextColor}>{statusText}</Typography>
                }
            </ListItemButton>
        );
    }

    return (
        <List
            sx={{
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                width: "400px",
                height: "fit-content",
            }}
            subheader={
                <ListSubheader>
                    Reactors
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
