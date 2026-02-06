import RNDateTimePicker from "@react-native-community/datetimepicker";
import i18next from "../../assets/i18n/i18n";
import Calendar from "../../assets/svg/calendar.svg";
import LeftArrowIcon from "../../assets/svg/left-arrow.svg";
import Upload from "../../assets/svg/upload.svg";
import { AxiosError } from "axios";
import CustomButton, { CustomIconButton } from "../../components/buttons/CustomButton";
import InputBase from "../../components/inputs/InputBase";
import CustomPicker from "../../components/inputs/form/CustomPicker";
import { DocumentUploadModal, FileUploadType } from "../../components/upload/DocumentUploadModal";
import { useAuthState } from "../../context/AuthContext";
import CheckBox from '@react-native-community/checkbox';
import { t } from "i18next";
import { CreateLeave, CreateLeaveWithFile } from "../../models/UpcomingLeave";
import moment from "moment";
import React, { Dispatch, SetStateAction, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    I18nManager,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    getTimeoffTypes,
    useCheckForType,
    useCheckLeave,
    useCreateLeave,
    useCreateLeaveWithFile,
    useRemainingLeaves,
} from "../../services/LeavesService";
import { useUploadDocument } from "../../services/UploadService";

enum LeaveType {
    WorkingFromHome = "WorkingFromHome",
    Holiday = "Holiday",
    PersonalDay = "Personal Day",
    Hajj = "Hajj",
    Maternity = "Maternity",
    Sick = "Sick",
    Meeting = "Meeting",
    UnpaidLeave = "UnpaidLeave",
}

const timeOfDayTypeArray = (lan: string) => [
    {
        label: lan === "ar" ? "يوم كامل" : "Full Day",
        value: "Whole",
    },
    {
        label: lan === "ar" ? "بعد الظهر" : "Afternoon",
        value: "SecondHalf",
    },
];

const timeOfDayTypeArrayEnd = (lan: string) => [
    {
        label: lan === "ar" ? "يوم كامل" : "Full Day",
        value: "Whole",
    },
    {
        label: lan === "ar" ? "صباحا" : "Morning",
        value: "FirstHalf",
    },
];

const timeOfDayTypeSingleArray = (lan: string) => [
    {
        label: lan === "ar" ? "يوم كامل" : "Full Day",
        value: "Whole",
    },
    {
        label: lan === "ar" ? "صباحا" : "Morning",
        value: "FirstHalf",
    },
    {
        label: lan === "ar" ? "بعد الظهر" : "Afternoon",
        value: "SecondHalf",
    },
];

type Props = {
    goBack: () => void;
};

interface DateState {
    isDateVisible: boolean;
    dateValue: Date | null;
}

const UPLOAD_ERROR = "An error has occured, please try a smaller file";
const SUBMIT_ERROR_MSG = "An error has occured";
const NO_INTERNET = "No internet connection";

