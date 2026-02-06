import {FileUploadType} from '../components/upload/DocumentUploadModal';
import {useAuthState} from '../context/AuthContext';
import {getFileInfo} from '../services/TaskService';
import {useUploadDocument} from '../services/UploadService';
import {useEffect, useState} from 'react';
import {Platform} from 'react-native';
import {check, PERMISSIONS, request} from 'react-native-permissions';

interface Props {
  fileToUpload?: any;
}

export function useTaskFileUpload({fileToUpload}: Props) {
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [fileUploadName, setFileUploadName] = useState<string | null>(null);
  const [fileToUploadList, setFileToUploadList] = useState<any>();
  const [fileInfo, setFileInfo] = useState(null);

  const {authToken} = useAuthState();

  const {
    isLoading: isFileUploading,
    mutateAsync: uploadAsync,
    error: uploadError,
  } = useUploadDocument();

  const checkPermissions = async () => {
    const cameraPermission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.CAMERA
        : PERMISSIONS.ANDROID.CAMERA;
    const photoPermission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.PHOTO_LIBRARY
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

    try {
      const cameraResult = await check(cameraPermission);
      const photoResult = await check(photoPermission);

      if (cameraResult === 'granted' && photoResult === 'granted') {
        setPermissionsGranted(true);
      } else {
        const [cameraStatus, photoStatus] = await Promise.all([
          request(cameraPermission),
          request(photoPermission),
        ]);

        setPermissionsGranted(
          cameraStatus === 'granted' && photoStatus === 'granted',
        );
      }
    } catch (error) {
      console.error('Error checking permissions:', error);
      setPermissionsGranted(false);
    }
  };

  useEffect(() => {
    checkPermissions();
  }, []);

  useEffect(() => {
    const uploadDocRequest = async () => {
      if (!fileToUpload) return;

      try {
        console.log(fileToUpload, 'file to upload');

        const res: any = await uploadAsync(fileToUpload);

        setFileUploadName(fileToUpload.name || '');

        const newUpload = {
          storeId: res?.link.substring(10),
          uploaded: new Date().toISOString(),
        };

        const fileInfoRes = await getFileInfo(newUpload.storeId, authToken);
        console.log(fileInfoRes, 'file info res');

        setFileToUploadList(newUpload);
        setFileInfo(fileInfoRes);
      } catch (err) {
        console.log(err);
      }
    };

    uploadDocRequest();
  }, [fileToUpload]);

  return {
    permissionsGranted,
    fileUploadName,
    fileToUploadList,
    fileInfo,
    isFileUploading,
    setFileInfo,
  };
}
