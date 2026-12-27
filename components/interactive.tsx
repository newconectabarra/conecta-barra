import { useEffect, useState } from "react";
import { Image, Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, runOnJS } from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";
import { Pressable } from "@/components/pressable";
import { useColors } from "@/hooks/use-colors";

export function AnimatedCounter({value,color}:{value:number;color:string}){
 const [shown,setShown]=useState(0);
 useEffect(()=>{let f=0;const start=Date.now();const tick=()=>{const p=Math.min(1,(Date.now()-start)/700);setShown(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)f=requestAnimationFrame(tick)};tick();return()=>cancelAnimationFrame(f)},[value]);
 return <Text style={{color,fontSize:24,fontWeight:"900"}}>{shown}</Text>;
}
export function ProgressSteps({step,total=5,label}:{step:number;total?:number;label:string}){
 const colors=useColors();const w=useSharedValue(0);
 useEffect(()=>{w.value=withTiming(((step+1)/total)*100,{duration:650})},[step,total,w]);
 const style=useAnimatedStyle(()=>({width:`${w.value}%` as never}));
 return <View accessibilityLabel={label}><View style={[styles.track,{backgroundColor:colors.border}]}><Animated.View style={[styles.fill,{backgroundColor:colors.primary},style]}/></View><Text style={{color:colors.muted,fontSize:11,marginTop:5,fontWeight:"800"}}>{label} • etapa {step+1}/{total}</Text></View>;
}
export function PollBars({options,onVote}:{options:{id:string;label:string;votes:number}[];onVote?:(id:string)=>void}){
 const colors=useColors();const total=Math.max(1,options.reduce((a,o)=>a+o.votes,0));const [voted,setVoted]=useState<string|null>(null);
 return <View style={{gap:8}}>{options.map(o=>{const pct=Math.round(o.votes/total*100);return <Pressable key={o.id} onPress={()=>{setVoted(o.id);void Haptics.selectionAsync();onVote?.(o.id)}} style={[styles.poll,{borderColor:voted===o.id?colors.primary:colors.border,backgroundColor:colors.surface}]}><View style={[styles.pollFill,{width:`${pct}%`,backgroundColor:colors.primary+"22"}]}/><Text style={{color:colors.foreground,fontWeight:"800",flex:1}}>{o.label}</Text><Text style={{color:colors.primary,fontWeight:"900"}}>{pct}%</Text></Pressable>})}</View>;
}
export function SwipeModeration({children,onApprove,onReject}:{children:React.ReactNode;onApprove:()=>void;onReject:()=>void}){
 const x=useSharedValue(0);const colors=useColors();
 const gesture=Gesture.Pan().onUpdate(e=>{x.value=e.translationX}).onEnd(e=>{if(e.translationX>90){runOnJS(onApprove)()}else if(e.translationX<-90){runOnJS(onReject)()}x.value=withSpring(0)});
 const style=useAnimatedStyle(()=>({transform:[{translateX:x.value},{rotate:`${x.value/28}deg`}]}));
 return <View><Text style={{color:colors.muted,fontSize:11,fontWeight:"800",marginBottom:6}}>← recusar/avançar • aprovar/concluir →</Text><GestureDetector gesture={gesture}><Animated.View style={style}>{children}</Animated.View></GestureDetector></View>;
}
export function BottomSheet({visible,title,onClose,children}:{visible:boolean;title:string;onClose:()=>void;children:React.ReactNode}){
 const colors=useColors();const y=useSharedValue(320);
 useEffect(()=>{if(visible)y.value=withSpring(0)},[visible,y]);
 const style=useAnimatedStyle(()=>({transform:[{translateY:y.value}]}));
 return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}><Pressable style={styles.backdrop} onPress={onClose}><Animated.View style={[styles.sheet,{backgroundColor:colors.surface},style]}><View style={[styles.handle,{backgroundColor:colors.border}]}/><Text style={{color:colors.foreground,fontSize:18,fontWeight:"900",marginBottom:12}}>{title}</Text>{children}</Animated.View></Pressable></Modal>;
}
export function EmptyState({emoji,title,text,action,onAction}:{emoji:string;title:string;text:string;action?:string;onAction?:()=>void}){
 const colors=useColors();return <View style={[styles.empty,{backgroundColor:colors.surface,borderColor:colors.border}]}><Text style={{fontSize:42}}>{emoji}</Text><Text style={{color:colors.foreground,fontWeight:"900",fontSize:16}}>{title}</Text><Text style={{color:colors.muted,textAlign:"center"}}>{text}</Text>{action&&<Pressable onPress={onAction} style={[styles.btn,{backgroundColor:colors.primary}]}><Text style={{color:"#fff",fontWeight:"900"}}>{action}</Text></Pressable>}</View>;
}
export function OnboardingCard({step}:{step:number}){
 const colors=useColors();const items=[["🏠","Seu bairro vivo","Avisos, pedidos e prioridades num só lugar."],["🛠️","Peça e acompanhe","Foto, endereço e progresso em tempo real."],["🗳️","Participe","Vote e ajude a definir prioridades."]];
 const [e,t,d]=items[Math.min(step,2)];
 return <View style={[styles.empty,{backgroundColor:colors.primary+"12",borderColor:colors.primary+"44"}]}><Text style={{fontSize:40}}>{e}</Text><Text style={{color:colors.foreground,fontWeight:"900"}}>{t}</Text><Text style={{color:colors.muted,textAlign:"center"}}>{d}</Text></View>;
}

