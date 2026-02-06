import { Employee } from './Employee';
export interface UpcomingLeave {
    employee: Employee;
    statutoryHoliday?: string;
    timeOffRequest?: TimeOffRequest;
    TimeOffRequestApprover?: TimeOffRequestApprover;
}

export interface TimeOffRequest {
    allowance?: string;
    approvedBy: Employee;
    employee: Employee;
    approverComment?: string;
    dateDecided?: string;
    dateSubmitted?: string;
    endDate?: string;
    endDay?: string;
    id?: number;
    note?: string;
    startDate?: string;
    startDay?: string;
    status?: TimeOffStatus;
    type?: string;
}
export interface TimeOffRequestApprover {
    allowance?: string;
    approvedBy: Employee;
    employee: Employee;
    approverComment?: string;
    dateDecided?: string;
    dateSubmitted?: string;
    endDate?: string;
    endDay?: string;
    id?: number;
    note?: string;
    startDate?: string;
    startDay?: string;
    status?: TimeOffStatus;
    type?: string;
    timeOffRequest: any;
}

export enum TimeOffStatus {
    Pending = "Pending",
    Approved = "Approved",
    Declined = "Declined",
    SemiApproved = "SemiApproved",
    AutoApproved = "AutoApproved",
    WithdrawPending = "WithdrawPending",
    WithdrawSemiApproved = "WithdrawSemiApproved",
    WithdrawApproved = "WithdrawApproved",
}

export interface CreateLeave {
    allowance: null;
    approvedBy: null;
    approverComment: null;
    dateSubmitted: string;
    employee: { id: number };
    endDate: string | null;
    endDay: string | null;
    note: string | null;
    startDate: string | null;
    startDay: string | null;
    status: string | null;
    type: string | null;
    fileDTOList?: any[];
}

export interface CreateLeaveWithFile {
    timeOffRequestDTO: CreateLeave;
    fileDTOList: any[];
}
