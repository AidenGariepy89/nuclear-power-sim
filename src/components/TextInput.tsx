import { Box, useTheme } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import Loading from "./Loading";
import { usePanelInput } from "../lib/usePanelInput";
import { usePanel } from "./Panel";

interface TextInputProps {
    value: string;
    setValue: (value: string) => void;
    style?: React.CSSProperties;
    inputContainerStyle?: React.CSSProperties;
}

function TextInput(props: TextInputProps) {
    const { value, setValue, style, inputContainerStyle } = props;
    const theme = useTheme();
    const { isFocused } = usePanel();
    const [editValue, setEditValue] = useState("");
    const [editing, setEditing] = useState(false);
    const [waitingForChange, setWaitingForChange] = useState(false);
    const lastEditRef = useRef<string | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const beginEdit = () => {
        inputRef.current?.focus();
        setEditing(true);
    };

    const endEdit = () => {
        inputRef.current?.blur();
        setEditing(false);

        if (editValue.length === 0) {
            setEditValue(value);
        } else if (editValue !== value) {
            setValue(editValue);
            setWaitingForChange(true);
        }
    };

    useEffect(() => {
        if (!editing) {
            if (lastEditRef.current !== value) {
                setWaitingForChange(false);
            }
            setEditValue(value);
        }
    }, [value]);

    const minWidth = 100;

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.width = "auto";
            inputRef.current.style.width = `${inputRef.current.scrollWidth + 10}px`;
        }
    }, [editValue]);

    usePanelInput(input => {
        if (!editing && (input.r || input.i || input.enter) && !input.ctrl) {
            beginEdit();
            return true;
        }
        if (editing && (input.esc || input.enter)) {
            endEdit();
            return true;
        }

        if (editing) {
            return false;
        }
    });

    return (
        <Box sx={{
            display: "flex",
            gap: "10px",
            "&:hover": {
                cursor: "pointer",
            },
            ...inputContainerStyle,
        }}>
            <input
                ref={inputRef}
                className="input-hover-pointer"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                onFocus={() => {
                    console.log("Focused");
                    beginEdit();
                }}
                onBlur={() => {
                    console.log("Unfocused");
                    endEdit();
                }}
                style={{
                    ...theme.typography.body1,
                    background: isFocused ?
                        editing ?
                            theme.palette.secondary.main
                            : theme.palette.primary.dark
                        : "none",
                    border: "none",
                    color: editing ? "black" : "white",
                    textAlign: "center",
                    fieldSizing: "content",
                    minWidth: `${minWidth}px`,
                    ...style,
                }}
            />
            {waitingForChange &&
                <Loading />
            }
        </Box>
    );
}

export default TextInput;
