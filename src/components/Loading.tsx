import { useEffect, useState } from "react";

const animation = [
    '|', '/', '-', '\\',
];

function Loading() {
    const [animFrame, setAnimFrame] = useState(0);

    useEffect(() => {
        const id = setInterval(() => {
            setAnimFrame(prev => (prev + 1 >= animation.length) ? 0 : prev + 1);
        }, 50);

        return () => clearInterval(id);
    }, []);

    return (
        <div
            style={{
                display: "flex",
                justifyContent: "center",
            }}
        >{animation[animFrame]}</div>
    );
}

export default Loading;
