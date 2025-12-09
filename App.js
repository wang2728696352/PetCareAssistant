import React, { useEffect, useRef, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { PetProvider, usePets } from './src/context/PetContext';
import AppNavigator from './src/navigation/AppNavigator';
import NotificationService from './src/services/NotificationService';
import PermissionRequestModal from './src/components/PermissionRequestModal';

// 内部组件，用于处理通知导航（需要访问 PetContext）
const NotificationHandler = ({ navigationRef }) => {
  const { pets } = usePets();
  const responseListener = useRef(null);

  useEffect(() => {
    // 设置通知点击处理器
    responseListener.current = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;
        
        if (data.type === 'medical_reminder' && navigationRef.current && pets) {
          // 查找对应的宠物和记录
          const pet = pets.find(p => p.id === data.petId);
          if (pet) {
            const record = pet.medicalRecords?.find(r => r.id === data.recordId);
            if (record) {
              // 导航到医疗记录详情页
              navigationRef.current.navigate('MedicalRecordDetail', {
                record: record,
                petName: pet.name,
                petId: pet.id,
              });
            } else {
              // 如果找不到记录，导航到宠物详情页
              navigationRef.current.navigate('PetDetail', {
                pet: pet,
              });
            }
          }
        }
      }
    );

    // 清理监听器
    return () => {
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, [pets, navigationRef]);

  return null;
};

function AppContent() {
  const navigationRef = useRef(null);
  const [showPermissionModal, setShowPermissionModal] = useState(false);

  useEffect(() => {
    // 初始化通知服务
    const initializeNotifications = async () => {
      const hasPermission = await NotificationService.checkPermission();
      
      if (!hasPermission) {
        // 延迟显示权限请求弹窗，让应用先加载
        setTimeout(() => {
          setShowPermissionModal(true);
        }, 1000);
      } else {
        // 如果已有权限，初始化通知服务
        await NotificationService.initialize();
      }
    };

    initializeNotifications();
  }, []);

  const handlePermissionGranted = async () => {
    await NotificationService.initialize();
    setShowPermissionModal(false);
  };

  return (
    <>
      <NavigationContainer ref={navigationRef}>
        <AppNavigator />
      </NavigationContainer>
      <NotificationHandler navigationRef={navigationRef} />
      <PermissionRequestModal
        visible={showPermissionModal}
        onDismiss={() => setShowPermissionModal(false)}
        onPermissionGranted={handlePermissionGranted}
      />
    </>
  );
}

export default function App() {
  return (
    <PetProvider>
      <AppContent />
    </PetProvider>
  );
}
