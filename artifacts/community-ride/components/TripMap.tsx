import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

interface TripMapProps {
  fromLabel: string;
  toLabel: string;
  phase: number; // 0=heading to pickup, 1=at pickup, 2=heading to dest, 3=done
  width: number;
}

/** Draws a stylised neighbourhood map with the trip route highlighted. */
export default function TripMap({ fromLabel, toLabel, phase, width }: TripMapProps) {
  const H = 220;
  const pulse = useRef(new Animated.Value(0)).current;

  // Pulsing animation for current-location dot
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1000, easing: Easing.out(Easing.ease), useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration: 1000, easing: Easing.in(Easing.ease), useNativeDriver: false }),
      ])
    ).start();
  }, []);

  // Fixed anchor points for the three stops
  const CUR = { x: 60,          y: H - 50 }; // Current location (bottom-left)
  const PKP = { x: width * 0.45, y: H * 0.38 }; // Pickup (middle)
  const DST = { x: width - 55,  y: H - 60 }; // Destination (bottom-right)

  // Route path: current → pickup → destination (two segments)
  const routeD = `M ${CUR.x} ${CUR.y} L ${CUR.x} ${PKP.y} L ${DST.x} ${PKP.y} L ${DST.x} ${DST.y}`;

  // Colours
  const primary = "#2d7a4f";
  const accent  = "#e8672a";
  const done    = phase >= 2;

  return (
    <View style={[styles.wrap, { width, height: H }]}>
      <Svg width={width} height={H}>
        <Defs>
          <LinearGradient id="mapBg" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#eef4e8" />
            <Stop offset="1" stopColor="#e4edd8" />
          </LinearGradient>
          <LinearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={primary} />
            <Stop offset="1" stopColor={done ? accent : primary} />
          </LinearGradient>
        </Defs>

        {/* ── Background ── */}
        <Rect x={0} y={0} width={width} height={H} fill="url(#mapBg)" />

        {/* Park / green area */}
        <Rect x={width * 0.6} y={20} width={90} height={60} rx={8} fill="#c8e6c0" opacity={0.7} />
        <SvgText x={width * 0.6 + 45} y={55} textAnchor="middle" fontSize={9} fill="#4a7a42" fontWeight="600">Park</SvgText>

        {/* Block fills — "buildings" */}
        {[
          [20, 20, 70, 44],
          [110, 20, 64, 36],
          [20, 90, 80, 56],
          [width * 0.55, 110, 72, 58],
          [width - 120, 20, 50, 44],
          [width - 90, 130, 64, 60],
          [130, H - 80, 80, 50],
        ].map(([x, y, w, h], i) => (
          <Rect key={i} x={x} y={y} width={w} height={h} rx={4} fill="#dde5ce" opacity={0.65} />
        ))}

        {/* ── Road grid ── */}
        {/* Horizontal roads */}
        <Rect x={0} y={PKP.y - 10} width={width} height={20} rx={0} fill="#fff" opacity={0.7} />
        <Rect x={0} y={H - 70} width={width} height={20} rx={0} fill="#fff" opacity={0.65} />
        {/* Vertical roads */}
        <Rect x={CUR.x - 10} y={0} width={20} height={H} rx={0} fill="#fff" opacity={0.65} />
        <Rect x={DST.x - 10} y={0} width={20} height={H} rx={0} fill="#fff" opacity={0.65} />

        {/* Road centre dashes */}
        {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((dx) => (
          <Line key={`h1-${dx}`} x1={dx} y1={PKP.y} x2={dx + 22} y2={PKP.y} stroke="#ccc" strokeWidth={1.5} strokeDasharray="16,8" />
        ))}
        {[0, 40, 80, 120, 160, 200].map((dy) => (
          <Line key={`v1-${dy}`} x1={CUR.x} y1={dy} x2={CUR.x} y2={dy + 22} stroke="#ccc" strokeWidth={1.5} strokeDasharray="16,8" />
        ))}

        {/* ── Route ── */}
        {/* Shadow / glow */}
        <Path d={routeD} stroke={primary} strokeWidth={10} fill="none" strokeOpacity={0.15} strokeLinecap="round" strokeLinejoin="round" />
        {/* Main route line */}
        <Path
          d={routeD}
          stroke="url(#routeGrad)"
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={phase === 0 ? "10,0" : undefined}
        />

        {/* ── Markers ── */}

        {/* Current location — white ring + green fill */}
        <Circle cx={CUR.x} cy={CUR.y} r={14} fill="#fff" opacity={0.9} />
        <Circle cx={CUR.x} cy={CUR.y} r={10} fill={primary} />
        <Circle cx={CUR.x} cy={CUR.y} r={4} fill="#fff" />

        {/* Pickup marker */}
        <G>
          <Circle cx={PKP.x} cy={PKP.y} r={16} fill="#fff" />
          <Circle cx={PKP.x} cy={PKP.y} r={12} fill={phase <= 1 ? primary : "#aaa"} />
          {/* Checkmark when picked up */}
          {phase >= 2 ? (
            <>
              <Line x1={PKP.x - 5} y1={PKP.y} x2={PKP.x - 1} y2={PKP.y + 4} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
              <Line x1={PKP.x - 1} y1={PKP.y + 4} x2={PKP.x + 5} y2={PKP.y - 4} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
            </>
          ) : (
            <Circle cx={PKP.x} cy={PKP.y} r={4} fill="#fff" />
          )}
        </G>

        {/* Destination marker */}
        <G>
          <Circle cx={DST.x} cy={DST.y} r={16} fill="#fff" />
          <Circle cx={DST.x} cy={DST.y} r={12} fill={phase >= 3 ? primary : accent} />
          {phase >= 3 ? (
            <>
              <Line x1={DST.x - 5} y1={DST.y} x2={DST.x - 1} y2={DST.y + 4} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
              <Line x1={DST.x - 1} y1={DST.y + 4} x2={DST.x + 5} y2={DST.y - 4} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
            </>
          ) : (
            <Circle cx={DST.x} cy={DST.y} r={4} fill="#fff" />
          )}
        </G>

        {/* ── Labels ── */}
        <SvgText
          x={CUR.x}
          y={CUR.y + 28}
          textAnchor="middle"
          fontSize={10}
          fill="#333"
          fontWeight="700"
        >
          You
        </SvgText>

        <SvgText
          x={PKP.x}
          y={PKP.y - 24}
          textAnchor="middle"
          fontSize={10}
          fill="#333"
          fontWeight="700"
        >
          Pickup
        </SvgText>

        <SvgText
          x={DST.x}
          y={DST.y - 24}
          textAnchor="middle"
          fontSize={10}
          fill="#333"
          fontWeight="700"
        >
          Destination
        </SvgText>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 20,
    overflow: "hidden",
  },
});
