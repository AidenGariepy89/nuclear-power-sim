import { List, ListItemButton, ListSubheader } from "@mui/material";
import Panel, { usePanel } from "./Panel";
import { PanelManager, type Input } from "./PanelManager";
import { useCoolant } from "./CoolantProvider";
import { ReactorSelectorContext, useReactorSelector } from "./ReactorSelector";
import { useReactorState } from "./ReactorStateProvider";
import type Reactor from "../types/Reactor.interface";
import { usePanelInput } from "../lib/usePanelInput";
import { useRodData } from "./RodDataProvider";
import { useReactor } from "./ReactorProvider";
import { useContext, useRef } from "react";
import { useFuel } from "./FuelProvider";

function Operations() {
    const { isFocused } = usePanel();
    const selectedRef = useRef(0);
    const list = [
        "act-coolant",
        "deact-coolant",
        "drop-rods",
        "raise-rods",
        "controlled-shutdown",
        "maintenance",
        "refuel",
        "start-reactor",
    ];

    usePanelInput(input => {
        if (input.up && selectedRef.current > 0) {
            return true;
        }
        if (input.down && selectedRef.current < list.length - 1) {
            return true;
        }
    });

    const fallback = (input: Input, _focused: string | null, setFocused: (id: string) => void): boolean => {
        if (input.up && selectedRef.current > 0) {
            selectedRef.current -= 1;
            setFocused(list[selectedRef.current]);
            return true;
        }
        if (input.down && selectedRef.current < list.length - 1) {
            selectedRef.current += 1;
            setFocused(list[selectedRef.current]);
            return true;
        }

        return false;
    };

    return (
        <PanelManager
            defaultFocused="act-coolant"
            blockInput={!isFocused}
            fallbackInputHandler={fallback}
        >
            <List
                sx={{
                    padding: "10px",
                    display: "flex",
                    flexDirection: "column",
                    width: "100%",
                    height: "fit-content",
                }}
                subheader={
                    <ListSubheader>
                        Operations
                    </ListSubheader>
                }
            >
                <Panel
                    id="act-coolant"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <ActivateCoolant />
                </Panel>
                <Panel
                    id="deact-coolant"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <DeactivateCoolant />
                </Panel>
                <Panel
                    id="drop-rods"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <DropRods />
                </Panel>
                <Panel
                    id="raise-rods"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <RaiseRods />
                </Panel>
                <Panel
                    id="controlled-shutdown"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <ControlledShutdown />
                </Panel>
                <Panel
                    id="maintenance"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <Maintenance />
                </Panel>
                <Panel
                    id="refuel"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <Refuel />
                </Panel>
                <Panel
                    id="start-reactor"
                    style={{ width: "100%" }}
                    hideOutline
                >
                    <StartReactor />
                </Panel>
            </List>
        </PanelManager>
    );
}

function ListItem({ disabled, onClick, children }: { disabled?: boolean, onClick?: () => void } & React.PropsWithChildren) {
    const { isFocused } = usePanel();

    return (
        <ListItemButton
            selected={isFocused}
            disabled={disabled}
            sx={{
                display: "flex",
                gap: "10px",
                transition: "none",
                padding: 0,
                paddingLeft: "5px",
                margin: 0,
                "&.Mui-selected": {
                    backgroundColor: isFocused ? "primary.dark" : undefined,
                    "&:hover": {
                        cursor: "pointer",
                        backgroundColor: isFocused ? "primary.dark" : undefined,
                    },
                    "&:active": {
                        backgroundColor: "secondary.light",
                        color: "background.paper",
                    },
                },
            }}
            onClick={onClick}
        >
            {children}
        </ListItemButton>
    );
}

function ActivateCoolant() {
    const { loading, coolant, setCoolant } = useCoolant();
    const { state } = useReactorState();
    const s_coolant = useReactorSelector(coolant);

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    const canCoolant = (r: Reactor) => {
        return r && state[r.id] === "Active" && coolant[r.id] === "off";
    };

    const filteredCoolant = s_coolant.filter(v => canCoolant(v.reactor));
    const disabled = filteredCoolant.length === 0;

    const trigger = () => {
        for (const entry of filteredCoolant) {
            setCoolant(entry.reactor.id, "on");
        }
    };

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Activate Coolant ({filteredCoolant.length})
        </ListItem>
    );
}

