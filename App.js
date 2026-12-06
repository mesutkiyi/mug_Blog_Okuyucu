import React from 'react';
import {useEffect, useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [posts, setPosts]= useState([]);

  useEffect(()=>{
    fetch('https://dummyjson.com/posts/tag/love').then((response)=>response.json()).then((data)=> setPosts(data.posts)).catch((error)=> console.error('API hatası: ', error));
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <FlatList data={posts} keyExtractor={(item) => item.id.toString()} contentContainerStyle={styles.liste} renderItem={({item})=>(
          <View style={styles.aaa}>
            <Text style={styles.text}>{item.title}</Text>
            <Text style={styles.bbb}>Görüntülenme: {item.views}     |     Beğeni: {item.reactions?.likes}</Text>
          </View>
        )}/>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ddd',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text:{
    fontSize:40,
    fontWeight:700,
  },
  aaa:{
    backgroundColor:'white',
    borderRadius: 20,
    padding:16,
    margin:10,
  },
  bbb:{
    fontSize:15,
    color:'red',
  }
});
