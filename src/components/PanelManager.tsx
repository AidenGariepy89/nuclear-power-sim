import { createContext, useContext, useEffect, useRef, useState } from "react";

export type InputField = {
    down: boolean;
    justPressed: boolean;
    justReleased: boolean;
};

export type Input = {
    up?: boolean;
    down?: boolean;
    left?: boolean;
    right?: boolean;
    enter?: boolean;
    slash?: boolean;
    shift?: boolean;
    ctrl?: boolean;
};

export type PanelHandler = (input: Input) => boolean;

interface PanelManagerContextType {
    focused: string | null;
    setFocused: (id: string) => void;
    registerHandler: (id: string, fn: PanelHandler | null) => void;
    dispatchInput: (input: Input) => void;
}

const PanelManagerContext = createContext<PanelManagerContextType>(null!);

export function usePanelManager(): PanelManagerContextType {
    return useContext(PanelManagerContext);
}

export type FallbackInputHandler = (input: Input, focused: string | null, setFocused: (id: string) => void) => void;

interface PanelManagerProps {
    fallbackInputHandler?: FallbackInputHandler;
    defaultFocused?: string;
}

export function PanelManager({ fallbackInputHandler, defaultFocused, children }: PanelManagerProps & React.PropsWithChildren) {
    const [focused, setFocused] = useState<string | null>(defaultFocused ?? null);
    const handlersRef = useRef<Record<string, PanelHandler | null>>({});

    const registerHandler = (id: string, fn: PanelHandler | null) => {
        handlersRef.current[id] = fn;
    };

    const dispatchInput = (input: Input) => {
        let handled: boolean | undefined = false;

        if (focused) {
            const handler = handlersRef.current[focused];
            handled = handler?.(input);
        }

        if (!handled) {
            fallbackInputHandler?.(input, focused, setFocused);
        }
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const input: Input = {
                up: e.key === "ArrowUp" || e.key === "k" || e.key === "K",
                down: e.key === "ArrowDown" || e.key === "j" || e.key === "J",
                left: e.key === "ArrowLeft" || e.key === "h" || e.key === "H",
                right: e.key === "ArrowRight" || e.key === "l" || e.key === "L",
                enter: e.key === "Enter",
                slash: e.key === "/",
                shift: e.shiftKey,
                ctrl: e.ctrlKey,
            };

            if (Object.values(input).some(Boolean)) {
                dispatchInput(input);
            }
        };

        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    });

    return (
        <PanelManagerContext.Provider
            value={{
                focused,
                setFocused,
                registerHandler,
                dispatchInput,
            }}
        >
            {children}
        </PanelManagerContext.Provider>
    );
}
