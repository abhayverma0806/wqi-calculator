import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Location {
    id: LocationId;
    name: string;
    params: WaterParams;
}
export type Timestamp = bigint;
export interface SubIndex {
    qi: number;
    weight: number;
    value: number;
    parameter: string;
}
export interface HistoryEntry {
    id: bigint;
    result: WQIResult;
}
export interface WQIResult {
    subIndices: Array<SubIndex>;
    score: number;
    timestamp: Timestamp;
    category: WQICategory;
    locationName: string;
    params: WaterParams;
}
export interface WaterParams {
    pH: number;
    bod: number;
    tds: number;
    turbidity: number;
    dissolvedOxygen: number;
}
export type LocationId = string;
export enum WQICategory {
    VeryPoor = "VeryPoor",
    Good = "Good",
    Medium = "Medium",
    Poor = "Poor",
    Excellent = "Excellent"
}
export interface backendInterface {
    calculateWQI(params: WaterParams, locationName: string): Promise<WQIResult>;
    clearHistory(): Promise<void>;
    getAllLocations(): Promise<Array<Location>>;
    getHistory(): Promise<Array<HistoryEntry>>;
    getLocationData(locationId: LocationId): Promise<Location | null>;
}
