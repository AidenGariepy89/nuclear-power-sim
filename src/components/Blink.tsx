import type React from "react";
import { useEffect, useState } from "react";

function Blink({ active, children }: { active: boolean } & React.PropsWithChildren) {
    const [blink, setBlink] = useState(true);

    useEffect(() => {
        if (!active) return;
        const interval = setInterval(() => {
            setBlink(prev => !prev);
        }, 600);
        return () => clearInterval(interval);
    }, [active]);

    return (
        <div style={{
            width: "fit-content",
            height: "fit-content",
            opacity: active ?
                       blink ?
                         "0%"
                       : "100%"
                     : "100%",
        }}>
            {children}
        </div>
    );
}

export default Blink;
