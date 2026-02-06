import { Employee } from './Employee';
import { TimeOffRequest } from './UpcomingLeave';
export interface Document {
    id?: number;
    name: string;
    validUntil?: string;
    reminderDate?: string;
    files?: File[];
    company?: any;
    owner?: Employee;
    documentType?: any;
    note?: string;
}

export interface File {
    id?: number;
    folder?: string;
    storeId?: string;
    wasValidUntil?: string;
    uploaded?: string;
    timeOffRequest?: TimeOffRequest;
    document?: Document;
}

export interface DocumentType {
    id?: number;
    name?: string;
    usedBy?: string;
    company: any;
}

export const DocTypeMap = [
    {
        label: 'Birth Certificate',
        value: 1467,
    },
    {
        label: 'Consultancy Contract',
        value: 1468,
    },
    {
        label: 'Degree',
        value: 1469,
    },
    {
        label: 'Employment Contract',
        value: 1470,
    },
    {
        label: 'Form 1',
        value: 1471,
    },
    {
        label: 'Form 6',
        value: 1472,
    },
    {
        label: 'General',
        value: 1473,
    },
    {
        label: 'HR Letter',
        value: 1474,
    },
    {
        label: 'Leaver',
        value: 1475,
    },
    {
        label: 'Medical',
        value: 1476,
    },
    {
        label: 'Military Certificate',
        value: 1477,
    },
    {
        label: 'National ID',
        value: 1478,
    },
    {
        label: 'New Starter',
        value: 1479,
    },
    {
        label: 'Other',
        value: 1480,
    },
    {
        label: 'Passport',
        value: 1481,
    },
    {
        label: 'Police Criminal Certificate',
        value: 1482,
    },
];
