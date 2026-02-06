import { EmployeePosition } from '../screens/Attendance/types';
import { EmployeeMultiple } from '../types/EmployeeMultiple';
import { OfficeLocation } from '../types/OfficeLocation';

export interface User {
    id?: number;
    login?: string;
    firstName?: string;
    lastName?: string;
    familyName?: string;
    fatherName?: string;
    email?: string;
    imageUrl?: string;
    createdBy?: string;
    createdDate?: string;
    lastModifiedBy?: string;
    lastModifiedDate?: string;
    authorities?: string[];
    phoneNumber?: string;
    mobileNumber?: string;
    iDNumber?: string;
    loanType?: string;
    photo?: string;
    addressLine1?: string;
    city?: object;
    employeePosition?: EmployeePosition | null;
    employeeOffices?: OfficeLocation[];
    employeegetmultiple?: EmployeeMultiple | null;
}
