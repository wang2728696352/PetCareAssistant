import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 配置通知行为
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// 存储通知ID的键
const NOTIFICATION_IDS_KEY = '@petcare_notification_ids';

class NotificationService {
  /**
   * 初始化通知服务
   * 请求权限并注册通知处理器
   */
  async initialize() {
    try {
      // 检查设备是否支持通知
      if (!Device.isDevice) {
        console.warn('通知功能仅在真实设备上可用');
        return false;
      }

      // 请求通知权限
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('通知权限未授予');
        return false;
      }

      // Android 需要创建通知渠道
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: '默认',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#2E7D32',
        });

        await Notifications.setNotificationChannelAsync('medical-reminders', {
          name: '医疗提醒',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#2E7D32',
          sound: 'default',
        });
      }

      return true;
    } catch (error) {
      console.error('初始化通知服务失败:', error);
      return false;
    }
  }

  /**
   * 检查通知权限状态
   */
  async checkPermission() {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('检查通知权限失败:', error);
      return false;
    }
  }

  /**
   * 请求通知权限
   */
  async requestPermission() {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('请求通知权限失败:', error);
      return false;
    }
  }

  /**
   * 为医疗记录调度通知
   * @param {Object} record - 医疗记录对象
   * @param {string} record.id - 记录ID
   * @param {string} record.nextReminder - 提醒日期 (YYYY-MM-DD)
   * @param {string} record.type - 记录类型
   * @param {string} record.description - 描述
   * @param {string} record.petId - 宠物ID
   * @param {string} petName - 宠物名称
   */
  async scheduleReminder(record, petName) {
    try {
      if (!record.nextReminder) {
        console.warn('记录没有设置提醒日期');
        return null;
      }

      // 解析提醒日期
      const reminderDate = new Date(record.nextReminder);
      const now = new Date();

      // 如果提醒日期已过期，不创建通知
      if (reminderDate <= now) {
        console.warn('提醒日期已过期，跳过通知');
        return null;
      }

      // 计算触发时间（提前一天提醒）
      const triggerDate = new Date(reminderDate);
      triggerDate.setDate(triggerDate.getDate() - 1);
      triggerDate.setHours(9, 0, 0, 0); // 设置为上午9点

      // 如果提前一天的日期也过期了，使用提醒日期当天
      if (triggerDate <= now) {
        triggerDate.setTime(reminderDate.getTime());
        triggerDate.setHours(9, 0, 0, 0);
      }

      // 创建通知ID（使用记录ID确保唯一性）
      const notificationId = `reminder_${record.petId}_${record.id}`;

      // 取消可能存在的旧通知
      await this.cancelReminder(record.id, record.petId);

      // 调度通知
      const notificationIdentifier = await Notifications.scheduleNotificationAsync({
        content: {
          title: '🐾 医疗提醒',
          body: `${petName} 的 ${record.type}：${record.description} 即将到期`,
          data: {
            type: 'medical_reminder',
            recordId: record.id,
            petId: record.petId,
            reminderDate: record.nextReminder,
          },
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: triggerDate,
        identifier: notificationId,
      });

      // 保存通知ID到存储
      await this.saveNotificationId(record.id, record.petId, notificationIdentifier);

      console.log(`已调度通知: ${notificationIdentifier} 于 ${triggerDate.toLocaleString()}`);
      return notificationIdentifier;
    } catch (error) {
      console.error('调度通知失败:', error);
      return null;
    }
  }

  /**
   * 取消医疗记录的提醒通知
   * @param {string} recordId - 记录ID
   * @param {string} petId - 宠物ID
   */
  async cancelReminder(recordId, petId) {
    try {
      const notificationId = `reminder_${petId}_${recordId}`;
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      await this.removeNotificationId(recordId, petId);
      console.log(`已取消通知: ${notificationId}`);
    } catch (error) {
      console.error('取消通知失败:', error);
    }
  }

  /**
   * 为所有医疗记录调度通知
   * @param {Array} pets - 宠物列表
   */
  async scheduleAllReminders(pets) {
    try {
      const hasPermission = await this.checkPermission();
      if (!hasPermission) {
        console.warn('没有通知权限，跳过调度');
        return;
      }

      // 取消所有现有通知
      await this.cancelAllReminders();

      // 为每个宠物的每个医疗记录调度通知
      for (const pet of pets) {
        if (pet.medicalRecords && pet.medicalRecords.length > 0) {
          for (const record of pet.medicalRecords) {
            if (record.nextReminder) {
              await this.scheduleReminder(
                { ...record, petId: pet.id },
                pet.name
              );
            }
          }
        }
      }

      console.log('所有提醒通知已调度');
    } catch (error) {
      console.error('调度所有提醒失败:', error);
    }
  }

  /**
   * 取消所有提醒通知
   */
  async cancelAllReminders() {
    try {
      const allNotifications = await Notifications.getAllScheduledNotificationsAsync();
      const reminderNotifications = allNotifications.filter(
        (notification) => notification.identifier.startsWith('reminder_')
      );

      for (const notification of reminderNotifications) {
        await Notifications.cancelScheduledNotificationAsync(notification.identifier);
      }

      // 清空存储的通知ID
      await AsyncStorage.removeItem(NOTIFICATION_IDS_KEY);
      console.log('所有提醒通知已取消');
    } catch (error) {
      console.error('取消所有通知失败:', error);
    }
  }

  /**
   * 保存通知ID到本地存储
   */
  async saveNotificationId(recordId, petId, notificationId) {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
      const notificationIds = stored ? JSON.parse(stored) : {};
      const key = `${petId}_${recordId}`;
      notificationIds[key] = notificationId;
      await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(notificationIds));
    } catch (error) {
      console.error('保存通知ID失败:', error);
    }
  }

  /**
   * 从本地存储移除通知ID
   */
  async removeNotificationId(recordId, petId) {
    try {
      const stored = await AsyncStorage.getItem(NOTIFICATION_IDS_KEY);
      if (stored) {
        const notificationIds = JSON.parse(stored);
        const key = `${petId}_${recordId}`;
        delete notificationIds[key];
        await AsyncStorage.setItem(NOTIFICATION_IDS_KEY, JSON.stringify(notificationIds));
      }
    } catch (error) {
      console.error('移除通知ID失败:', error);
    }
  }

  /**
   * 获取所有已调度的通知
   */
  async getAllScheduledNotifications() {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('获取已调度通知失败:', error);
      return [];
    }
  }

  /**
   * 设置通知点击处理器
   * @param {Function} handler - 处理函数，接收通知响应对象
   */
  setNotificationResponseHandler(handler) {
    Notifications.addNotificationResponseReceivedListener(handler);
  }

  /**
   * 移除通知点击处理器
   */
  removeNotificationResponseHandler(listener) {
    Notifications.removeNotificationSubscription(listener);
  }
}

// 导出单例
export default new NotificationService();

