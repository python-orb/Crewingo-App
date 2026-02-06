export interface Employee {
    id?: number;
    employeeNumber?: String;
    photo?: String;
    firstName?: String;
    fatherName?: String;
    familyName?: String;
    preferredName?: String;
    dateOfBirth?: String;
    gender?: String;
    maritalStatus?: String;
    religion?: String;
    socialInsuranceNumber?: String;
    iDNumber?: String;
    addressLine1?: String;
    addressLine2?: String;
    phoneNumber?: String;
    mobileNumber?: String;
    workEmail?: String;
    personalEmail?: String;
    linkedIn?: String;
    facebook?: String;
    instagram?: String;
    twitter?: String;
    nextOfKinName?: String;
    nextOfKinPhoneNumber?: String;
    relationship?: String;
    branch?: String;
    bankAddress?: String;
    accountNumber?: String;
    annualAllowance: number;
    carryOverDaysAllowed?: number;
    carryOverExpiryDate?: String;
    salaryParams?: any[];
    company?: any;
    nationality?: Country;
    attendsMultipleLocations: boolean;
    attendsAnyLocation: boolean;
    placeOfBirth?: Country;
    qualification?: any;
    degreeName?: String;
    city?: City;
    country?: Country;
    bank?: Bank;
    positions?: any[];
    primaryApprovers?: Position[];
    secondaryApprovers?: Position[];
    probations?: Probation[];
    countryCodePhoneNumber?: string;
}

export interface City {
    id?: number;
    name?: string;
    postalCode?: string;
    country?: any;
    governorate?: any;
}
export interface requestData {
    actualIn?: string;
    actualOut?: string;
    deviceId: any;
    location: any;
}

export interface Country {
    id?: number;
    name?: string;
    code?: string;
    currency?: any;
    cities?: any;
    governorates?: any[];
}

export interface Country {
    id?: number;
    name?: string;
    code?: string;
    currency?: any;
    cities?: any;
    governorates?: any[];
}

export interface Bank {
    id?: number;
    name?: string;
    swiftCode?: string;
}

export interface Position {
    id?: number;
    startDate?: string;
    endDate?: string;
    employmentType?: any;
    contractLength?: string;
    workingWeek?: string;
    noticePeriod?: number;
    note?: string;
    probations?: any[];
    office?: any;
    employee?: Employee;
    countryOfEmployment?: Country;
    department?: any;
    division?: any;
    primaryApprover?: Employee;
    secondaryApprover?: Employee;
    title?: any;
}

export interface Probation {
    id?: number;
    period?: string;
    status?: any;
    note?: string;
    employee?: Employee;
    position?: Position;
}
