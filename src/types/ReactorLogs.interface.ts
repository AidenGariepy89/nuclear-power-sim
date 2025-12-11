import type Reactor from "./Reactor.interface";

export interface ReactorLogs {
    logsPerReactor: Record<string, string[]>;
    timeline: ReactorLog[];
}

export interface ReactorLog {
    timestamp: Date;
    reactor: Reactor;
    message: string;
}
