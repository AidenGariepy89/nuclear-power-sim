import { createContext, useContext, useEffect, useRef, useState } from "react";

export type InputField = {
    down: boolean;
    justPressed: boolean;
    justReleased: boolean;
};

export type Input = Partial<{
    up: boolean;
    down: boolean;
    left: boolean;
    right: boolean;
    enter: boolean;
    esc: boolean;
    slash: boolean;
    i: boolean;
    r: boolean;
    shift: boolean;
    ctrl: boolean;
}>;

/**
 * Return `true` when input is handled and default action should be prevented.
 * Return `false` when input is handled and default action should not be prevented.
 * Return undefined when input is not handled.
 */
export type PanelHandler = (input: Input) => boolean | undefined;

interface PanelManagerContextType {
    focused: string | null;
    setFocused: (id: string) => void;
    registerHandler: (id: string, fn: PanelHandler | null) => void;
    dispatchInput: (input: Input, e?: KeyboardEvent) => void;
}

const PanelManagerContext = createContext<PanelManagerContextType>(null!);

export function usePanelManager(): PanelManagerContextType {
    return useContext(PanelManagerContext);
}

/**
 * Return `true` if input is handled.
 * Return `false` if input is not handled.
 */
export type FallbackInputHandler = (input: Input, focused: string | null, setFocused: (id: string) => void) => boolean;

interface PanelManagerProps {
    fallbackInputHandler?: FallbackInputHandler;
    defaultFocused?: string;
    blockInput?: boolean;
}

export function PanelManager({
    fallbackInputHandler,
    defaultFocused,
    blockInput,
    children
}: PanelManagerProps & React.PropsWithChildren) {
    const [focused, setFocused] = useState<string | null>(defaultFocused ?? null);
    const handlersRef = useRef<Record<string, PanelHandler | null>>({});

    const registerHandler = (id: string, fn: PanelHandler | null) => {
        handlersRef.current[id] = fn;
    };

    const dispatchInput = (input: Input, e?: KeyboardEvent) => {
        let handled: boolean = false;

        if (focused) {
            const handler = handlersRef.current[focused];
            const result = handler?.(input);
            if (result) {
                e?.preventDefault();
            }
            handled = result !== undefined;
        }

        if (!handled) {
            const result = fallbackInputHandler?.(input, focused, setFocused);
            if (result) {
                e?.preventDefault();
            }
        }
    };

    useEffect(() => {
        if (blockInput) return;

        const onKey = (e: KeyboardEvent) => {
            const input: Input = {
                up: e.key === "ArrowUp" || e.key === "k" || e.key === "K",
                down: e.key === "ArrowDown" || e.key === "j" || e.key === "J",
                left: e.key === "ArrowLeft" || e.key === "h" || e.key === "H",
                right: e.key === "ArrowRight" || e.key === "l" || e.key === "L",
                enter: e.key === "Enter",
                esc: e.key === "Escape",
                slash: e.key === "/",
                i: e.key === "i" || e.key === "I",
                r: e.key === "r" || e.key === "R",
                shift: e.shiftKey,
                ctrl: e.ctrlKey,
            };

            if (Object.values(input).some(Boolean)) {
                dispatchInput(input, e);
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
