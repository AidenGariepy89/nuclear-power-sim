import { useContext, useRef } from "react";
import { useLogs } from "./LogsProvider";
import { ReactorSelectorContext } from "./ReactorSelector";
import { Box, Typography } from "@mui/material";
import { usePanelInput } from "../lib/usePanelInput";
import Loading from "./Loading";


function Logs() {
    const { loading, logs } = useLogs();
    const { isSelected, allSelected } = useContext(ReactorSelectorContext);
    const scrollboxRef = useRef<HTMLDivElement | null>(null);

    const filteredLogs = allSelected ?
        logs.timeline
        : logs.timeline.filter(l => isSelected(l.reactor));

    const timestamp = (t: Date): string => {
        const mo = t.getMonth().toString().padStart(2, '0');
        const da = t.getDate().toString().padStart(2, '0');
        const ye = t.getFullYear();
        const ho = t.getHours().toString().padStart(2, '0');
        const mi = t.getMinutes().toString().padStart(2, '0');
        const se = t.getSeconds().toString().padStart(2, '0');
        return `${mo}/${da}/${ye} ${ho}:${mi}:${se}`;
    };

    const scrollAmount = 50;
    usePanelInput(input => {
        if (scrollboxRef.current) {
            if (input.right) {
                scrollboxRef.current.scrollLeft += scrollAmount;
                return true;
            }
            if (input.left) {
                scrollboxRef.current.scrollLeft -= scrollAmount;
                return true;
            }
        }
    });

    return (
        <Box sx={{
            display: "flex",
            flexDirection: "column",
            padding: "10px",
            width: "100%",
            height: "100%",
        }}>
            Logs
            <Box
                ref={scrollboxRef}
                sx={{
                    overflow: "scroll",
                    flex: 1,
                }}
            >
                {loading &&
                    <Loading />
                }
                {!loading && filteredLogs.length === 0 &&
                    <Typography fontSize="10px" color="secondary.dark">No logs.</Typography>
                }
                {filteredLogs.map((l, idx) =>
                    <Box key={l.reactor.id + l.timestamp.toString() + idx} sx={{
                        display: "flex",
                        gap: "10px",
                        textWrap: "nowrap",
                    }}>
                        <Typography fontSize="10px">{timestamp(l.timestamp)}</Typography>
                        <Typography fontSize="10px">[{l.reactor.name}]</Typography>
                        <Typography fontSize="10px">{l.message}</Typography>
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default Logs;
