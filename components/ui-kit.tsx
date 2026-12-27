import { useEffect, useRef } from "react";
import { Animated, Easing, ScrollView, StyleSheet, Text, TextInput, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

/** Entrada suave (desvanece + sobe) para blocos de tela. Use `delay` para escalonar itens. */
export function Reveal({ children, delay = 0, distance = 14, style }: { children: React.ReactNode; delay?: number; distance?: number; style?: StyleProp<ViewStyle> }) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(progress, { toValue: 1, duration: 380, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [delay, progress]);
  return (
    <Animated.View style={[style, { opacity: progress, transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/** Bloco cinza pulsante usado enquanto o conteúdo carrega (no lugar do "spinner"). */
export function Skeleton({ height = 14, width = "100%", radius = 8, style }: { height?: number; width?: DimensionValue; radius?: number; style?: StyleProp<ViewStyle> }) {
  const colors = useColors();
  const pulse = useRef(new Animated.Value(0.45)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.95, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.45, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return <Animated.View style={[{ height, width, borderRadius: radius, backgroundColor: colors.border, opacity: pulse }, style]} />;
}

/** Cartão de carregamento (avatar + linhas), imitando a forma do conteúdo final. */
export function SkeletonCard({ lines = 2 }: { lines?: number }) {
  const colors = useColors();
  return (
    <View style={[styles.skeletonCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Skeleton width={44} height={44} radius={14} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton width="60%" height={13} />
        {Array.from({ length: lines }).map((_, index) => <Skeleton key={index} width={index === lines - 1 ? "40%" : "90%"} height={11} />)}
      </View>
    </View>
  );
}

/** Estado vazio/erro com ícone em círculo suave. */
export function IconBadge({ name, color, size = 56 }: { name: React.ComponentProps<typeof IconSymbol>["name"]; color: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color + "18", alignItems: "center", justifyContent: "center" }}>
      <IconSymbol name={name} size={Math.round(size * 0.46)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  skeletonCard: { flexDirection: "row", gap: 12, alignItems: "center", borderWidth: 1, borderRadius: 22, padding: 14, shadowColor: "#0B3B8C", shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
});

/** Design system aprovado: card branco, borda fina, cor só em ícone/status/número. */
export const cardShadow={shadowColor:"#0B3B8C",shadowOpacity:0.08,shadowRadius:14,shadowOffset:{width:0,height:5},elevation:2} as const;
export function DsCard({children,style}:any){const c=useColors();return <View style={[{backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:22,padding:16,...cardShadow},style]}>{children}</View>}
export function SectionTitle({title,action,onAction}:any){const c=useColors();return <View style={{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:6}}><Text style={{fontSize:18,fontWeight:"900",color:c.foreground}}>{title}</Text>{action?<Text onPress={onAction} style={{color:c.primary,fontWeight:"800"}}>{action}</Text>:null}</View>}
export function FilterChips({options,value,onChange}:any){const c=useColors();return <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:8,paddingVertical:2}}>{options.map((o:any)=>{const v=typeof o==="string"?o:o.value,l=typeof o==="string"?o:o.label,a=value===v;return <Text key={v} onPress={()=>onChange(v)} accessibilityRole="button" accessibilityState={{selected:a}} style={{overflow:"hidden",borderRadius:999,borderWidth:1,borderColor:a?c.primary:c.border,backgroundColor:a?c.primary:c.surface,color:a?"#FFFFFF":c.foreground,fontWeight:"800",fontSize:13,paddingHorizontal:14,paddingVertical:9}}>{l}</Text>})}</ScrollView>}
export function SearchField({value,onChangeText,placeholder="Buscar…"}:any){const c=useColors();return <View style={{flexDirection:"row",alignItems:"center",gap:8,backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:16,paddingHorizontal:14,minHeight:50,...cardShadow}}><Text style={{color:c.muted,fontSize:16}}>⌕</Text><TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={c.muted} returnKeyType="search" style={{flex:1,color:c.foreground,fontSize:15,minHeight:48}}/>{value?<Text onPress={()=>onChangeText("")} style={{color:c.primary,fontWeight:"900",padding:6}}>✕</Text>:null}</View>}
export function StatusPill({label,color}:any){const c=useColors();const col=color??c.primary;return <Text style={{overflow:"hidden",alignSelf:"flex-start",borderRadius:999,backgroundColor:col+"16",color:col,fontWeight:"900",fontSize:11,paddingHorizontal:10,paddingVertical:5}}>{label}</Text>}
export function KpiCard({value,label,color}:any){const c=useColors();return <DsCard style={{flex:1,padding:14}}><Text style={{fontSize:26,fontWeight:"900",color:color??c.primary}}>{value}</Text><Text style={{fontSize:12,fontWeight:"800",color:c.muted,marginTop:2}}>{label}</Text></DsCard>}
