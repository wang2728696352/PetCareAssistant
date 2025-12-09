import React, { useState, useEffect } from 'react';
import { Modal, StyleSheet, View, Platform } from 'react-native';
import { Card, Title, Paragraph, Button, useTheme } from 'react-native-paper';
import NotificationService from '../services/NotificationService';

const PermissionRequestModal = ({ visible, onDismiss, onPermissionGranted }) => {
  const theme = useTheme();
  const [isRequesting, setIsRequesting] = useState(false);

  const handleRequestPermission = async () => {
    setIsRequesting(true);
    try {
      const granted = await NotificationService.requestPermission();
      if (granted) {
        onPermissionGranted?.();
      }
      onDismiss();
    } catch (error) {
      console.error('请求权限失败:', error);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleDismiss = () => {
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleDismiss}
    >
      <View style={styles.overlay}>
        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Title style={[styles.title, { color: theme.colors.onSurface }]}>
              🔔 启用通知提醒
            </Title>
            <Paragraph style={[styles.paragraph, { color: theme.colors.onSurface }]}>
              为了及时提醒您宠物的医疗事项，我们需要您的通知权限。
            </Paragraph>
            <Paragraph style={[styles.paragraph, { color: theme.colors.onSurface }]}>
              您将收到以下提醒：
            </Paragraph>
            <View style={styles.bulletList}>
              <Paragraph style={[styles.bullet, { color: theme.colors.onSurface }]}>
                • 疫苗接种提醒
              </Paragraph>
              <Paragraph style={[styles.bullet, { color: theme.colors.onSurface }]}>
                • 医疗检查提醒
              </Paragraph>
              <Paragraph style={[styles.bullet, { color: theme.colors.onSurface }]}>
                • 其他医疗事项提醒
              </Paragraph>
            </View>
            {Platform.OS === 'ios' && (
              <Paragraph style={[styles.note, { color: theme.colors.onSurface }]}>
                注意：如果权限被拒绝，您可以在系统设置中手动启用。
              </Paragraph>
            )}
          </Card.Content>
          <Card.Actions style={styles.actions}>
            <Button
              mode="outlined"
              onPress={handleDismiss}
              disabled={isRequesting}
              style={styles.button}
            >
              稍后
            </Button>
            <Button
              mode="contained"
              onPress={handleRequestPermission}
              loading={isRequesting}
              disabled={isRequesting}
              style={styles.button}
            >
              启用通知
            </Button>
          </Card.Actions>
        </Card>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  bulletList: {
    marginLeft: 16,
    marginTop: 8,
    marginBottom: 8,
  },
  bullet: {
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 4,
  },
  note: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 8,
    opacity: 0.7,
  },
  actions: {
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  button: {
    marginLeft: 8,
  },
});

export default PermissionRequestModal;

