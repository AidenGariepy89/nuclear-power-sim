import React, { createContext, useContext, useEffect } from "react";
import { usePanelManager, type PanelHandler } from "./PanelManager";
import { useTheme } from "@mui/material";

interface PanelContextType {
    id: string;
    isFocused: boolean;
    registerHandler: (id: string, fn: PanelHandler | null) => void;
}

const PanelContext = createContext<PanelContextType>(null!);

interface PanelProps {
    id: string;
}

export function usePanel() {
    return useContext(PanelContext);
}

function Panel(props: PanelProps & React.PropsWithChildren) {
    const { id, children } = props;
    const { focused, setFocused, registerHandler } = usePanelManager();
    const theme = useTheme();

    useEffect(() => {
        return () => registerHandler(id, null);
    }, []);

    const isFocused = focused === id;

    return (
        <div
            onMouseEnter={() => setFocused(id)}
            style={{
                borderWidth: "1px",
                borderRadius: "5px",
                borderStyle: "solid",
                borderColor: isFocused ? theme.palette.secondary.light : theme.palette.secondary.dark,
                width: "fit-content",
                height: "fit-content",
            }}
        >
            <PanelContext.Provider value={{ id, isFocused, registerHandler: registerHandler }}>
                {children}
            </PanelContext.Provider>
        </div>
    );
}

export default Panel;
