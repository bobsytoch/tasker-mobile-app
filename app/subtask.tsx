import CustomTextInput from "@/components/CustomTextInput";
import IconButton from "@/components/IconButton";
import { useSubtasks } from "@/utils/subtasks";
import DateTimePicker from "@expo/ui/community/datetime-picker";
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
  const [dueDate, setDueDate] = useState(new Date());
  const [label, setLabel] = useState("");
  const [labelEmpty, setLabelEmpty] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (id) {
      const subtask = getSubtask(id);
      if (subtask) {
        setDueDate(new Date(subtask.dueDate));
        setLabel(subtask.label);
      }
    }
  }, [id, setDueDate, setLabel, getSubtask]);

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
                style={styles.androidDateInput}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text
                  numberOfLines={1}
                  style={styles.androidDateText}
                >
                  {dueDate.toLocaleString()}
                </Text>
              </Pressable>
            </>
          )}
          {(Platform.OS == "ios" || showDatePicker) && (
            <DateTimePicker
              value={dueDate}
              onValueChange={(event, selectedDate) => {
                setDueDate(selectedDate);
                setShowDatePicker(false);
              }}
              onDismiss={() => setShowDatePicker(false)}
              mode="datetime"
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
              ios: "square.and.pencil",
              android: "edit",
              web: "edit",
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
  androidDateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fafafa",
    minWidth: 120,
  },
  androidDateText: {
    color: "#333",
    fontSize: 15,
  },
});
