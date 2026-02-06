import { pick, keepLocalCopy } from "@react-native-documents/picker";
import * as RNFS from "react-native-fs";
import { launchImageLibrary, launchCamera } from "react-native-image-picker";
import { t } from "i18next";
import { Alert, Modal, StyleSheet, Text, View, Platform } from "react-native";
import CustomButton from "../buttons/CustomButton";

export type FileUploadType = {
    name: string;
    size: number;
    uri: string;
    type: string;
};

type Props = {
    setIsModalOpen: (isOpen: boolean) => void;
    uploadDoc: (fileToUpload: FileUploadType) => void;
    isOpen: boolean;
};

export function DocumentUploadModal({ setIsModalOpen, uploadDoc, isOpen }: Props) {


    const getFileInfo = async (fileURI: string) => {
        try {
            const fileInfo = await RNFS.stat(fileURI);
            return {
                size: fileInfo.size,
                exists: true,  // RNFS.stat() only succeeds if file exists
                isFile: fileInfo.isFile(),
                isDirectory: fileInfo.isDirectory(),
                modificationTime: fileInfo.mtime,
                accessTime: fileInfo.mtime,  // Using mtime as fallback for access time
                creationTime: Platform.OS === 'ios' ? fileInfo.ctime : undefined,
                path: fileInfo.path
            };
        } catch (error) {
            console.error('Error getting file info:', error);
            return null;
        }
    };

    const closeIosFileModal = () => {
        setIsModalOpen(false);
    };

    const openDocumentPicker = async () => {
        try {
            const response = await pick({
                type: [
                    "image/*",
                    "application/pdf",
                    "application/msword",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ],
                allowMultiSelection: false,
            });

            console.log("Document Picker Response: ", response);

            if (response.length > 0) {
                const file = response[0];

                // Keep local copy if needed
                const localCopy = await keepLocalCopy({
                    files: [{
                        uri: file.uri,
                        fileName: file.name ?? 'document'
                    }],
                    destination: 'cachesDirectory'
                });

                const { name, size, uri, type } = localCopy[0] || file;
                if (!name || !uri || !type) {
                    Alert.alert(t("error"), t("invalid_file"));
                    return;
                }
                const fileToUpload: FileUploadType = {
                    name: name as string,
                    size: size || 0,
                    uri,
                    type,
                };
                if (size / 1024 / 1024 <= 20) {
                    uploadDoc(fileToUpload);
                } else {
                    Alert.alert(t("alert"), t("error_upload"), [{ text: t("ok"), onPress: () => {} }]);
                }
                closeIosFileModal();
            } else {
                console.log("Document Picker Cancelled or Error");
            }
        } catch (error) {
            console.error("Document Picker Error: ", error);
        }
    };

    const openImagePicker = async () => {
        try {
            const result = await launchImageLibrary({
                mediaType: "photo",
                quality: 1,
                includeBase64: false
            });

            if (result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                if (!asset.uri) {
                    Alert.alert(t("error"), t("error_reading_file"));
                    return;
                }
                const fileInfo = await getFileInfo(asset.uri);
                if (!fileInfo) {
                    Alert.alert(t("error"), t("error_reading_file"));
                    return;
                }
                const filename = asset.uri.substring(asset.uri.lastIndexOf("/") + 1);
                const fileToUpload: FileUploadType = {
                    name: filename,
                    size: fileInfo.size,
                    uri: asset.uri,
                    type: asset.type || "image/jpeg",
                };
                if (fileToUpload.size / 1024 / 1024 <= 20) {
                    uploadDoc(fileToUpload);
                } else {
                    Alert.alert(t("alert"), t("error_upload"), [{ text: t("ok"), onPress: () => {} }]);
                }
                closeIosFileModal();
            }
        } catch (error) {
            console.error("Image Picker Error: ", error);
        }
    };

    async function takeAndUploadPhotoAsync() {


        const result = await launchCamera({
            mediaType: "photo",
            quality: 1,
            includeBase64: false
        });

        if (result && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            if (!asset || !asset.uri) {
                Alert.alert(t("error"), t("error_reading_file"));
                return;
            }
            const filename = asset.uri.split("/").pop();
            const fileToUpload: FileUploadType = {
                name: filename || "image.jpg",
                size: asset.fileSize || 0,
                uri: asset.uri,
                type: asset.type || "image/jpeg",
            };

            uploadDoc(fileToUpload);
            closeIosFileModal();
        }
    }

    return (
        <>
            <Modal
                animationType="slide"
                transparent={true}
                visible={isOpen}
                onRequestClose={() => {
                    setIsModalOpen(false);
                }}>
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text
                            style={{
                                color: "black",
                                fontWeight: "700",
                                fontFamily: "poppins-reg",
                                fontSize: 16,
                                marginBottom: 5,
                            }}>
                            {t<string>("docs.choose_type")}
                        </Text>
                        <CustomButton
                            title={t<string>("docs.image")}
                            onPress={() => {
                                openImagePicker();
                            }}
                            style={{ marginBottom: 5 }}
                        />
                        <CustomButton
                            title={t<string>("docs.document")}
                            onPress={() => openDocumentPicker()}
                            style={{ marginBottom: 5 }}
                        />
                        <CustomButton
                            title={t<string>("docs.picture")}
                            onPress={() => {
                                takeAndUploadPhotoAsync();
                            }}
                            style={{ marginBottom: 5 }}
                        />
                        <CustomButton
                            title={t<string>("close")}
                            onPress={() => setIsModalOpen(false)}
                            style={{ backgroundColor: "red" }}
                        />
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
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
});
