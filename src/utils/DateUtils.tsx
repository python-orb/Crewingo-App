import CustomButton from "../components/buttons/CustomButton";
import { t } from "i18next";
import React, { Dispatch, SetStateAction } from "react";
import { Platform } from "react-native";

export interface DateState {
    isDateVisible: boolean;
    dateValue: Date | null;
}

export const dateHandler = (event: any, setter: Dispatch<SetStateAction<DateState>>, dateState: DateState) => {
    if (event?.type === "set" || Platform.OS === "ios") {
        const dateValue = new Date(event?.nativeEvent?.timestamp);
        if (event?.nativeEvent?.timestamp) {
            Platform.OS === "ios"
                ? setter({ isDateVisible: true, dateValue: dateValue })
                : setter({ dateValue: dateValue, isDateVisible: false });
        }
    } else {
        setter({ ...dateState, isDateVisible: false });
    }
};

export function getMonthHelper(s: number): string {
    let num = s + 1;
    if (num > 9) {
        return num.toString();
    } else {
        return "0" + num;
    }
}

export function getDayHelper(s: number): string {
    // debugger;
    let num = s;
    if (num > 9) {
        return num.toString();
    } else {
        return "0" + num;
    }
}

export function getDate(date: Date | null) {
    return date ? date.getFullYear() + "-" + getMonthHelper(date.getMonth()) + "-" + getDayHelper(date.getDate()) : "";
}

export function closeDatePickerIosButton(dateState: DateState, setter: Dispatch<SetStateAction<DateState>>) {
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
export function closeDatePickerIosButtonAttendance(
    dateState: DateState,
    setter: Dispatch<SetStateAction<DateState>>,
    onClose: () => void
) {
    if (dateState.isDateVisible === false || Platform.OS !== "ios") {
        return;
    }
    return (
        <>
            <CustomButton
                title={t<string>("close")}
                style={{ width: 150, height: 50, marginTop: 5, alignSelf: "center" }}
                onPress={() => {
                    if (!dateState.dateValue) {
                        setter({ dateValue: new Date(), isDateVisible: false });
                    } else {
                        setter({ ...dateState, isDateVisible: false });
                    }
                    onClose();
                }}
            />
        </>
    );
}

export function addDate(amountString: String | null, dateValue: Date | null): Date | null {
    switch (amountString) {
        case "7 Days":
            return new Date(dateValue?.setDate(dateValue.getDate() + 7) || 0);
        case "15 Days":
            return new Date(dateValue?.setDate(dateValue.getDate() + 15) || 0);
        case "30 Days":
            return new Date(dateValue?.setDate(dateValue.getDate() + 30) || 0);
        case "3 Months":
            return new Date(dateValue?.setMonth(dateValue.getMonth() + 3) || 0);
        case "6 Months":
            return new Date(dateValue?.setMonth(dateValue.getMonth() + 6) || 0);
        case "9 Months":
            return new Date(dateValue?.setMonth(dateValue.getMonth() + 9) || 0);
        default:
            return dateValue;
    }
}
