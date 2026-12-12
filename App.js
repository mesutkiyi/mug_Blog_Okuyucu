import React from 'react';
import {useEffect, useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, TextInput, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Ionicons} from '@expo/vector-icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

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
        <View>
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
            <Text style={styles.bbb}>Görüntülenme: {views}     |     Beğeni: {likes}     |     Beğeni Oranı: %{likeRate}     |     Tahmini Okuma Süresi: {readTime}</Text>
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
    <ScrollView style={styles.detayContainer}>
    <Text style={styles.detayBaslik}>{post.title}</Text>
    <Text style={styles.detayBilgiler}>Okuma süresi: {readTime}</Text>
    <Text style={styles.detayBilgiler}>Beğeni: {likes} | Beğenememe: {dislikes} | Görüntülenme Sayısı: {post.views ?? 0}</Text>

    <View style={styles.etiketYeri}>{(post.tags|| []).map((tag) => (<TouchableOpacity style={styles.etiket} key={tag} onPress={()=>navigation.push('BlogListesi',{tag})}><Text style={styles.etiketMetin}>#{tag}</Text></TouchableOpacity>))}</View>
    <Text style={styles.detayMetin}>    {post.body}</Text>
    </ScrollView>
  );
}

function SavedScreen() {
  return(
    <View>
      <Text>...</Text>
    </View>
  );
}

function HomeScreen(){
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
      <Tab.Screen name="Kaydedilenler" component={SavedScreen} options={{title: 'Kaydedilenler', tabBarLabel: 'Kaydedilenler',}}/>
      <Tab.Screen name="BlogListesi" component="TitleScreen" options={{title:'... Temalı Bloglar', tabBarButton:()=>null,}}/>
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
        <StatusBar style="auto" />
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen name="AnaSayfa" component={HomeScreen} options={{ headerShown: false}}/>
            <Stack.Screen name="BlogListesi" component={TitleScreen} options={{title: '... Temalı Bloglar'}}/>
            <Stack.Screen name="Detay" component={DetailScreen} options={{title: 'Detaylar'}}/>
          </Stack.Navigator>
        </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ccc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text:{
    fontSize:40,
    fontWeight:'700',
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
    fontWeight:'450',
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
    marginTop:10
  },
  etiketMetin:{
    fontWeight:'600',
    color: 'red'
  },
  etiketYeri:{
    marginLeft:5
  },
  buyukHarf:{
    textTransform:'uppercase',
  },
});
