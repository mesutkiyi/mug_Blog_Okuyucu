import React from 'react';
import {useEffect, useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const STORAGE_KEY='anahtar1234';

const calculateReadTime= (body= '') =>{
  const kelimeSayisi = body.trim().split(/\s+/).filter(Boolean).length;
  const dakika= kelimeSayisi/200;
  if(dakika<1){
    const saniye= Math.max(1, Math.round(dakika*60));
    return `${saniye} saniye`;
  }
  return `${Math.ceil(dakika)} dakika`;
}

function TitleScreen({navigation, route}) {
  const [posts, setPosts]= useState([]);
  const [searchText, setSearchText]= useState('');
  const [loading, setLoading]= useState(true);
  const activeTag= route.params?.tag || 'love';

  useEffect(()=>{
    navigation.setOptions({
      title:`${activeTag.toUpperCase()} Temalı Bloglar`,
    });
    setLoading(true);
    fetch(`https://dummyjson.com/posts/tag/${encodeURIComponent(activeTag)}`).then((response)=>response.json()).then((data)=> setPosts(data.posts||[])).catch((error)=> console.error('API hatası: ', error)).finally(()=> setLoading(false));
  }, [activeTag, navigation]);

  const filteredPosts= posts.filter((item) => item.title.toLowerCase().includes(searchText.trim().toLowerCase()));

  const goToDetail = (item)=>{
    if(navigation.push){
      navigation.push('Detay',{post: item});
    }
    else{
      navigation.navigate('Detay',{post: item});
    }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.arama} value={searchText} onChangeText={setSearchText} placeholder="Ara"/>
      {loading?(
        <View style={styles.yukleniyorSimgesi}>
          <ActivityIndicator size="large"/>
        </View>
      ):(

      <FlatList data={filteredPosts} keyExtractor={(item) => item.id.toString()} contentContainerStyle={styles.liste} renderItem={({item})=> {
        const likes= item.reactions?.likes ?? 0;
        const views= item.views ?? 0;
        const likeRate= views > 0 ? ((likes/views)*100).toFixed(1):'-';
        const readTime= calculateReadTime(item.body);

        return(
          <TouchableOpacity style={styles.aaa} onPress={()=> goToDetail(item)}>
            <Text style={styles.text}>{item.title}</Text>
            <Text style={styles.bilgi}>Görüntülenme: {views}     |     Beğeni: {likes}     |     Beğeni Oranı: %{likeRate}     |     Tahmini Okuma Süresi: {readTime}</Text>
          </TouchableOpacity>
          );
      }} ListEmptyComponent={<Text style={styles.bosKayit}>Bulunamadı</Text>}/>
      )}
    </View>
  );
}