export function UrgentCarousel({items,onPress}:{items:{id:number;title:string;content:string;category:string;neighborhood?:string|null}[];onPress:()=>void}){
 const colors=useColors(); const [idx,setIdx]=useState(0); if(!items.length) return null;
 return <View><ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets keyboardDismissMode="on-drag" horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={e=>setIdx(Math.round(e.nativeEvent.contentOffset.x/300))} contentContainerStyle={{gap:12,paddingRight:18}}>
 {items.map((a,i)=><Pressable key={a.id} onPress={onPress} style={{width:300,borderRadius:26,padding:18,minHeight:150,backgroundColor:i%2?colors.primary:"#062B5E"}}>
  <Text style={{color:"#FFD166",fontWeight:"900",fontSize:11}}>{a.category==="urgent"||a.category==="civil_defense"?"🚨 URGENTE":"📢 COMUNICADO"}{a.neighborhood?` • ${a.neighborhood}`:""}</Text>
  <Text style={{color:"#fff",fontWeight:"900",fontSize:20,marginTop:8}} numberOfLines={2}>{a.title}</Text>
  <Text style={{color:"#DDF0FF",marginTop:6}} numberOfLines={3}>{a.content}</Text>
  <Text style={{color:"#fff",fontWeight:"900",marginTop:10}}>Ver aviso →</Text></Pressable>)}
 </ScrollView><View style={{flexDirection:"row",gap:6,justifyContent:"center",marginTop:8}}>{items.map((a,i)=><View key={a.id} style={{width:i===idx?22:7,height:7,borderRadius:99,backgroundColor:i===idx?colors.primary:colors.border}}/>)}</View></View>;
}
export function NeighborhoodPulse({bairro,requests,onPress}:{bairro?:string|null;requests:{id:number;category:string;status:string}[];onPress:(id:number)=>void}){
 const colors=useColors(); const open=requests.filter(r=>!["completed","cancelled"].includes(r.status));
 return <View style={{borderWidth:1,borderColor:colors.border,backgroundColor:colors.surface,borderRadius:26,padding:16,overflow:"hidden"}}>
  <Text style={{color:colors.foreground,fontWeight:"900",fontSize:17}}>🗺️ {bairro?`Pulso de ${bairro}`:"Pulso do bairro"}</Text>
  <Text style={{color:colors.muted,fontSize:12,marginBottom:10}}>{open.length} pedido(s) ativo(s) • toque num pino</Text>
  <View style={{height:150,borderRadius:20,backgroundColor:colors.primary+"14",overflow:"hidden"}}>
   {[22,58,96].map(y=><View key={y} style={{position:"absolute",left:0,right:0,top:y,height:10,backgroundColor:"#fff",opacity:.65,transform:[{rotate:"-4deg"}]}}/>)}
   {[55,135,215].map(x=><View key={x} style={{position:"absolute",top:0,bottom:0,left:x,width:10,backgroundColor:"#fff",opacity:.55,transform:[{rotate:"5deg"}]}}/>)}
   {open.slice(0,8).map((r,i)=><Pressable key={r.id} onPress={()=>onPress(r.id)} style={{position:"absolute",left:18+(i*37)%240,top:16+(i*29)%105,backgroundColor:colors.error,borderRadius:99,width:34,height:34,alignItems:"center",justifyContent:"center",borderWidth:2,borderColor:"#fff"}}><Text style={{fontSize:16}}>📍</Text></Pressable>)}
   {!open.length&&<Text style={{position:"absolute",alignSelf:"center",top:62,color:colors.primary,fontWeight:"900"}}>✅ Nenhum pedido ativo</Text>}
  </View></View>;
}
export function Timeline({step,labels}:{step:number;labels:string[]}){
 const colors=useColors();
 return <View style={{gap:0,marginVertical:6}}>{labels.map((l,i)=><View key={l} style={{flexDirection:"row",gap:10,minHeight:34}}>
  <View style={{alignItems:"center"}}><View style={{width:24,height:24,borderRadius:99,alignItems:"center",justifyContent:"center",backgroundColor:i<=step?colors.primary:colors.border}}><Text style={{color:"#fff",fontSize:12,fontWeight:"900"}}>{i<step?"✓":i+1}</Text></View>{i<labels.length-1&&<View style={{width:3,flex:1,backgroundColor:i<step?colors.primary:colors.border}}/>}</View>
  <Text style={{color:i===step?colors.primary:colors.foreground,fontWeight:i===step?"900":"700",paddingTop:3}}>{l}{i===step?" • agora":""}</Text></View>)}</View>;
}
export function StarRating({value,onRate}:{value:number;onRate:(n:number)=>void}){
 const colors=useColors();
 return <View style={{flexDirection:"row",gap:6,alignItems:"center"}}>{[1,2,3,4,5].map(n=><Pressable key={n} onPress={()=>{void Haptics.selectionAsync();onRate(n)}}><Text style={{fontSize:32,color:n<=value?"#F59E0B":colors.border}}>★</Text></Pressable>)}<Text style={{color:colors.muted,fontWeight:"800"}}>{value?`${value}/5`:"Avalie"}</Text></View>;
}
export function BeforeAfter({photoUrl,done}:{photoUrl?:string|null;done:boolean}){
 const colors=useColors(); const [pos,setPos]=useState(50); if(!photoUrl) return null;
 const uri=photoUrl.startsWith("http")?photoUrl:`https://conecta-barra.onrender.com${photoUrl}`;
 return <View><View style={{height:190,borderRadius:20,overflow:"hidden",backgroundColor:colors.border}}>
  <Image source={{uri}} style={{width:"100%",height:"100%"}} resizeMode="cover"/>
  <View style={{position:"absolute",left:0,top:0,bottom:0,width:`${pos}%`,backgroundColor:done?"#16A34A55":"#00000033",borderRightWidth:3,borderRightColor:"#fff"}}/>
  <Text style={{position:"absolute",left:10,top:10,backgroundColor:"#000A",color:"#fff",fontWeight:"900",paddingHorizontal:9,paddingVertical:4,borderRadius:99,overflow:"hidden"}}>ANTES</Text>
  <Text style={{position:"absolute",right:10,top:10,backgroundColor:done?"#16A34A":"#000A",color:"#fff",fontWeight:"900",paddingHorizontal:9,paddingVertical:4,borderRadius:99,overflow:"hidden"}}>{done?"DEPOIS ✓":"EM ANDAMENTO"}</Text>
 </View><View style={{flexDirection:"row",gap:8,marginTop:8}}>{[25,50,75,100].map(n=><Pressable key={n} onPress={()=>setPos(n)} style={{flex:1,alignItems:"center",padding:8,borderRadius:99,backgroundColor:pos===n?colors.primary:colors.border}}><Text style={{color:pos===n?"#fff":colors.foreground,fontWeight:"900"}}>{n}%</Text></Pressable>)}</View></View>;
}

const styles=StyleSheet.create({track:{height:8,borderRadius:99,overflow:"hidden"},fill:{height:"100%",borderRadius:99},poll:{minHeight:48,borderWidth:1,borderRadius:16,padding:12,flexDirection:"row",alignItems:"center",overflow:"hidden"},pollFill:{position:"absolute",left:0,top:0,bottom:0},backdrop:{flex:1,backgroundColor:"#0008",justifyContent:"flex-end"},sheet:{borderTopLeftRadius:28,borderTopRightRadius:28,padding:20,paddingBottom:34},handle:{width:44,height:5,borderRadius:99,alignSelf:"center",marginBottom:14},empty:{borderWidth:1,borderRadius:24,padding:22,alignItems:"center",gap:8},btn:{borderRadius:999,paddingHorizontal:18,paddingVertical:11,marginTop:6}});
