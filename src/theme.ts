import { type ThemeOptions } from '@mui/material/styles';

export const colors = {
    // Original theme colors
    blue1:    "#0b3954",
    blue2:    "#0f5e8c",
    blue5:    "#bfd7ea",
    red:      "#ff6663",
    yellow:   "#e0ff4f",
    white:    "#ffffff",
    // Extended theme
    blue0:    "#052138",
    black:    "#000000",
    darkGray: "#0a0a0a",
    // green:    "#2cd461",
    // green:    "#48d42c",
    green:    "#448f35",
};

export const themeOptions: ThemeOptions = {
    palette: {
        mode: 'dark',
        primary: {
            main: colors.blue1,
        },
        secondary: {
            main: colors.blue5,
        },
        background: {
            default: colors.black,
            paper:   colors.darkGray,
        },
        error: {
            main: colors.red,
        },
        warning: {
            main: colors.yellow,
        },
        info: {
            main: colors.white,
        },
        success: {
            main: colors.green,
        },
    },
    typography: {
        fontFamily: '"SUSE Mono", monospace',
        fontWeightLight: 200,
        fontWeightRegular: 400,
        fontWeightMedium: 500,
        fontWeightBold: 700,
        fontSize: 16,
        button: { textTransform: 'none' },
    },
    shape: { borderRadius: 0 },
    components: {
        MuiButtonBase: {
            defaultProps: { disableRipple: true },
        },

        MuiButton: {
            styleOverrides: {
                root: (ownerState) => {
                    const color = (ownerState.color === undefined)
                                  ? "primary"
                                  : (ownerState.color === "inherit")
                                    ? "primary"
                                    : ownerState.color;
                                   
                    const theme = ownerState.theme;

                    return {
                        padding: "0",
                        border: "none",
                        transition: "none",
                        color: theme.palette[color].light,
                        "&:hover": {
                            background: theme.palette[color].main,
                            color: colors.white,
                        },
                    }
                },
            },
        },
    },
};