function DetailScreen({route, navigation, savedPosts, onToggleSave}) {
  const {post}= route.params;
  const likes= post.reactions?.likes ?? 0;
  const dislikes= post.reactions?.dislikes ?? 0;
  const readTime= calculateReadTime(post.body);
  const isSaved= savedPosts.some((item)=>item.id===post.id);

  return(
    <ScrollView style={styles.detayContainer}>
    <Text style={styles.detayBaslik}>{post.title}</Text>
    <TouchableOpacity style={[styles.kaydetButonu, isSaved&&styles.kaydedildi]} onPress={()=> onToggleSave(post)}>
      <Text style={styles.kaydetMetin}>{isSaved?'Kaydedilenlerden çıkar':'Kaydet'}</Text>
    </TouchableOpacity>
    <Text style={styles.detayBilgiler}>Okuma süresi: {readTime}</Text>
    <Text style={styles.detayBilgiler}>Beğeni: {likes} | Beğenmeme: {dislikes} | Görüntülenme Sayısı: {post.views ?? 0}</Text>

    <View style={styles.etiketYeri}>{(post.tags|| []).map((tag) => (<TouchableOpacity style={styles.etiket} key={tag} onPress={()=>navigation.push('BlogListesi',{tag})}><Text style={styles.etiketMetin}>#{tag}</Text></TouchableOpacity>))}</View>
    <Text style={styles.detayMetin}>    {post.body}</Text>
    </ScrollView>
  );
}

function SavedScreen({savedPosts, navigation}) {
  return(
    <View style={styles.container}>
      <FlatList data={savedPosts} keyExtractor={(item) => item.id.toString()} contentContainerStyle={styles.liste} renderItem={({item})=> {
        const likes= item.reactions?.likes ?? 0;
        const views= item.views ?? 0;
        const likeRate= views > 0 ? ((likes/views)*100).toFixed(1):'-';
        const readTime= calculateReadTime(item.body);

        return(
          <TouchableOpacity style={styles.aaa} onPress={()=> navigation.navigate('Detay', {post:item})}>
          <Text style={styles.text}>{item.title}</Text>
          <Text style={styles.bilgi}>Görüntülenme: {views}     |     Beğeni: {likes}     |     Beğeni Oranı: %{likeRate}     |     Tahmini Okuma Süresi: {readTime}</Text>
          </TouchableOpacity>
        );
      }} ListEmptyComponent={<Text style={styles.bosKayit}>Burada hiçbir şey yok...</Text>}/>
    </View>
  );
}

function HomeScreen({savedPosts}){
  return(
    <Tab.Navigator screenOptions={({route}) => ({
      tabBarActiveTintColor: '#a79',
      tabBarInactiveTintColor: '#666',
      tabBarIcon: ({focused,color,size}) => {
        const iconName =
        route.name === 'Liste'
        ? focused ? 'book' : 'book-outline'
        : focused ? 'bookmark' : 'bookmark-outline';
        return <Ionicons name={iconName} size={size} color={color} />;
      },
      })}>
      <Tab.Screen name="Liste" component={TitleScreen} options={{title: 'Love temalı bloglar', tabBarLabel: 'Liste',}}/>
      <Tab.Screen name="Kaydedilenler" options={{title: 'Kaydedilenler', tabBarLabel: 'Kaydedilenler', tabBarBadge: savedPosts.length>0?savedPosts.length:undefined,}}>
        {(props)=> <SavedScreen {...props} savedPosts={savedPosts}/>}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  const [savedPosts, setSavedPosts]= useState([]);
  useEffect(()=>{
    AsyncStorage.getItem(STORAGE_KEY)
    .then((raw)=>{
      if(raw){
        setSavedPosts(JSON.parse(raw));
      }
    })
    .catch((err)=>console.error('Kayıt okuma hatası: ',err));
  },[]);
  const handleToggleSave=(post)=>{
    setSavedPosts((prev)=>{
      const exists=prev.some((item)=>item.id===post.id);
      const updated= exists ? prev.filter((item)=>item.id!==post.id) : [...prev, post];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch((err)=> console.error('Kayıt yazma hatası: ',err));
      return updated;
    });
  };

  return (
    <SafeAreaProvider>
        <StatusBar style="auto" />
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="AnaSayfa" options={{ headerShown: false}}>
            {(props)=> <HomeScreen {...props} savedPosts={savedPosts}/>}
            </Stack.Screen>
            <Stack.Screen name="BlogListesi" component={TitleScreen} options={{title: '... Temalı Bloglar'}}/>
            <Stack.Screen name="Detay" options={{title: 'Detaylar'}}>
            {(props)=>(<DetailScreen {...props} savedPosts={savedPosts} onToggleSave={handleToggleSave}/>)}
            </Stack.Screen>
          </Stack.Navigator>
        </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ccc',
  },
  text:{
    fontSize:25,
    fontWeight:'700',
    marginBottom:10,
  },
  aaa:{
    backgroundColor:'white',
    borderRadius: 20,
    padding:16,
    margin:10,
  },
  bilgi:{
    fontSize:15,
    color:'red',
  },
  liste:{
    padding:30,
  },
  arama:{
    backgroundColor: '#fff',
    margin: 10,
    padding: 10,
    borderRadius: 10,
    fontSize: 16,
  },
  detayContainer:{
    flex:1,
    backgroundColor: 'white',
    margin:15,
    padding:16,
    borderRadius:10,
  },
  detayBaslik:{
    fontSize:30,
    fontWeight:'500',
    textAlign:'center',
    marginBottom:15,
    borderBottomWidth:2,
    borderColor:'#333',
    paddingBottom:10,
  },
  detayBilgiler:{
    fontWeight:'500',
    color:'#222',
    marginTop:10,
    marginLeft:5,
    textAlign:'justify'
  },
  detayMetin:{
    marginTop:20,
    textAlign:'justify',
    backgroundColor:'#eee',
    borderRadius:10,
    padding:10,
    borderStyle:'dashed',
    borderWidth:1,
    borderColor:'#bbb'
  },
  etiket:{
    marginTop:10,
    backgroundColor:'#fcc',
    padding:10,
    borderRadius:20,
  },
  etiketMetin:{
    fontWeight:'600',
    color: 'red'
  },
  etiketYeri:{
    marginLeft:5,
    marginTop:10,
    flexDirection:'row',
    flexWrap:'wrap',
    gap:6,
  },
  kaydetButonu:{
    backgroundColor:'blue',
    alignItems:'center',
    padding:10,
    borderRadius:20,
    marginBottom:16,
  },
  kaydedildi:{
    backgroundColor:'red',
  },
  kaydetMetin:{
    color:'white',
    fontWeight:'800',
    fontSize:16,
  },
  yukleniyorSimgesi:{
    flex:1,
    justifyContent:'center',
    alignItems:'center',
  },
  bosKayit:{
    textAlign:'center',
    margin:20,
    fontSize:16,
  },
});
