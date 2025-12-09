# 通知系统安装和配置指南

本文档详细说明如何为宠物医疗管理应用配置和使用通知系统。

## 📋 目录

1. [依赖安装](#依赖安装)
2. [iOS 配置](#ios-配置)
3. [Android 配置](#android-配置)
4. [功能说明](#功能说明)
5. [测试指南](#测试指南)
6. [故障排除](#故障排除)

---

## 📦 依赖安装

### 1. 安装必要的依赖包

项目已经包含了以下依赖，如果缺失，请运行：

```bash
npm install expo-notifications expo-device
# 或
yarn add expo-notifications expo-device
```

### 2. 验证依赖

确保 `package.json` 中包含：

```json
{
  "dependencies": {
    "expo-notifications": "~0.32.13",
    "expo-device": "~7.0.9"
  }
}
```

---

## 🍎 iOS 配置

### 1. 更新 app.json

确保 `app.json` 中包含通知配置（已自动配置）：

```json
{
  "expo": {
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#2E7D32",
          "sounds": ["./assets/notification-sound.wav"],
          "mode": "production"
        }
      ]
    ],
    "notification": {
      "icon": "./assets/notification-icon.png",
      "color": "#2E7D32",
      "iosDisplayInForeground": true
    },
    "ios": {
      "supportsTablet": true,
      "infoPlist": {
        "UIBackgroundModes": ["remote-notification"]
      }
    }
  }
}
```

### 2. 创建通知图标（可选）

在 `assets` 目录下创建 `notification-icon.png`（40x40 像素，PNG 格式）。

### 3. 创建通知声音（可选）

在 `assets` 目录下创建 `notification-sound.wav`（推荐使用 WAV 格式，不超过 30 秒）。

### 4. 构建原生项目

```bash
# 预构建（首次运行）
npx expo prebuild

# 或使用 EAS Build
eas build --platform ios
```

### 5. 权限说明

- iOS 会在首次请求时自动弹出权限对话框
- 如果用户拒绝，可以在 **设置 > 应用名称 > 通知** 中手动启用
- 应用需要在前台显示通知时，确保 `iosDisplayInForeground: true`

---

## 🤖 Android 配置

### 1. 更新 app.json

确保 `app.json` 中包含 Android 通知配置（已自动配置）：

```json
{
  "expo": {
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "edgeToEdgeEnabled": true,
      "permissions": [
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE"
      ]
    },
    "notification": {
      "androidMode": "default",
      "androidCollapsedTitle": "#{unread_notifications} 个新提醒"
    }
  }
}
```

### 2. 通知渠道

应用会自动创建以下通知渠道：

- **默认渠道**：用于一般通知
- **医疗提醒渠道**：用于医疗记录提醒（高优先级）

### 3. 权限说明

- Android 6.0+ 会自动请求通知权限
- Android 13+ 需要明确请求通知权限（已自动处理）
- 应用会在首次启动时请求权限

### 4. 构建原生项目

```bash
# 预构建（首次运行）
npx expo prebuild

# 或使用 EAS Build
eas build --platform android
```

---

## ⚙️ 功能说明

### 1. 通知调度

- **自动调度**：当添加或更新医疗记录时，如果设置了 `nextReminder`，会自动调度通知
- **提前提醒**：通知会在提醒日期前一天上午 9:00 触发
- **自动取消**：删除记录或宠物时，相关通知会自动取消

### 2. 通知内容

通知包含以下信息：
- **标题**：🐾 医疗提醒
- **内容**：`{宠物名称} 的 {记录类型}：{描述} 即将到期`
- **数据**：包含 `recordId`、`petId`、`reminderDate` 等信息

### 3. 通知点击

点击通知会：
1. 打开应用
2. 自动导航到对应的医疗记录详情页
3. 如果记录不存在，则导航到宠物详情页

### 4. 权限管理

- 首次启动时显示权限请求弹窗
- 可以在设置中手动管理通知权限
- 应用会检查权限状态并相应调整功能

---

## 🧪 测试指南

### 1. 开发环境测试

#### 使用 Expo Go（有限支持）

```bash
# 启动开发服务器
npm start

# 在 Expo Go 中打开
# 注意：Expo Go 对通知的支持有限，建议使用开发构建
```

#### 使用开发构建（推荐）

```bash
# 创建开发构建
eas build --profile development --platform ios
eas build --profile development --platform android

# 安装到设备后测试
```

### 2. 测试通知调度

1. **添加测试记录**：
   - 打开应用
   - 添加一个医疗记录
   - 设置 `nextReminder` 为未来日期（例如：明天）

2. **验证通知**：
   ```javascript
   // 在开发工具中检查已调度的通知
   import NotificationService from './src/services/NotificationService';
   const notifications = await NotificationService.getAllScheduledNotifications();
   console.log(notifications);
   ```

3. **测试通知触发**：
   - 将设备的系统时间调整到通知触发时间
   - 或设置一个很近的测试时间（例如：1 分钟后）

### 3. 测试通知点击

1. 等待通知触发
2. 点击通知
3. 验证应用是否正确导航到记录详情页

### 4. 测试权限流程

1. **首次启动**：
   - 卸载应用
   - 重新安装
   - 验证权限请求弹窗是否显示

2. **权限拒绝**：
   - 拒绝通知权限
   - 验证应用是否正常处理（不崩溃）
   - 验证是否可以稍后重新请求权限

---

## 🔧 故障排除

### 问题 1：通知不显示

**可能原因**：
- 权限未授予
- 设备处于勿扰模式
- 通知渠道被禁用（Android）

**解决方案**：
1. 检查权限状态：
   ```javascript
   const hasPermission = await NotificationService.checkPermission();
   console.log('权限状态:', hasPermission);
   ```

2. 检查设备设置：
   - iOS：设置 > 应用名称 > 通知
   - Android：设置 > 应用 > 通知

3. 检查通知渠道（Android）：
   - 设置 > 应用 > 通知 > 通知渠道

### 问题 2：通知点击不导航

**可能原因**：
- 导航引用未正确设置
- 记录数据不存在

**解决方案**：
1. 检查 App.js 中的导航引用
2. 验证通知数据格式
3. 检查控制台错误日志

### 问题 3：通知在模拟器上不工作

**说明**：
- iOS 模拟器不支持推送通知
- Android 模拟器支持有限

**解决方案**：
- 使用真实设备进行测试
- 或使用开发构建在真实设备上测试

### 问题 4：通知时间不准确

**可能原因**：
- 时区问题
- 设备时间设置不正确

**解决方案**：
1. 确保设备时间正确
2. 检查时区设置
3. 验证日期解析逻辑

### 问题 5：构建错误

**可能原因**：
- 缺少原生配置
- 依赖版本不兼容

**解决方案**：
1. 运行 `npx expo prebuild --clean`
2. 检查 `app.json` 配置
3. 更新依赖到最新兼容版本

---

## 📝 代码结构

```
src/
├── services/
│   └── NotificationService.js    # 通知服务核心逻辑
├── components/
│   └── PermissionRequestModal.js # 权限请求弹窗
├── context/
│   └── PetContext.js             # 已集成通知功能
└── ...

App.js                              # 通知初始化和导航处理
app.json                            # 通知配置
```

---

## 🔐 安全注意事项

1. **数据隐私**：
   - 通知数据存储在本地
   - 不包含敏感医疗信息
   - 仅包含必要的标识符

2. **权限管理**：
   - 仅在需要时请求权限
   - 提供清晰的权限说明
   - 允许用户稍后启用

3. **通知内容**：
   - 避免在通知中显示敏感信息
   - 使用通用描述而非详细医疗数据

---

## 📚 相关文档

- [Expo Notifications 文档](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [React Navigation 深度链接](https://reactnavigation.org/docs/deep-linking/)
- [iOS 通知最佳实践](https://developer.apple.com/notifications/)
- [Android 通知渠道](https://developer.android.com/training/notify-user/channels)

---

## ✅ 检查清单

在发布前，请确保：

- [ ] 所有依赖已安装
- [ ] iOS 配置已完成
- [ ] Android 配置已完成
- [ ] 通知图标已添加（可选）
- [ ] 通知声音已添加（可选）
- [ ] 在真实设备上测试通过
- [ ] 权限流程测试通过
- [ ] 通知点击导航测试通过
- [ ] 错误处理已实现
- [ ] 用户文档已更新

---

## 🆘 获取帮助

如果遇到问题：

1. 检查本文档的故障排除部分
2. 查看 Expo 官方文档
3. 检查 GitHub Issues
4. 联系开发团队

---

**最后更新**：2024年

