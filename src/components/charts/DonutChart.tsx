import {
  Box,
  Text,
  VStack,
  HStack,
  useColorModeValue,
  useTheme,
} from "@chakra-ui/react";
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { categoryName } from "@/i18n/names";
import { useDateFilter } from "@/context/DateFilterContext";
import { getCategoryNeonColor } from "@/hooks/useCategoryNeonColor";
import { t, formatNumber } from "@/i18n/i18n";

type DonutChartProps = {
  data:
    | { name: string; value: number; category_id: number | null }[]
    | undefined;
  remaining: number;
  onReady?: () => void;
};

export function DonutChart({ data, remaining, onReady }: DonutChartProps) {
  const [progress, setProgress] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);

  const theme = useTheme();
  const navigate = useNavigate();
  const { range } = useDateFilter();

  const trackColor = useColorModeValue(
    theme.colors.light.border,
    theme.colors.dark.border,
  );
  const centerValueColor = useColorModeValue(
    theme.colors.light.text,
    theme.colors.dark.text,
  );
  const centerLabelColor = useColorModeValue(
    theme.colors.light.textMuted,
    theme.colors.dark.textMuted,
  );
  const tooltipBg = useColorModeValue("gray.800", "black");
  const discBg = useColorModeValue("transparent", "rgba(20,20,20,0.35)");
  const legendBg = useColorModeValue("white", "rgba(20,20,20,0.6)");
  const legendBorder = useColorModeValue("gray.200", "whiteAlpha.100");
  const legendText = useColorModeValue("gray.800", "white");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setProgress(1);
      onReady?.();
    }, 50);
    return () => clearTimeout(timeout);
  }, [onReady]);

  // DATA
  const safeData = Array.isArray(data) ? [...data] : [];
  const radius = 48;
  const circumference = 2 * Math.PI * radius;

  // OVER / NIET BESTEED
  if (remaining > 0) {
    safeData.push({
      name: "Over",
      value: remaining,
      category_id: -1,
    });
  }

  const hasData = safeData.length > 0;
  const total = safeData.reduce((sum, item) => sum + item.value, 0);

  // SORTERING
  const sortedLegend = [...safeData].sort((a, b) => b.value - a.value);
  const sortedForArcs = [...safeData].sort((a, b) => b.value - a.value);

  const top = sortedLegend[0];
  const pct = total > 0 ? (top.value / total) * 100 : 0;

  // PRECOMPUTE NEON COLORS
  const neonColors = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getCategoryNeonColor>>();
    for (const item of safeData) {
      map.set(item.name, getCategoryNeonColor(item.name));
    }
    return map;
  }, [safeData]);

  let offset = 0;

  return (
    <HStack
      align="flex-start"
      spacing={4}
      w="full"
      justify="space-between"
      flexWrap="wrap"
    >
      {!hasData ? (
        <VStack gap={2} w="full" align="center">
          <Text fontSize="sm" color="gray.500">
            {t("chart.noExpensesToShow")}
          </Text>
        </VStack>
      ) : (
        <>
          {/* DONUT */}
          <Box position="relative" w="140px" h="140px" flexShrink={0}>
            <Box
              position="absolute"
              top="0"
              left="0"
              w="140px"
              h="140px"
              borderRadius="full"
              overflow="hidden"
              bg={discBg}
              backdropFilter="blur(6px)"
            >
              <svg width="140" height="140">
                {/* TRACK */}
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke={trackColor}
                  strokeWidth="14"
                  fill="none"
                  transform="rotate(-90 70 70)"
                />

                {/* ARCS */}
                {sortedForArcs.map((item) => {
                  const { name, value, category_id } = item;

                  const segmentPct = value / total;
                  const dash = segmentPct * circumference * progress;

                  const dashOffset = offset;
                  offset -= dash;

                  const neon = neonColors.get(name)!;

                  const startAngle = (dashOffset / circumference) * 2 * Math.PI;
                  const endAngle =
                    ((dashOffset + dash) / circumference) * 2 * Math.PI;
                  const midAngle = (startAngle + endAngle) / 2;

                  const offsetX = Math.cos(midAngle) * 6;
                  const offsetY = Math.sin(midAngle) * 6;

                  const isHovered = hovered === name;

                  return (
                    <g
                      key={category_id ?? "uncategorized"}
                      onMouseEnter={() => setHovered(name)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() =>
                        category_id !== -1 &&
                        navigate(
                          `/app/transactions?category=${category_id}&from=${range.from.toISOString()}&to=${range.to.toISOString()}`,
                        )
                      }
                      style={{
                        cursor: category_id === -1 ? "default" : "pointer",
                        transform: isHovered
                          ? `translate(${offsetX}px, ${offsetY}px) scale(1.03)`
                          : "translate(0px, 0px) scale(1)",
                        transformOrigin: "center",
                        transition: "transform 0.25s ease, filter 0.25s ease",
                        filter:
                          name === "Over"
                            ? "none"
                            : isHovered
                              ? `drop-shadow(0 0 12px ${neon.neonColor}) drop-shadow(0 0 22px ${neon.neonColor})`
                              : "none",
                      }}
                    >
                      <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        stroke={neon.neonColor}
                        strokeWidth={isHovered ? "18" : "16"}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${dash} ${circumference}`}
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 70 70)"
                        style={{
                          transition:
                            "stroke-dashoffset 0.8s ease, stroke-width 0.4s ease",
                        }}
                      />
                    </g>
                  );
                })}
              </svg>
            </Box>

            {/* CENTER TEXT */}
            <Box
              position="absolute"
              top="50%"
              left="50%"
              transform="translate(-50%, -50%)"
              textAlign="center"
            >
              <Text
                fontSize="2xl"
                fontWeight="800"
                color={centerValueColor}
                style={{ textShadow: `0 0 6px ${centerValueColor}55` }}
              >
                {pct.toFixed(0)}%
              </Text>
              <Text
                fontSize="sm"
                fontWeight="600"
                opacity={0.8}
                color={centerLabelColor}
              >
                {top.name === "Over" ? t("chart.unspent") : categoryName(top.name)}
              </Text>
            </Box>

            {/* TOOLTIP */}
            {hovered && (
              <Box
                position="absolute"
                top="-10px"
                left="50%"
                transform="translateX(-50%)"
                bg={tooltipBg}
                color="white"
                px={3}
                py={1}
                borderRadius="md"
                fontSize="xs"
                pointerEvents="none"
                whiteSpace="nowrap"
              >
                {hovered === "Over" ? t("chart.unspent") : categoryName(hovered)}: €
                {formatNumber(sortedLegend.find((i) => i.name === hovered)?.value ?? 0)}{" "}
                (
                {(
                  (sortedLegend.find((i) => i.name === hovered)?.value! /
                    total) *
                  100
                ).toFixed(0)}
                %)
              </Box>
            )}
          </Box>

          {/* LEGEND */}
          <Box w="180px" maxH="180px" overflowY="auto" pr={1} pb={2}>
            <VStack align="stretch" spacing={1}>
              {sortedLegend.map((item) => {
                const neon = neonColors.get(item.name)!;
                const isHovered = hovered === item.name;

                return (
                  <HStack
                    key={item.category_id ?? "uncategorized"}
                    justify="space-between"
                    px={2}
                    py={1}
                    borderRadius="md"
                    bg={legendBg}
                    border="1px solid"
                    borderColor={legendBorder}
                    cursor={item.category_id === -1 ? "default" : "pointer"}
                    onMouseEnter={() => setHovered(item.name)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() =>
                      item.category_id !== -1 &&
                      navigate(
                        `/app/transactions?category=${item.category_id}&from=${range.from.toISOString()}&to=${range.to.toISOString()}`,
                      )
                    }
                    style={{
                      transform: isHovered ? "scale(1.03)" : "scale(1)",
                      transition: "transform 0.25s ease, box-shadow 0.25s ease",
                      boxShadow:
                        item.name === "Over"
                          ? "none"
                          : isHovered
                            ? `0 0 14px ${neon.neonColor}, 0 0 28px ${neon.neonColor}`
                            : "none",
                    }}
                  >
                    <HStack spacing={2}>
                      <Box
                        w="14px"
                        h="14px"
                        borderRadius="4px"
                        bg={neon.neonColor}
                        boxShadow={
                          item.name === "Over"
                            ? "none"
                            : isHovered
                              ? `0 0 14px ${neon.neonColor}`
                              : "none"
                        }
                      />
                      <Text fontSize="xs" fontWeight="600" color={legendText}>
                        {item.name === "Over" ? t("chart.unspent") : categoryName(item.name)}
                      </Text>
                    </HStack>

                    <Text fontSize="xs">€{formatNumber(item.value)}</Text>
                  </HStack>
                );
              })}
            </VStack>
          </Box>
        </>
      )}
    </HStack>
  );
}
