import { createTheme, CssBaseline, ThemeProvider } from "@mui/material";
import { themeOptions } from "./theme";
import { Route, Routes } from "react-router";
import { PowerPlantDataProvider } from "./components/PowerPlantDataProvider";
import { PowerPlantProvider } from "./components/PowerPlantProvider";
import Dashboard from "./pages/Dashboard.page";
import { ReactorSelector } from "./components/ReactorSelector";

function App() {
    const theme = createTheme(themeOptions);

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <PowerPlantDataProvider>
                <PowerPlantProvider>
                    <ReactorSelector>
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/test" element={<div>Test</div>} />
                        </Routes>
                    </ReactorSelector>
                </PowerPlantProvider>
            </PowerPlantDataProvider>
        </ThemeProvider>
    );
}

export default App;
