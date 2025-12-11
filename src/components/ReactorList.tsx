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
import { useSearchParams } from "react-router";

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

    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        setListState(prev => ({
            ...prev,
            reactorSelected: new Array(reactors.length).fill(false),
        }));
    }, [reactors]);

    function convParamToSelectedList(param: string | null): boolean[] {
        const selected: boolean[] = new Array(reactors.length).fill(false);
        if (param) {
            const idxs = param.split(",").map(v => Number.parseInt(v));
            for (const idx of idxs) {
                selected[idx] = true;
            }
        }
        return selected;
    }

    function convSelectedListToParam(list: boolean[]): string {
        return list.map((v, idx) => v ? idx.toString() : "").filter(v => v.length > 0).join(",");
    }

    function selectSingle() {
        setSearchParams(prev => {
            let selected: boolean[] = convParamToSelectedList(prev.get("reactors"));

            if (selected[listState.hoverIdx]) {
                selected = selected.map(_ => false);
            } else {
                selected = selected.map((_, idx) => idx === listState.hoverIdx);
            }

            return {
                reactors: convSelectedListToParam(selected),
            };
        });
        setListState(prev => ({ ...prev, lastSelectedIdx: prev.hoverIdx }));
    }

    function selectRange() {
        setSearchParams(prev => {
            let selected = convParamToSelectedList(prev.get("reactors"));
            const min = Math.min(listState.lastSelectedIdx, listState.hoverIdx);
            const max = Math.max(listState.lastSelectedIdx, listState.hoverIdx);
            for (let i = 0; i < selected.length; i++) {
                selected[i] = (i >= min && i <= max);
            }
            return {
                reactors: convSelectedListToParam(selected),
            };
        });
    }

    function selectMultiple() {
        setSearchParams(prev => {
            let selected = convParamToSelectedList(prev.get("reactors"));
            selected[listState.hoverIdx] = !selected[listState.hoverIdx];
            return {
                reactors: convSelectedListToParam(selected),
            };
        });
        setListState(prev => ({ ...prev, lastSelectedIdx: prev.hoverIdx }));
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
        const selected = convParamToSelectedList(searchParams.get("reactors"))[idx];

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
