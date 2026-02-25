"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Snowflake,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Wind,
  Snowflake,
};

function getSunAnimation(reducedMotion: boolean | null) {
  if (reducedMotion) return {};
  return {
    animate: { rotate: 360 },
    transition: { duration: 20, repeat: Infinity, ease: "linear" },
  };
}

function getFloatAnimation(reducedMotion: boolean | null) {
  if (reducedMotion) return {};
  return {
    animate: { y: [0, -6, 0] },
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  };
}

function getShakeAnimation(reducedMotion: boolean | null) {
  if (reducedMotion) return {};
  return {
    animate: { rotate: [-3, 3, -3] },
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  };
}

function getPulseAnimation(reducedMotion: boolean | null) {
  if (reducedMotion) return {};
  return {
    animate: { scale: [1, 1.05, 1], opacity: [1, 0.8, 1] },
    transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
  };
}

interface WeatherIconProps {
  iconKey: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  animated?: boolean;
  "aria-label"?: string;
}

export default function WeatherIcon({
  iconKey,
  size = 24,
  className,
  style,
  animated = false,
  "aria-label": ariaLabel,
}: WeatherIconProps) {
  const reducedMotion = useReducedMotion();
  const IconComponent = ICON_MAP[iconKey] ?? Cloud;

  const icon = (
    <IconComponent
      size={size}
      className={className}
      style={style}
      aria-label={ariaLabel}
      aria-hidden={!ariaLabel}
    />
  );

  if (!animated) return icon;

  let animationProps = {};
  if (iconKey === "Sun") animationProps = getSunAnimation(reducedMotion);
  else if (iconKey === "CloudRain" || iconKey === "CloudDrizzle") animationProps = getFloatAnimation(reducedMotion);
  else if (iconKey === "Snowflake" || iconKey === "CloudSnow") animationProps = getShakeAnimation(reducedMotion);
  else if (iconKey === "CloudLightning") animationProps = getPulseAnimation(reducedMotion);
  else if (iconKey === "Cloud" || iconKey === "CloudSun") animationProps = getFloatAnimation(reducedMotion);

  return <motion.div style={{ display: "inline-flex" }} {...animationProps}>{icon}</motion.div>;
}
