import i18next from "../../assets/i18n/i18n";
import { useAuthState } from "../../context/AuthContext";
import { Camera, useCameraDevices } from "react-native-vision-camera";
import * as FileSystem from "react-native-fs";
import * as Permissions from 'react-native-permissions';
import { t } from "i18next";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import { Alert, FlatList, Linking, Platform, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ActivityIndicator } from "react-native-paper";
import { useTransactionTimeOff, useUpcomingTimeOffRequestsApprover } from "../../services/LeavesService";
import appConfg from "../../../config";
import { useTimeOffRequestDays } from "./useGetTimeOffRequestsDays";

const isArabic = i18next.language === "ar";

const styles = StyleSheet.create({
    container: {
        borderStyle: "solid",
        borderWidth: 1,
        borderColor: "#E7E7E7",
        borderRadius: 10,
        marginTop: 1,
        height: "auto",
        padding: 15,
        alignItems: isArabic ? "flex-end" : "",
    },
    cardTextHeader: {
        fontFamily: "poppins-reg",
        color: "#2E374A",
        fontWeight: "700",
        fontSize: 16,
        marginBottom: 10,
    },
    amountText: {
        fontFamily: "poppins-reg",
        color: "#2E374A",
        fontWeight: "700",
        fontSize: 40,
        marginBottom: 10,
    },
    cardFooterText: {
        fontFamily: "poppins-reg",
        color: "#919CB4",
        fontWeight: "700",
        fontSize: 12,
        marginBottom: 10,
    },
    typeStyle: {
        fontFamily: "poppins-reg",
        color: "#000",
        fontSize: 18,
        fontWeight: "500",
    },
    dateText: {
        // fontFamily: "poppins-reg",
        color: "#000",
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 10,
    },
    headerDateText: {
        fontFamily: "poppins-reg",
        color: "#000",
        fontSize: 15,
        fontWeight: "700",
        display: "flex",
        alignSelf: "center",
    },
    typeText: {
        fontFamily: "poppins-reg",
        color: "#000",
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 10,
    },
});
type DocCardType = {
    id?: string;
    name?: string;
    type?: string;
    reminderDate?: string;
    validUntil?: string;
    storeId?: string;
    folder?: string;
    uploaded?: string;
};
export default function Requests() {
    const [permissionsGranted, setPermissionsGranted] = useState(null);
    const [uriImage, setUriImage] = useState("");
    const { user } = useAuthState();
    const { data, refetch, isFetching, isSuccess } = useUpcomingTimeOffRequestsApprover();
    const { mutateAsync: transationTimeOffAsync } = useTransactionTimeOff();
    const [refreshing, setRefreshing] = useState(false);
    const [isApproving, setIsApproving] = useState(false);
    const [isDeclining, setIsDeclining] = useState(false);
    const timeOffRequestIds = data?.length > 0 ? data?.map(item => item?.timeOffRequest?.id) : [1];
    const requestDays = useTimeOffRequestDays(timeOffRequestIds);
    const imageUrl = { uri: "https://appdev.crewingo.com/api/file/767" };
    const API_URL = appConfg.extra.apiUrl;
    const [docs, setDocs] = useState<DocCardType[]>([]);
    const handleDownload = async () => {
        let date = moment().format("YYYYMMDDhhmmss");
        let fileUri = FileSystem.DocumentDirectoryPath + `${date}.jpg`;
        try {
            await FileSystem.downloadFile({
                fromUrl: imageUrl.uri,
                toFile: fileUri
            });
            saveFile(fileUri);
        } catch (err) {
            console.log("FS Err: ", err);
        }
    };
    const downloadFile = async () => {
        const fileUri = "https://appdev.crewingo.com/api/file/764";
        const fileExtension = fileUri.split(".").pop(); // Get the file extension
        const fileDest = FileSystem.DocumentDirectoryPath + `file.${fileExtension}`;

        try {
            const downloadResult = await FileSystem.downloadFile({
                fromUrl: fileUri,
                toFile: fileDest
            });
            const result = await downloadResult.promise;
            if (result.bytesWritten > 0) {
                console.log("Downloaded file location:", fileDest);
            } else {
                throw new Error("Download failed");
            }
        } catch (error) {
            console.error("Error downloading file:", error);
        }
    };
    const saveFile = async (fileUri: string) => {
        try {
            const status = await Permissions.request(Permissions.PERMISSIONS.IOS.PHOTO_LIBRARY);
            if (status === 'granted') {
                try {
                    // Create a copy of the file in the Documents directory
                    const fileName = fileUri.split('/').pop();
                    const destinationPath = FileSystem.DocumentDirectoryPath + '/' + fileName;

                    // Copy the file
                    await FileSystem.copyFile(fileUri, destinationPath);

                    // Create a thumbnail for the photo library
                    const thumbnailPath = destinationPath.replace('.jpg', '_thumbnail.jpg');
                    await FileSystem.copyFile(fileUri, thumbnailPath);

                    // Add to photo library (iOS only)
                    if (Platform.OS === 'ios') {
                        await FileSystem.copyFile(destinationPath, FileSystem.PicturesDirectoryPath + '/' + fileName);
                    }

                    console.log('File saved successfully');
                } catch (err) {
                    console.error('Error saving file:', err);
                }
            } else {
                Alert.alert('Permission denied', 'Please allow photo library access to save files');
            }
        } catch (err) {
            console.error('Error handling permissions:', err);
        }
    };
    const onRefresh = useCallback(() => {
        setRefreshing(true);
        refetch().then(() => {
            setRefreshing(false);
        });
    }, []);
    const handlePress = (doc: DocCardType) => {
        let path = imageUrl.uri;
        Linking.openURL(path);
        return;
        // Linking.openURL("https://appdev.crewingo.com/api/file/767");
    };
    const getDateFormat = (date: string | undefined) => {
        return date ? moment(date).format("dddd DD MMM yyyy") : "";
    };
    const handleTransactionTimeOff = async (reqId: number, transition: any) => {
        try {
            console.log("reqId ", reqId, "status ", transition);
            const response = await transationTimeOffAsync({ reqId, transition });
            console.log(response);
            console.log(response.status);
            // if (response.status === 200) {
            refetch();
            // }
        } catch (error) {
            console.error("Error occurred while submitting data:", error);
        }
    };
    const getType = (item: any) => {
        switch (item?.timeOffRequest?.type) {
            case "WorkingFromHome":
                return <Text style={styles.typeText}>{t<string>("home.type_home")}</Text>;
            case "Sick":
                return <Text style={styles.typeText}>{t<string>("home.type_sick")}</Text>;
            case "Holiday":
                return <Text style={styles.typeText}>{t<string>("home.type_holiday")}</Text>;
            case "Hajj":
                return <Text style={styles.typeText}>{t<string>("home.type_hajj")}</Text>;
            case "Maternity":
                return <Text style={styles.typeText}>{t<string>("home.type_maternity")}</Text>;
            case "Meeting":
                return <Text style={styles.typeText}>{t<string>("home.type_meeting")}</Text>;
            case "UnpaidLeave":
                return <Text style={styles.typeText}>{t<string>("home.type_unpaid")}</Text>;
            case "PersonalDay":
                return <Text style={styles.typeText}>{t<string>("home.type_personal")}</Text>;
            default:
                return <Text style={styles.typeText}>{item?.timeOffRequest?.type}</Text>;
        }
    };
    useEffect(() => {
        if (data) {
        }
    }, [data, requestDays]);
    const imageUrls = "https://appdev.crewingo.com/api/file/766";
    const filename = "downloaded_image.jpg";

    const handleDownloads = async () => {
        await downloadFiles(imageUrls, filename, "image/jpg");
    };
    async function downloadFiles(uri: any, filename: any, mimeType: any = "") {
        const { status } = await Camera.requestCameraPermission();
        if (status !== "granted") {
            Alert.alert("Storage Permission Required", "Please grant storage permission to download the image.");
            return;
        }

        const fileUri = `${FileSystem.DocumentDirectoryPath}/${filename}`; // Specify file path in document directory

        try {
            const response = await fetch(uri);
            if (!response.ok) {
                throw new Error("Failed to download file");
            }

            await FileSystem.downloadFile({
                fromUrl: uri,
                toFile: fileUri,
                headers: {},
                begin: (res) => {
                    console.log('Download started:', res);
                },
                progress: (progress) => {
                    console.log('Download progress:', progress);
                }
            });

            Alert.alert("Download Successful!", `File saved to: ${fileUri}`);
        } catch (error) {
            Alert.alert("Download Error", error.message);
        }
    }

    const renderItem = ({ item, index }) => {
        const requestdsdays = requestDays?.data?.[item?.timeOffRequest?.id] ?? null;
        const handleApprove = async () => {
            setIsApproving(true);
            try {
                await handleTransactionTimeOff(item?.timeOffRequest.id, "Approved");
                refetch();
            } catch (error) {
                console.error("Error occurred while approving:", error);
            } finally {
                setIsApproving(false);
            }
        };

        const handleDecline = async () => {
            setIsDeclining(true);
            try {
                await handleTransactionTimeOff(item?.timeOffRequest.id, "Declined");
                refetch();
            } catch (error) {
                console.error("Error occurred while declining:", error);
            } finally {
                setIsDeclining(false);
            }
        };
        return (
            <View style={[{ marginBottom: "5%" }, styles.container]}>
                <View style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
                    <Text style={[styles.typeStyle]}> {getType(item)}</Text>
                </View>
                <View
                    style={{
                        display: "flex",
                        marginTop: 5,
                        flexDirection: "row",
                        alignItems: "center",
                    }}>
                    <Text style={styles.dateText}>{`${getDateFormat(item?.timeOffRequest?.startDate)} ${item?.timeOffRequest?.endDate !== item?.timeOffRequest?.startDate
                        ? ` ${t<string>("attendance.to")}` + getDateFormat(item?.timeOffRequest?.endDate)
                        : ""
                        }`}</Text>
                </View>

                <View style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
                    {isArabic ? (
                        <>
                            <Text style={{ fontSize: 14, fontWeight: "400", marginBottom: 10, color: "#000" }}>
                                {item?.timeOffRequest?.employee?.firstName} {item?.timeOffRequest?.employee?.familyName}
                            </Text>
                            <Text style={{ fontSize: 14, fontWeight: "500", marginBottom: 10, marginEnd: 5, color: "#000" }}>
                                {t<string>("attendance.Requestedfrom")} :
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text style={{ fontSize: 14, fontWeight: "500", marginBottom: 10, marginEnd: 5, color: "#000" }}>
                                {t<string>("attendance.Requestedfrom")} :
                            </Text>
                            <Text style={{ fontSize: 14, fontWeight: "400", marginBottom: 10, color: "#000" }}>
                                {item?.timeOffRequest?.employee?.firstName} {item?.timeOffRequest?.employee?.familyName}
                            </Text>
                        </>
                    )}
                </View>
                <View style={{ display: "flex", flexDirection: "row", alignItems: "center", marginEnd: 5 }}>
                    {isArabic ? (
                        <>
                            <Text style={{ fontSize: 14, fontWeight: "400", marginBottom: 10, color: "#000" }}>
                                {requestdsdays ? requestdsdays?.requestedHalfDays / 2 : ""}
                            </Text>
                            <Text style={[styles.dateText]}>{t<string>("attendance.totaldays")} : </Text>
                        </>
                    ) : (
                        <>
                            <Text style={[styles.dateText]}>{t<string>("attendance.totaldays")} : </Text>
                            <Text style={{ fontSize: 14, fontWeight: "400", marginBottom: 10, color: "#000" }}>
                                {requestdsdays ? requestdsdays?.requestedHalfDays / 2 : ""}
                            </Text>
                        </>
                    )}
                </View>
                <View style={{ width: "100%", height: 1, backgroundColor: "#E7E7E7" }}></View>
                <View style={{ paddingVertical: "2%", flexDirection: "row", alignItems: "center", marginEnd: 5 }}>
                    {isArabic ? (
                        <>
                            <Text style={{ marginStart: 5, color: "#000" }}>{item?.timeOffRequest?.note}</Text>
                            <Text style={{ fontWeight: "600", color: "#000" }}>{t<string>("attendance.note")} :</Text>
                        </>
                    ) : (
                        <>
                            <Text style={{ fontWeight: "600", color: "#000" }}>{t<string>("attendance.note")} :</Text>
                            <Text style={{ marginStart: 5, color: "#000" }}>{item?.timeOffRequest?.note}</Text>
                        </>
                    )}
                </View>
                <View style={{ width: "100%", height: 1, backgroundColor: "#E7E7E7" }}></View>
                {/* <TouchableOpacity style={{ paddingVertical: "2%" }} onPress={handlePress}>
                    <Text>{t<string>("attendance.downloadfile")}</Text>
                </TouchableOpacity>
                <Text style={{ paddingVertical: "2%" }}>Document</Text> */}
                <View style={{ width: "100%", height: 1, backgroundColor: "#E7E7E7" }}></View>
                <View
                    style={{
                        paddingTop: "5%",
                        flexDirection: "row",
                        alignItems: "center",
                        alignSelf: "center",
                        paddingBottom: "2%",
                    }}>
                    <TouchableOpacity
                        onPress={() => {
                            handleApprove();
                        }}
                        disabled={isApproving}
                        style={{
                            backgroundColor: "#fff",
                            padding: 10,
                            borderRadius: 12,
                            borderStyle: "solid",
                            borderWidth: 1,
                            borderColor: "#4ab74b",
                            marginEnd: 8,
                        }}>
                        <Text style={{ color: "#4ab74b" }}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => {
                            handleDecline();
                        }}
                        disabled={isDeclining}
                        style={{
                            backgroundColor: "#fff",
                            padding: 10,
                            borderRadius: 12,
                            borderStyle: "solid",
                            borderWidth: 1,
                            borderColor: "#f7685b",
                            marginStart: 8,
                        }}>
                        <Text style={{ color: "#f7685b" }}>Decline</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <>
            <View style={{ height: "100%" }}>
                {!isFetching && isSuccess && data.length === 0 && (
                    <View style={{ alignSelf: "center", marginTop: "10%" }}>
                        <Text>No Requests</Text>
                    </View>
                )}
                {isFetching && (
                    <ActivityIndicator color="#00ff00" size="small" style={{ alignSelf: "center", margin: "auto" }} />
                )}
                {!isFetching && isSuccess && data.length !== 0 && (
                    <FlatList
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                        contentContainerStyle={{
                            width: "100%",
                            marginTop: "5%",
                        }}
                        data={data}
                        showsVerticalScrollIndicator={false}
                        renderItem={renderItem}
                    />
                )}
            </View>
        </>
    );
}
