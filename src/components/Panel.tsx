import React, { createContext, useContext, useEffect } from "react";
import { usePanelManager, type PanelHandler } from "./PanelManager";
import { useTheme } from "@mui/material";

interface PanelContextType {
    id: string;
    isFocused: boolean;
    registerHandler: (id: string, fn: PanelHandler | null) => void;
}

const PanelContext = createContext<PanelContextType>({
    id: "",
    isFocused: false,
    registerHandler: () => {},
});

interface PanelProps {
    id: string;
    hideOutline?: boolean;
    style?: React.CSSProperties;
}

export function usePanel() {
    return useContext(PanelContext);
}

function Panel(props: PanelProps & React.PropsWithChildren) {
    const { id, hideOutline, style, children } = props;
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
                borderColor: hideOutline ?
                               "transparent"
                             : isFocused ?
                                 "white"
                               : theme.palette.secondary.dark,
                width: "fit-content",
                height: "fit-content",
                ...style,
            }}
        >
            <PanelContext.Provider value={{ id, isFocused, registerHandler: registerHandler }}>
                {children}
            </PanelContext.Provider>
        </div>
    );
}

export default Panel;