function DeactivateCoolant() {
    const { loading, coolant, setCoolant } = useCoolant();
    const { state } = useReactorState();
    const s_coolant = useReactorSelector(coolant);

    const canCoolant = (r: Reactor) => {
        return r && state[r.id] === "Active" && coolant[r.id] === "on";
    };

    const filteredCoolant = s_coolant.filter(v => canCoolant(v.reactor));
    const disabled = filteredCoolant.length === 0;

    const trigger = () => {
        for (const entry of filteredCoolant) {
            setCoolant(entry.reactor.id, "off");
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Deactivate Coolant ({filteredCoolant.length})
        </ListItem>
    );
}

function DropRods() {
    const { loading, rods, dropRod } = useRodData();
    const { state } = useReactorState();
    const s_rods = useReactorSelector(rods);

    const can = (r: Reactor) => {
        return r && state[r.id] === "Active" && rods[r.id]?.out > 0;
    };

    const filtered = s_rods.filter(v => can(v.reactor));
    const disabled = filtered.length === 0;

    const trigger = () => {
        for (const entry of filtered) {
            dropRod(entry.reactor.id, 10);
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Drop 10 Rods ({filtered.length})
        </ListItem>
    );
}

function RaiseRods() {
    const { loading, rods, raiseRod } = useRodData();
    const { state } = useReactorState();
    const s_rods = useReactorSelector(rods);

    const can = (r: Reactor) => {
        return r && state[r.id] === "Active" && rods[r.id]?.in > 0;
    };

    const filtered = s_rods.filter(v => can(v.reactor));
    const disabled = filtered.length === 0;

    const trigger = () => {
        for (const entry of filtered) {
            raiseRod(entry.reactor.id, 10);
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Raise 10 Rods ({filtered.length})
        </ListItem>
    );
}

function ControlledShutdown() {
    const { loading, reactors, controlledShutdown } = useReactor();
    const { isSelected, allSelected } = useContext(ReactorSelectorContext);
    const { state } = useReactorState();

    const can = (r: Reactor) => {
        return r && state[r.id] === "Active" && (allSelected || isSelected(r));
    };

    const filtered = reactors.filter(v => can(v));
    const disabled = filtered.length === 0;

    const trigger = () => {
        for (const entry of filtered) {
            controlledShutdown(entry.id);
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Controlled Shutdown ({filtered.length})
        </ListItem>
    );
}

function Maintenance() {
    const { loading, reactors, maintenance } = useReactor();
    const { isSelected, allSelected } = useContext(ReactorSelectorContext);
    const { state } = useReactorState();

    const can = (r: Reactor) => {
        return r && state[r.id] === "Offline" && (allSelected || isSelected(r));
    };

    const filtered = reactors.filter(v => can(v));
    const disabled = filtered.length === 0;

    const trigger = () => {
        for (const entry of filtered) {
            maintenance(entry.id);
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Enter Maintenance Mode ({filtered.length})
        </ListItem>
    );
}

function Refuel() {
    const { loading, reactors, refuel } = useReactor();
    const { fuel } = useFuel();
    const { isSelected, allSelected } = useContext(ReactorSelectorContext);
    const { state } = useReactorState();

    const can = (r: Reactor) => {
        return r && state[r.id] === "Maintenance" && fuel[r.id] && fuel[r.id] < 90 && (allSelected || isSelected(r));
    };

    const filtered = reactors.filter(v => can(v));
    const disabled = filtered.length === 0;

    const trigger = () => {
        for (const entry of filtered) {
            refuel(entry.id);
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Refuel ({filtered.length})
        </ListItem>
    );
}

function StartReactor() {
    const { loading, reactors, startReactor } = useReactor();
    const { isSelected, allSelected } = useContext(ReactorSelectorContext);
    const { state } = useReactorState();

    const can = (r: Reactor) => {
        return r && (state[r.id] === "Maintenance" || state[r.id] === "Offline") && (allSelected || isSelected(r));
    };

    const filtered = reactors.filter(v => can(v));
    const disabled = filtered.length === 0;

    const trigger = () => {
        for (const entry of filtered) {
            startReactor(entry.id);
        }
    };

    usePanelInput(input => {
        if (input.enter) {
            trigger();
            return true;
        }
    });

    return (
        <ListItem
            disabled={loading || disabled}
            onClick={trigger}
        >
            Start Reactor ({filtered.length})
        </ListItem>
    );
}

export default Operations;
