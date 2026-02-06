export interface AllowanceAvailable {
    allowanceType?: string;
    totalDays?: number;
    availableDays: number;
    pendingRequestedDays: number;
}

export interface CheckLeave {
    invalidReason: string;
    allowanceType?: string;
    mayBeOk?: boolean;
    requestedHalfDays: number;
    neededInCurrentYear: number;
}
