import { useSearchParams } from "react-router";
import { useReactor } from "./ReactorProvider";
import { createContext, useContext } from "react";
import type Reactor from "../types/Reactor.interface";

interface ReactorDataEntry<T> {
    reactor: Reactor;
    entry: T;
}

interface ReactorSelectorCtx {
    selectedReactors: Record<string, boolean>;
    isSelected: (reactor: Reactor | string) => boolean;
    getSelectionList: () => boolean[];
    setBySelectionList: (list: boolean[]) => void;
    allSelected: boolean;
    numSelected: number;

    selectData: <T>(data: Record<string, T>) => ReactorDataEntry<T>[];
}

export const ReactorSelectorContext = createContext<ReactorSelectorCtx>(null!);

export function useReactorSelector<T>(data: Record<string, T>) {
    return useContext(ReactorSelectorContext).selectData(data);
}

export function ReactorSelector({ children }: React.PropsWithChildren) {
    const { reactors, reactorsById } = useReactor();
    const [searchParams, setSearchParams] = useSearchParams();

    const convParamToSelectedList = (param: string | null): {
        selectedReactors: Record<string, boolean>,
        noneSelected: boolean,
        allSelected: boolean,
    } => {
        const selected: Record<string, boolean> = {};
        let noneSelected = true;
        let allSelected = true;

        if (param) {
            const idxs = param.split(",").map(v => Number.parseInt(v));
            for (const idx of idxs) {
                if (idx < reactors.length) {
                    noneSelected = false;
                    selected[reactors[idx].id] = true;
                }
            }
        }

        for (const reactor of reactors) {
            if (!selected[reactor.id]) {
                selected[reactor.id] = false;
                allSelected = false;
            }
        }

        return {
            selectedReactors: selected,
            noneSelected,
            allSelected,
        };
    }

    const convSelectedListToParam = (list: boolean[]): string => {
        return list.map((v, idx) => v ? idx.toString() : "").filter(v => v.length > 0).join(",");
    }

    const {
        selectedReactors,
        noneSelected,
        allSelected,
    } = convParamToSelectedList(searchParams.get("reactors"));

    const isSelected = (reactor: Reactor | string) => {
        if (typeof reactor === "string") {
            return selectedReactors[reactor] ?? false;
        }
        return selectedReactors[reactor.id] ?? false;
    };

    const getSelectionList = () => {
        const selected: boolean[] = [];
        for (const reactor of reactors) {
            selected.push(isSelected(reactor));
        }
        return selected;
    };

    const setBySelectionList = (list: boolean[]) => {
        setSearchParams({
            reactors: convSelectedListToParam(list),
        });
    };

    const selectData: <T>(data: Record<string, T>) => ReactorDataEntry<T>[] = data => {
        if (!data) return [];

        const keys = Object.keys(data);
        const results = [];

        for (const key of keys) {
            if (noneSelected || selectedReactors[key]) {
                results.push({
                    reactor: reactorsById[key],
                    entry: data[key],
                });
            }
        }

        return results;
    };

    const value = {
        selectedReactors,
        isSelected,
        getSelectionList,
        setBySelectionList,
        allSelected: allSelected || noneSelected,
        numSelected: Object.keys(selectedReactors).reduce((acc, v) => acc + Number(selectedReactors[v]), 0),
        selectData,
    };

    return (
        <ReactorSelectorContext.Provider value={value}>
            {children}
        </ReactorSelectorContext.Provider>
    );
}
