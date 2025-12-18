import { Line } from "react-chartjs-2";
import { useTemperature } from "./TemperatureProvider";
import { useReactorSelector } from "./ReactorSelector";


function TemperatureGraph() {
    const { temp: allTemps } = useTemperature();
    const temps = useReactorSelector(allTemps);

    return (
        <Line
            options={{
                responsive: true,
                plugins: {
                    title: {
                        display: true,
                        text: "Temperature",
                    },
                },
            }}
            data={{
                datasets: temps.map(temp => {
                    const data = temp.entry.regions.reduce<number[]>(
                        (acc, v) => [...acc, ...v.values],
                        []
                    );

                    return {
                        data,
                        label: temp.reactor.name,
                        borderColor: "red",
                        backgroundColor: "blue",
                    };
                }),
            }}
        />
    );
}

export default TemperatureGraph;
