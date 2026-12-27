import CustomTextInput from "@/components/CustomTextInput";
import IconButton from "@/components/IconButton";
import { useSubtasks } from "@/utils/subtasks";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { SymbolView } from "expo-symbols";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const now = new Date();

export default function Subtask() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id, maxDueDate } = useLocalSearchParams<{
    id?: string;
    maxDueDate?: string;
  }>();
  const addSubtask = useSubtasks((s) => s.addSubtask);
  const updateSubtask = useSubtasks((s) => s.updateSubtask);
  const getSubtask = useSubtasks((s) => s.getSubtask);
  const removeSubtask = useSubtasks((s) => s.removeSubtask);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setSeconds(0, 0);
    return d;
  });
  const [label, setLabel] = useState("");
  const [labelEmpty, setLabelEmpty] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    if (id) {
      const subtask = getSubtask(id);
      if (subtask) {
        const d = new Date(subtask.dueDate);
        d.setSeconds(0, 0);
        setDueDate(d);
        setLabel(subtask.label);
      }
    }
  }, [id, setDueDate, setLabel, getSubtask]);

  const dateOnly = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth(),
    dueDate.getDate(),
  );
  const timeDisplay = dueDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <View
      className="flex flex-1 bg-white"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="px-3 mb-5">
        {labelEmpty && (
          <Text className="text-red-400 italic font-semibold">
            Label is required
          </Text>
        )}
        <CustomTextInput label={label} onChangeText={setLabel} />
        <View className="flex flex-row gap-2 items-center">
          <Text className="">Due Date:</Text>
          {Platform.OS == "android" && (
            <>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={styles.dateInput}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <SymbolView
                  name={{
                    ios: "calendar",
                    android: "calendar_today",
                    web: "calendar_today",
                  }}
                  size={18}
                  tintColor="#6750a4"
                />
                <Text numberOfLines={1} style={styles.dateText}>
                  {dateOnly.toLocaleDateString()}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setShowTimePicker(true)}
                style={styles.timeInput}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <SymbolView
                  name={{
                    ios: "clock",
                    android: "access_time",
                    web: "access_time",
                  }}
                  size={18}
                  tintColor="#6750a4"
                />
                <Text numberOfLines={1} style={styles.timeText}>
                  {timeDisplay}
                </Text>
              </Pressable>
            </>
          )}

          {(showDatePicker || showTimePicker) && (
            <DateTimePicker
              value={dueDate}
              onValueChange={(event, selectedDate) => {
                const d = new Date(selectedDate);
                d.setSeconds(0, 0);
                setDueDate(d);
                setShowDatePicker(false);
                setShowTimePicker(false);
              }}
              onDismiss={() => {
                setShowDatePicker(false);
                setShowTimePicker(false);
              }}
              mode={showTimePicker ? "time" : "date"}
              minimumDate={now}
              maximumDate={
                maxDueDate && now.getTime() <= +maxDueDate
                  ? new Date(+maxDueDate)
                  : undefined
              }
            />
          )}
        </View>
      </View>
      <View className="mt-auto flex flex-row justify-around">
        {id != undefined && (
          <IconButton
            name={{
              ios: "trash",
              android: "delete",
              web: "delete",
            }}
            onPress={() => {
              removeSubtask(id + "");
              router.back();
            }}
            disabled={id == undefined}
          />
        )}
        <IconButton
          name={{
            ios: "chevron.left",
            android: "chevron_left",
            web: "chevron_left",
          }}
          onPress={() => {
            router.back();
          }}
        />
        {id ? (
          <IconButton
            name={{
              ios: "checkmark",
              android: "check",
              web: "check",
            }}
            onPress={() => {
              updateSubtask(id, { label, dueDate: dueDate.getTime() });
              router.back();
            }}
          />
        ) : (
          <IconButton
            name={{
              ios: "checkmark",
              android: "check",
              web: "check",
            }}
            onPress={() => {
              if (label.length === 0) {
                setLabelEmpty(true);
                return;
              }
              addSubtask(label, dueDate.getTime());
              router.back();
            }}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fafafa",
    gap: 6,
  },
  dateText: {
    color: "#333",
    fontSize: 15,
  },
  timeInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fafafa",
    gap: 6,
  },
  timeText: {
    color: "#333",
    fontSize: 15,
  },
});
