import React from 'react';
import {useEffect, useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();

const calculateReadTime= (body= '') =>{
  const kelimeSayisi = body.trim().split(/\s+/).filter(Boolean).length;
  //???
  return Math.max(1, Math.ceil(kelimeSayisi /4));
}

function TitleScreen({navigation, route}) {
  const [posts, setPosts]= useState([]);
  const [searchText, setSearchText]= useState('');
  const [loading, setLoading]= useState(true);
  const activeTag= route.params?.tag || 'love';

  useEffect(()=>{
    navigation.setOptions({
      title: activeTag === 'love' ? 'Love temalı bloglar' : `${activeTag} temalı bloglar`,
    });
    setLoading(true);
    fetch(`https://dummyjson.com/posts/tag/${encodeURIComponent(activeTag)}`).then((response)=>response.json()).then((data)=> setPosts(data.posts||[])).catch((error)=> console.error('API hatası: ', error)).finally(()=> setLoading(false));
  }, [activeTag, navigation]);

  const filteredPosts= posts.filter((item) => item.title.toLowerCase().includes(searchText.trim().toLowerCase()));

  return (
    <View style={styles.container}>
      <TextInput style={styles.arama} value={searchText} onChangeText={setSearchText} placeholder="Ara"/>
      {loading?(
        <View><ActivityIndicator/></View>
      ):(

      <FlatList data={filteredPosts} keyExtractor={(item) => item.id.toString()} contentContainerStyle={styles.liste} renderItem={({item})=> {
        const likes= item.reactions?.likes ?? 0;
        const views= item.views ?? 0;
        const likeRate= views > 0 ? ((likes/views)*100).toFixed(1):'-';
        const readTime= calculateReadTime(item.body);

        return(
          <TouchableOpacity style={styles.aaa} onPress={()=> navigation.push('Detay', {post:item})}>
            <Text style={styles.text}>{item.title}</Text>
            <Text style={styles.bbb}>Görüntülenme: {views}     |     Beğeni: {likes}     |     Beğeni Oranı: %{likeRate}     |     Tahmini Okuma Süresi: {readTime} dk</Text>
          </TouchableOpacity>
          );
      }} ListEmptyComponent={<Text>Bulunamadı</Text>}/>
      )}
    </View>
  );
}

function DetailScreen({route, navigation}) {
  const {post}= route.params;
  const likes= post.reactions?.likes ?? 0;
  const dislikes= post.reactions?.dislikes ?? 0;
  const readTime= calculateReadTime(post.body);

  return(
    <ScrollView>
    <Text>{post.title}</Text>
    <Text>Okuma süresi: {readTime} dk</Text>
    <Text>Beğeni: {likes} | Beğenememe: {dislikes} | Görüntülenme Sayısı: {post.views ?? 0}</Text>

    <View>{(post.tags|| []).map((tag) => (<TouchableOpacity key={tag} onPress={()=>navigation.push('Baslik',{tag})}><Text>#{tag}</Text></TouchableOpacity>))}</View>
    <Text>{post.body}</Text>
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
        <StatusBar style="auto" />
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="Baslik" component={TitleScreen} options={{title: 'Love temalı bloglar'}}/>
            <Stack.Screen name="Detay" component={DetailScreen} options={{title: 'Detaylar'}}/>
          </Stack.Navigator>
        </NavigationContainer>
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
