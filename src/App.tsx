import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { themeOptions } from "./theme";
import { Route, Routes } from "react-router";
import { PowerPlantDataProvider } from "./components/PowerPlantDataProvider";
import { PowerPlantProvider } from "./components/PowerPlantProvider";
import Dashboard from "./pages/Dashboard.page";

function App() {
    const theme = createTheme(themeOptions);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <PowerPlantDataProvider>
                <PowerPlantProvider>
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/test" element={<div>Test</div>} />
                    </Routes>
                </PowerPlantProvider>
            </PowerPlantDataProvider>
        </ThemeProvider>
    );
}

export default App;
