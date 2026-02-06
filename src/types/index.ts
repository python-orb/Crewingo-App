/**
 * Navigation types for the application
 */

// Root tab navigator parameter list
export type RootTabParamList = {
  Docs: undefined;
  TimeOff: undefined;
  AttendanceStack: undefined;
  Perks: undefined;
};

// Stack navigator parameter list for screens that need parameters
export type RootStackParamList = {
  BottomTabs: undefined;
  LeavesRequest: undefined;
  Profile: undefined;
  CreateLoan: undefined;
  PayslipMonths: undefined;
  Payslip: { id: number };
  ProfileForm: undefined;
  Login: undefined;
  ForgetPassword: undefined;
};

// Utility type for React Navigation
export type RootTabScreenProps<Screen extends keyof RootTabParamList> = {
  navigation: any;
  route: {
    params: RootTabParamList[Screen];
  };
};
