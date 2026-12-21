import React, { useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useTheme } from "@/theme";

interface CalendarPickerProps {
  value: string; // "YYYY-MM-DD"
  onChange: (date: string) => void;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toDateString(year: number, month: number, day: number): string {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

export function CalendarPicker({ value, onChange }: CalendarPickerProps) {
  const { colors, spacing, radius, typography } = useTheme();

  const initial = useMemo(() => {
    if (value) {
      const d = new Date(value + "T00:00:00");
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  }, [value]);

  const [cursorYear, setCursorYear] = useState(initial.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(initial.getMonth());

  const today = new Date();
  const todayStr = toDateString(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(cursorYear, cursorMonth, 1).getDay(); // 0 Sun

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const monthName = new Date(cursorYear, cursorMonth, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  const goPrevMonth = () => {
    if (cursorMonth === 0) {
      setCursorMonth(11);
      setCursorYear((y) => y - 1);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (cursorMonth === 11) {
      setCursorMonth(0);
      setCursorYear((y) => y + 1);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <View
      style={{
        backgroundColor: colors.background,
        borderColor: colors.border,
        borderWidth: 1,
        borderRadius: radius.md,
        padding: spacing.md,
      }}
    >
      {/* Month navigation */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: spacing.sm,
        }}
      >
        <Pressable
          onPress={goPrevMonth}
          hitSlop={8}
          style={{
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.sm,
          }}
        >
          <Feather name="chevron-left" size={18} color={colors.text} />
        </Pressable>

        <Text style={[typography.bodyStrong, { color: colors.text }]}>
          {monthName}
        </Text>

        <Pressable
          onPress={goNextMonth}
          hitSlop={8}
          style={{
            width: 32,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.sm,
          }}
        >
          <Feather name="chevron-right" size={18} color={colors.text} />
        </Pressable>
      </View>

      {/* Weekday headers */}
      <View style={{ flexDirection: "row", marginBottom: spacing.xs }}>
        {WEEKDAYS.map((w, i) => (
          <View key={i} style={{ flex: 1, alignItems: "center" }}>
            <Text style={[typography.small, { color: colors.textMuted }]}>
              {w}
            </Text>
          </View>
        ))}
      </View>

      {/* Day grid */}
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {cells.map((day, i) => {
          if (day === null) {
            return (
              <View
                key={`empty-${i}`}
                style={{ width: `${100 / 7}%`, height: 36 }}
              />
            );
          }

          const dateStr = toDateString(cursorYear, cursorMonth, day);
          const selected = dateStr === value;
          const isToday = dateStr === todayStr;

          return (
            <Pressable
              key={dateStr}
              onPress={() => onChange(dateStr)}
              style={{
                width: `${100 / 7}%`,
                height: 36,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: selected ? colors.primary : "transparent",
                  borderWidth: isToday && !selected ? 1 : 0,
                  borderColor: colors.primary,
                }}
              >
                <Text
                  style={[
                    typography.small,
                    {
                      color: selected ? "#FFFFFF" : colors.text,
                      fontWeight: selected ? "700" : "500",
                    },
                  ]}
                >
                  {day}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}