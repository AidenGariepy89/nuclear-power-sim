import { useEffect } from "react";
import { usePanel } from "../components/Panel";
import type { PanelHandler } from "../components/PanelManager";


export function usePanelInput(handler: PanelHandler) {
    const { id, isFocused, registerHandler } = usePanel();

    useEffect(() => {
        if (isFocused) {
            registerHandler(id, handler);
        } else {
            registerHandler(id, null);
        }
    }, [isFocused, handler]);
}