export default function LeavesRequest(props: Props) {
    const [selectedVacationType, setSelectedVacationType] = useState<string | null>(null);
    const [isSingleDay, setIsSingleDay] = useState(false);
    const [isAlert, setIsAlert] = useState(false);
    const [dateSingle, setDateSingle] = useState<DateState>({
        isDateVisible: false,
        dateValue: null,
    });
    const [startDate, setStartDate] = useState<DateState>({
        isDateVisible: false,
        dateValue: null,
    });
    const [endDate, setEndDate] = useState<DateState>({
        isDateVisible: false,
        dateValue: null,
    });

    const { user, logout } = useAuthState();
    const [timeOfDay, setTimeOfDay] = useState<string | null>("Whole");
    const [timeOfDayEnd, setTimeOfDayEnd] = useState<string | null>("Whole");
    const [timeOfDayStart, setTimeOfStartDay] = useState<string | null>("Whole");
    const [note, setNote] = useState<string | null>(null);
    const [isDisabled, setIsDisabled] = useState(true);
    const { mutateAsync, isLoading } = useCreateLeave();
    const { mutateAsync: mutateAsyncWithFile, isLoading: isLoadingWithFile } = useCreateLeaveWithFile();
    const { data } = useRemainingLeaves(user.login ? user.login.substring(1, 7) : null);
    const scrollViewRef = useRef<any>();
    const [fileUploadNames, setFileUploadNames] = useState<string[]>([]);
    const [fileToUploadList, setFileToUploadList] = useState<any[]>([]);
    const [timeoffTypes, setTimeoffTypes] = useState<any>([]);
    const [isIosFileModalOpen, setIsIosFileModalOpen] = useState(false);
    const [allowanceMessage, setAllowanceMessage] = useState("");
    const [checkLeaveMessage, setCheckLeaveMessage] = useState("");
    const [called, setCalled] = useState(false);
    const [fetchLoading, setLoading] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const userLogin = user.login ? user.login.substring(1, 7) : null;

    const { data: allowanceAvailable } = useCheckForType(
        selectedVacationType,
        user.login ? user.login.substring(1, 7) : null
    );
    const { refetch, data: checkLeave } = useCheckLeave(
        selectedVacationType,
        user.login ? user.login.substring(1, 7) : null,
        startDate.dateValue,
        endDate.dateValue,
        timeOfDayStart,
        timeOfDayEnd,
        isSingleDay,
        dateSingle.dateValue,
        timeOfDay
    );

    (async () => {
        if (!called) {
            getTimeoffTypes()
                .then(response => {
                    const timeofData = response.data;
                    setCalled(true);
                    let types = [];
                    if (timeofData) {
                        timeofData.map((item, index) => {
                            LeaveType[item.type] = item.type;
                            types.push({
                                label: item.translated,
                                value: item.type,
                            });
                        });
                    }
                    setTimeoffTypes(types);
                })
                .catch(e => console.log(e));
        }
    })();

    const { isLoading: isFileUploading, mutateAsync: uploadAsync, error: uploadError } = useUploadDocument();
    useEffect(() => {
        if (
            allowanceAvailable &&
            (selectedVacationType === LeaveType.Sick ||
                selectedVacationType === LeaveType.Maternity ||
                selectedVacationType === LeaveType.Hajj ||
                selectedVacationType === LeaveType.WorkingFromHome ||
                selectedVacationType === LeaveType.Meeting ||
                selectedVacationType === LeaveType.UnpaidLeave)
        ) {
            setAllowanceMessage("");
            return;
        }
        allowanceAvailable &&
            setAllowanceMessage(
                t("home.days_count_msg", {
                    firstNumber: allowanceAvailable?.availableDays / 2,
                    secondNumber: allowanceAvailable?.totalDays ? allowanceAvailable?.totalDays / 2 : 0,
                    thirdNumber: allowanceAvailable?.pendingRequestedDays
                        ? allowanceAvailable?.pendingRequestedDays / 2
                        : 0,
                })
            );
    }, [allowanceAvailable, selectedVacationType]);

    const uploadRequest = (fileToUpload: FileUploadType) => {
        uploadAsync(fileToUpload)
            .then(res => {
                // debugger;
                setFileUploadNames([...fileUploadNames, fileToUpload.name || ""]);
                const newUpload = { storeId: res?.link.substring(10), uploaded: new Date().toISOString() };
                setFileToUploadList([...fileToUploadList, newUpload]);
            })
            .catch(err => { });
    };

    const getDoc = () => {
        setIsIosFileModalOpen(true);
    };

    const dateHandler = (event: any, setter: Dispatch<SetStateAction<DateState>>, dateState: DateState) => {
        if (event?.type !== "dismissed") {
            const dateValue = new Date(event?.nativeEvent?.timestamp);
            Platform.OS === "ios"
                ? setter({ isDateVisible: true, dateValue: dateValue })
                : setter({ ...dateSingle, dateValue: dateValue, isDateVisible: false });
        } else {
            setter({ ...dateState, isDateVisible: false });
        }
    };

    useEffect(() => {
        getDaysCount();
        if (isSingleDay) {
            setTimeOfStartDay("Whole");
            setTimeOfDayEnd("Whole");
        } else {
            setTimeOfDay("Whole");
        }
    }, [isSingleDay]);

    useEffect(() => {
        if ((!dateSingle.dateValue || !timeOfDay) && isSingleDay) {
            setIsDisabled(false);
        } else if ((!startDate.dateValue || !endDate.dateValue || !timeOfDayStart || !timeOfDayEnd) && !isSingleDay) {
            setIsDisabled(false);
        }
    });

    async function toggleCheck() {
        setLoading(true);
        setIsSingleDay(!isSingleDay);
        await refetch();
        setLoading(false);
    }

    useEffect(() => {
        if (((!startDate.dateValue || !endDate.dateValue) && !isSingleDay) || (!dateSingle.dateValue && isSingleDay)) {
            setIsDisabled(true);
            setCheckLeaveMessage("");
        }
    });

    useEffect(() => {
        setIsDisabled(true);
        if (
            (startDate.dateValue && endDate.dateValue && timeOfDayStart && timeOfDayEnd && isSingleDay === false) ||
            (dateSingle.dateValue && timeOfDay && isSingleDay)
        ) {
            refetch();
        }
    }, [timeOfDayStart, timeOfDayEnd, startDate, endDate, selectedVacationType, timeOfDay, dateSingle]);

    function isSickLeaveFullfilled(): { isDisabled: boolean; message: string } {
        if (isSingleDay) {
            if (fileToUploadList.length === 0 && !note) {
                return {
                    isDisabled: true,
                    message: "home.uploadDocOrNote",
                };
            }
        } else if (
            selectedVacationType === LeaveType.Sick &&
            !isSingleDay &&
            startDate.dateValue &&
            endDate.dateValue
        ) {
            const diffInDays = moment(endDate.dateValue).diff(moment(startDate.dateValue), "days");
            if (diffInDays >= 1) {
                if (fileToUploadList.length === 0) {
                    return {
                        isDisabled: true,
                        message: "home.uploadDoc",
                    };
                }
            } else if (fileToUploadList.length === 0 && !note) {
                return {
                    isDisabled: true,
                    message: "home.uploadDocOrNote",
                };
            }
        }
        return {
            isDisabled: false,
            message: "",
        };
    }

    useEffect(() => {
        // debugger;
        if (checkLeave && allowanceAvailable) {
            if (
                startDate?.dateValue &&
                endDate?.dateValue &&
                !isSingleDay &&
                startDate?.dateValue > endDate?.dateValue
            ) {
                setIsDisabled(true);
                setCheckLeaveMessage(t("home.invalidDateOrder"));
                return;
            }

            if (selectedVacationType === LeaveType.PersonalDay || selectedVacationType === LeaveType.Holiday) {
                if (!areDaysAvailabe()) {
                    return;
                }
            }

            setSubmitError(null);
            let notEnoughDays = false;
            const noAllowance = allowanceAvailable?.totalDays && allowanceAvailable?.totalDays < 0;
            const newlyTakenDays = checkLeave?.requestedHalfDays;
            const invalidResponse = newlyTakenDays < 0;
            const fallsOnFreeDays = newlyTakenDays === 0;
            notEnoughDays =
                checkLeave?.mayBeOk && checkLeave?.neededInCurrentYear
                    ? checkLeave?.neededInCurrentYear >
                    allowanceAvailable?.availableDays + allowanceAvailable?.pendingRequestedDays
                    : false;
            notEnoughDays =
                !fallsOnFreeDays && !noAllowance
                    ? newlyTakenDays > allowanceAvailable?.availableDays + allowanceAvailable?.pendingRequestedDays
                    : notEnoughDays;
            if (checkLeave?.requestedHalfDays <= 0) {
                checkLeave?.requestedHalfDays == 0
                    ? setCheckLeaveMessage(t("home.resultZeroDaysPending"))
                    : checkLeave?.invalidReason === "NoShiftDataCreated"
                        ? setCheckLeaveMessage(t("home.noShiftAssigned"))
                        : setCheckLeaveMessage(t("home.overlap"));
                setIsDisabled(true);
            } else {
                if (notEnoughDays) {
                    setCheckLeaveMessage(t("home.days_count_msg3", { number: checkLeave?.requestedHalfDays / 2 }));
                } else {
                    if (selectedVacationType === LeaveType.Sick) {
                        const sickLeaveValidation = isSickLeaveFullfilled();
                        if (sickLeaveValidation?.isDisabled) {
                            setCheckLeaveMessage(t(sickLeaveValidation?.message));
                            setIsDisabled(true);
                            return;
                        }
                    }
                    setCheckLeaveMessage(t("home.days_count_msg2", { number: checkLeave?.requestedHalfDays / 2 }));
                }
                setIsDisabled(notEnoughDays);
            }
        }
    }, [checkLeave, allowanceAvailable, isDisabled, fileToUploadList, note, timeOfDay, dateSingle]);

    function getMonthHelper(s: number): string {
        let num = s + 1;
        if (num > 9) {
            return num.toString();
        } else {
            return "0" + num;
        }
    }

    function getDayHelper(s: number): string {
        let num = s;
        if (num > 9) {
            return num.toString();
        } else {
            return "0" + num;
        }
    }

    function getDate(date: Date | null) {
        return date
            ? date.getFullYear() + "-" + getMonthHelper(date.getMonth()) + "-" + getDayHelper(date.getDate())
            : "";
    }

    function closeDatePickerIosButton(dateState: DateState, setter: Dispatch<SetStateAction<DateState>>) {
        if (dateState.isDateVisible === false || Platform.OS != "ios") {
            return;
        }
        return (
            <>
                <CustomButton
                    title={t<string>("close")}
                    style={{ width: 150, height: 50, marginTop: 5, alignSelf: "center" }}
                    onPress={() => {
                        !dateState.dateValue
                            ? setter({ dateValue: new Date(), isDateVisible: false })
                            : setter({ ...dateState, isDateVisible: false });
                    }}></CustomButton>
            </>
        );
    }

    function getDaysCount() {
        if (isSingleDay) {
            return 1;
        }

        const date1 = new Date(getDate(startDate.dateValue));
        const date2 = new Date(getDate(endDate.dateValue));
        if (date2 > date1) {
            const diffTime = Math.abs(date2.getTime() - date1.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays;
        } else {
            return 0;
        }
    }

    function areDaysAvailabe() {
        // debugger;
        if (data && getDaysCount() >= data?.halfDaysRemaining / 2) {
            setIsDisabled(true);
            if (checkLeave?.requestedHalfDays && checkLeave?.requestedHalfDays > 0) {
                setCheckLeaveMessage(t("home.days_count_msg3", { number: checkLeave?.requestedHalfDays / 2 }));
            } else {
                setCheckLeaveMessage(t("home.no_days"));
            }
            isAlert &&
                Alert.alert(t("alert"), t("home.no_days"), [
                    {
                        text: t("ok"),
                        onPress: () => {
                            setIsAlert(false);
                        },
                    },
                ]);
            return false;
        }
        return true;
    }

    const submitLeave = () => {
        setSubmitError(null);
        let requestDto: CreateLeave;
        if (isSingleDay) {
            requestDto = {
                allowance: null,
                approvedBy: null,
                approverComment: null,
                dateSubmitted: getDate(new Date()),
                employee: {
                    id: user.login ? parseInt(user.login.substring(1, 7)) : 0,
                },
                endDate: getDate(dateSingle.dateValue),
                startDate: getDate(dateSingle.dateValue),
                endDay: timeOfDay || "",
                startDay: timeOfDay || "",
                note: note,
                status: "Pending",
                type: selectedVacationType,
            };
        } else {
            requestDto = {
                allowance: null,
                approvedBy: null,
                approverComment: null,
                dateSubmitted: getDate(new Date()),
                employee: {
                    id: user.login ? parseInt(user.login.substring(1, 7)) : 0,
                },
                startDate: getDate(startDate.dateValue),
                endDate: getDate(endDate.dateValue),
                endDay: timeOfDayEnd || "",
                startDay: timeOfDayStart || "",
                note: note,
                status: "Pending",
                type: selectedVacationType,
            };
        }
        if (selectedVacationType === LeaveType.Sick || selectedVacationType === LeaveType.Maternity) {
            let withFileDTo: CreateLeaveWithFile = {
                timeOffRequestDTO: requestDto,
                fileDTOList: fileToUploadList,
            };
            mutateAsyncWithFile(withFileDTo)
                .then(res => {
                    props.goBack();
                })
                .catch(err => setSubmitError(getErrorMsg(err)));
        } else {
            mutateAsync(requestDto)
                .then(res => {
                    props.goBack();
                })
                .catch(err => setSubmitError(getErrorMsg(err)));
        }
    };

    const getErrorMsg = (err: AxiosError) => {
        if (err.response?.status) {
            return t("error");
        } else if (!err.response) {
            return t("no_internet");
        } else {
            return t("no_internet");
        }
    };

    const isFileUploadMode = () =>
        selectedVacationType === LeaveType.Sick || selectedVacationType === LeaveType.Maternity;

    return (
        <ScrollView style={{ marginBottom: 5 }}>
            <View style={{ flex: 1 }}>
                <View style={[styles.headerContainer]}>
                    <View style={{ display: "flex", flexDirection: "row", alignSelf: "center", marginStart: 10 }}>
                        <CustomIconButton
                            onPress={() => {
                                props.goBack();
                            }}
                            style={{ display: "flex", flexDirection: "row" }}>
                            <LeftArrowIcon
                                style={{
                                    alignSelf: "center",
                                    transform: [{ rotateY: I18nManager.isRTL ? "180deg" : "0deg" }],
                                }}
                                onPress={() => {
                                    props.goBack();
                                }} />
                            <Text
                                onPress={() => {
                                    props.goBack();
                                }}
                                style={{
                                    fontFamily: "poppins-reg",
                                    fontSize: 16,
                                    fontWeight: "700",
                                    marginStart: 10,
                                }}>
                                {i18next.t<string>("tabs.timeoff")}
                            </Text>
                        </CustomIconButton>
                    </View>
                    <Text
                        onPress={() => {
                            props.goBack();
                        }}
                        style={{
                            fontFamily: "poppins-reg",
                            fontSize: 12,
                            fontWeight: "700",
                            color: "#919CB4",
                            marginEnd: 20,
                        }}>
                        {i18next.t<string>("cancel")}
                    </Text>
                </View>
                <View style={{ backgroundColor: "#919cb4cf", height: 4, opacity: 0.2 }} />
                <View style={{ backgroundColor: "#EBEFF2", height: 1 }} />
            </View>
            <View
                ref={scrollViewRef}
                style={{
                    marginTop: 30,
                    marginLeft: 20,
                    marginRight: 20,
                }}>
                <View>
                    {timeoffTypes && (
                        <CustomPicker
                            selectedValue={selectedVacationType}
                            values={timeoffTypes}
                            label={t<string>("home.timeoffType")}
                            labelValue={selectedVacationType ? selectedVacationType : t("select")}
                            setSelectedValue={setSelectedVacationType}
                        />
                    )}
                    <Text style={styles.messageText}>{allowanceMessage}</Text>
                    <Pressable>
                        <View style={{ display: "flex", flexDirection: "row", marginStart: 10, marginTop: 20 }}>
                            <CheckBox
                                value={isSingleDay}
                                onValueChange={() => {
                                    toggleCheck();
                                }}
                                tintColor={isSingleDay ? "#4AB74B" : undefined}
                            />
                            <Text style={{ marginStart: 10, fontFamily: "poppins-reg", color: "#919CB4" }}>
                                {t<string>("home.single_day")}
                            </Text>
                        </View>
                    </Pressable>
                    {isSingleDay ? (
                        <>
                            <TouchableOpacity
                                onPress={() => {
                                    setDateSingle({
                                        ...dateSingle,
                                        isDateVisible: true,
                                    });
                                }}>
                                <InputBase label={t<string>("home.date")} style={{ marginTop: 20 }}>
                                    <View
                                        style={{
                                            display: "flex",
                                            flexDirection: "row",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            marginTop: 10,
                                        }}>
                                        <Text style={{ color: "#C8CFDF", fontFamily: "poppins-reg" }}>
                                            {dateSingle.dateValue?.toDateString() || "dd/mm/yy"}
                                        </Text>
                                        <Calendar />
                                    </View>
                                </InputBase>
                            </TouchableOpacity>
                            <View style={{ marginTop: 20 }}>
                                <CustomPicker
                                    selectedValue={timeOfDay}
                                    values={timeOfDayTypeSingleArray(i18next.language)}
                                    label={t("home.time_of_day")}
                                    labelValue={
                                        timeOfDay ? (i18next.language === "ar" ? "يوم كامل" : "Full Day") : t("select")
                                    }
                                    setSelectedValue={setTimeOfDay}
                                    keyProp="abc"
                                    key={"abc"}
                                />
                            </View>
                            {dateSingle.isDateVisible && (
                                <RNDateTimePicker
                                    textColor="black"
                                    display={Platform.OS === "ios" ? "spinner" : "default"}
                                    onChange={(event: any) => {
                                        if (event?.type !== "dismissed") {
                                            // dateHandler(event, setDateSingle, dateSingle)
                                            setDateSingle({
                                                dateValue: new Date(event?.nativeEvent?.timestamp),
                                                isDateVisible: Platform.OS === "ios" ? true : false,
                                            });
                                            setTimeout(() => {
                                                refetch();
                                            }, 300);
                                        } else {
                                            setDateSingle({
                                                ...dateSingle,
                                                isDateVisible: false,
                                            });
                                        }
                                    }}
                                    // minimumDate={new Date()}
                                    value={dateSingle.dateValue || new Date()}
                                />
                            )}
                            {closeDatePickerIosButton(dateSingle, setDateSingle)}
                        </>
                    ) : (
                        <>
                            <TouchableOpacity
                                onPress={() => {
                                    setStartDate({
                                        ...startDate,
                                        isDateVisible: true,
                                    });
                                }}>
                                <InputBase label={t<string>("home.starting")} style={{ marginTop: 20 }}>
                                    <View
                                        style={{
                                            display: "flex",
                                            flexDirection: "row",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            marginTop: 10,
                                        }}>
                                        <Text style={{ color: "#C8CFDF", fontFamily: "poppins-reg" }}>
                                            {startDate?.dateValue?.toDateString() || "dd/mm/yy"}
                                        </Text>
                                        <Calendar />
                                    </View>
                                </InputBase>
                            </TouchableOpacity>
                            {startDate.isDateVisible && (
                                <RNDateTimePicker
                                    textColor="black"
                                    onTouchCancel={() => { }}
                                    display={Platform.OS === "ios" ? "spinner" : "default"}
                                    onChange={(event: any) => {
                                        dateHandler(event, setStartDate, startDate);
                                        setIsAlert(true);
                                    }}
                                    value={startDate.dateValue || new Date()}
                                />
                            )}
                            {closeDatePickerIosButton(startDate, setStartDate)}
                            <View style={{ marginTop: 20 }}>
                                <CustomPicker
                                    selectedValue={timeOfDayStart}
                                    values={timeOfDayTypeArray(i18next.language)}
                                    labelValue={
                                        timeOfDayStart
                                            ? i18next.language === "ar"
                                                ? "يوم كامل"
                                                : "Full Day"
                                            : t("select")
                                    }
                                    label={t("home.time_of_day")}
                                    setSelectedValue={setTimeOfStartDay}
                                    keyProp="cde"
                                />
                            </View>
                            <TouchableOpacity
                                onPress={() => {
                                    setIsAlert(true);
                                    setEndDate({
                                        ...endDate,
                                        isDateVisible: true,
                                    });
                                }}>
                                <InputBase label={t<string>("home.ending")} style={{ marginTop: 20 }}>
                                    <View
                                        style={{
                                            display: "flex",
                                            flexDirection: "row",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            marginTop: 10,
                                        }}>
                                        <Text style={{ color: "#C8CFDF", fontFamily: "poppins-reg" }}>
                                            {endDate.dateValue?.toDateString() || "dd/mm/yy"}
                                        </Text>
                                        <Calendar />
                                    </View>
                                </InputBase>
                            </TouchableOpacity>

                            {endDate.isDateVisible && (
                                <RNDateTimePicker
                                    textColor="black"
                                    onTouchCancel={() => { }}
                                    display={Platform.OS === "ios" ? "spinner" : "default"}
                                    onChange={(event: any) => {
                                        dateHandler(event, setEndDate, endDate);
                                    }}
                                    value={endDate.dateValue || new Date()}
                                />
                            )}
                            {closeDatePickerIosButton(endDate, setEndDate)}
                            <View style={{ marginTop: 20 }}>
                                <CustomPicker
                                    selectedValue={timeOfDayEnd}
                                    values={timeOfDayTypeArrayEnd(i18next.language)}
                                    labelValue={
                                        timeOfDayEnd
                                            ? i18next.language === "ar"
                                                ? "يوم كامل"
                                                : "Full Day"
                                            : t("select")
                                    }
                                    label={t("home.time_of_day")}
                                    setSelectedValue={setTimeOfDayEnd}
                                    keyProp="bca"
                                />
                            </View>
                        </>
                    )}
                    {isFileUploadMode() && (
                        <>
                            <View style={{ display: "flex", flexDirection: "column", marginTop: 10 }}>
                                {fileUploadNames &&
                                    fileUploadNames?.map((fName, index) => {
                                        return (
                                            <Text
                                                style={{ color: "black", fontFamily: "poppins-reg", marginEnd: 5 }}
                                                key={index}>
                                                {fName}
                                            </Text>
                                        );
                                    })}
                            </View>
                        </>
                    )}
                    {isFileUploadMode() && (
                        <>
                            <View
                                style={{
                                    borderColor: "#4AB74B",
                                    borderStyle: "dashed",
                                    borderWidth: 1,
                                    borderRadius: 10,
                                    marginTop: 20,
                                    padding: 10,
                                }}>
                                <Text style={{ color: "#919CB4", fontSize: 12, fontWeight: "700" }}>
                                    {t<string>("home.attach")}
                                </Text>
                                <Pressable
                                    onPress={() => getDoc()}
                                    style={{
                                        display: "flex",
                                        flexDirection: "row",
                                        borderColor: "#4AB74B",
                                        borderStyle: "solid",
                                        borderWidth: 1,
                                        borderRadius: 8,
                                        alignSelf: "center",
                                        padding: 10,
                                        paddingRight: 40,
                                        paddingLeft: 40,
                                        marginTop: 10,
                                        marginBottom: 10,
                                    }}>
                                    <Upload style={{ marginEnd: 10 }} />
                                    <Text
                                        style={{
                                            color: "#4AB74B",
                                            fontWeight: "700",
                                            fontFamily: "poppins-reg",
                                            fontSize: 16,
                                        }}>
                                        {t<string>("docs.upload_file")}
                                    </Text>
                                    {isFileUploading && <ActivityIndicator color="#00ff00" size="small" />}
                                </Pressable>
                            </View>
                            {uploadError && (
                                <Text style={{ ...styles.messageText, color: "red" }}>{t<string>("error_upload")}</Text>
                            )}
                        </>
                    )}
                    <View>
                        <KeyboardAvoidingView style={{ marginTop: 20, marginBottom: 10 }}>
                            <InputBase label={t<string>("home.notes")} style={{}}>
                                <TextInput
                                    placeholderTextColor="#919CB4"
                                    style={{ color: "#000" }}
                                    placeholder={t<string>("home.notePlaceHolder")}
                                    maxLength={255}
                                    onChangeText={text => setNote(text)}
                                />
                            </InputBase>
                        </KeyboardAvoidingView>
                    </View>
                    <Text style={styles.messageText}>{checkLeaveMessage}</Text>
                    {isDisabled ? (
                        <CustomButton
                            style={{ height: 48, paddingBottom: 10, backgroundColor: "grey" }}
                            title={t<string>("home.req_timeoff")}
                            disabled={isDisabled || checkLeave?.requestedHalfDays || isFileUploading}
                            onPress={() => { }}
                        />
                    ) : (
                        <CustomButton
                            style={{ height: 48, paddingBottom: 10 }}
                            title={t<string>("home.req_timeoff")}
                            disabled={isDisabled}
                            onPress={() => {
                                submitLeave();
                            }}
                            isLoading={isLoading || isLoadingWithFile}
                        />
                    )}
                    {submitError && (
                        <>
                            <Text style={{ ...styles.messageText, color: "red" }}>{submitError}</Text>
                        </>
                    )}
                </View>
            </View>
            {fetchLoading ? (
                <View
                    style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        justifyContent: "center",
                        alignItems: "center",
                    }}>
                    <ActivityIndicator size={"large"} color={"gray"} />
                </View>
            ) : (
                <></>
            )}
            <DocumentUploadModal
                isOpen={isIosFileModalOpen}
                setIsModalOpen={(isOpen: boolean) => setIsIosFileModalOpen(isOpen)}
                uploadDoc={(fileToUpload: FileUploadType) => uploadRequest(fileToUpload)}
            />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        display: "flex",
        flexDirection: "row",
        width: "100%",
        padding: 10,
        paddingBottom: 20,
        justifyContent: "space-between",
    },
    textContainer: {
        display: "flex",
        textTransform: "uppercase",
        alignSelf: "center",
        fontFamily: "poppins-reg",
        fontSize: 16,
        lineHeight: 18,
        fontWeight: "700",
    },
    modalView: {
        margin: 20,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    centeredView: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        // marginTop: 22
    },
    messageText: {
        marginTop: 5,
        fontFamily: "poppins-reg",
        textAlign: "left",
    },
});
