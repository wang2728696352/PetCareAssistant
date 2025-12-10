import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';

const KnowledgeDetailScreen = ({ route }) => {
  const { item } = route.params;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.category}>分类：{item.category}</Text>
      <Image source={item.image} style={styles.image} resizeMode="cover" />
      <Text style={styles.content}>{item.content}</Text>
      {item.tags?.length ? (
        <View style={styles.tagsRow}>
          {item.tags.map((tag) => (
            <Text key={tag} style={styles.tag}>#{tag}</Text>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#323C47',
  },
  category: {
    fontSize: 16,
    color: '#4A90E2',
    marginBottom: 18,
  },
  image: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 18,
    backgroundColor: '#EEE',
  },
  content: {
    fontSize: 16,
    color: '#222',
    lineHeight: 24,
    marginBottom: 20,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  tag: {
    backgroundColor: '#F5F5F5',
    color: '#4A90E2',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 13,
    marginRight: 8,
    marginBottom: 6,
  },
});

export default KnowledgeDetailScreen;
