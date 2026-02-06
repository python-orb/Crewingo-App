export interface EmployeePosition {
  office?: OfficeLocation;
  officeId?: string;
}

export interface OfficeLocation {
  latitude: number;
  longitude: number;
  id: string;
  rangeFromOffice?: number;
}

export interface EmployeeMultiple {
  attendsAnyLocation?: boolean;
  attendsMultipleLocations?: boolean;
}

export interface Position {
  coords: {
    latitude: number;
    longitude: number;
  };
  latitude: number;
  longitude: number;
}

export type Tab =
  | 'MyAttendance'
  | 'PermissionRequests'
  | 'UsersAttendance'
  | 'MyRequests';
