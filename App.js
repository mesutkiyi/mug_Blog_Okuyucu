import React from 'react';
import {useEffect, useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

export default function App() {
  const [posts, setPosts]= useState([]);
  const [searchText, setSearchText]= useState('');

  useEffect(()=>{
    fetch('https://dummyjson.com/posts/tag/love').then((response)=>response.json()).then((data)=> setPosts(data.posts)).catch((error)=> console.error('API hatası: ', error));
  }, []);

  const filteredPosts= posts.filter((item) => item.title.toLowerCase().includes(searchText.trim().toLowerCase()));

  const calculateReadTime= (body= '') =>{
    const kelimeSayisi = body.trim().split(/\s+/).filter(Boolean).length;
    //???
    return Math.max(1, Math.ceil(kelimeSayisi /4));

  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar style="auto" />
        <TextInput style={styles.arama} value={searchText} onChangeText={setSearchText} placeholder="Ara"/>

        <FlatList data={filteredPosts} keyExtractor={(item) => item.id.toString()} contentContainerStyle={styles.liste} renderItem={({item})=> {
          const likes= item.reactions?.likes ?? 0;
          const views= item.views ?? 0;
          const likeRate= views > 0 ? ((likes/views)*100).toFixed(1):'-';
          const readTime= calculateReadTime(item.body);
          return(
            <View style={styles.aaa}>
              <Text style={styles.text}>{item.title}</Text>
              <Text style={styles.bbb}>Görüntülenme: {views}     |     Beğeni: {likes}     |     Beğeni Oranı: %{likeRate}     |     Tahmini Okuma Süresi: {readTime} dk</Text>
            </View>
          );
        }} ListEmptyComponent={
          <Text>Bulunamadı</Text>
        }/>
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
  },
  liste:{
    padding:30,
  },
  arama:{
    backgroundColor: '#ffffff',
    margin: 10,
    padding: 10,
    borderRadius: 10,
    fontSize: 16,
  },
});
