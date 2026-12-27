import CustomTextInput from "@/components/CustomTextInput";
import IconButton from "@/components/IconButton";
import TaskListContainer from "@/components/TaskListContainer";
import TaskListNode from "@/components/TaskListNode";
import { addTask } from "@/db/tasks";
import { useSubtasks } from "@/utils/subtasks";
import { getTemplate, saveTemplate } from "@/utils/templates";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const now = new Date();
export default function NewTask() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useSQLiteContext();
  const subtasks = useSubtasks((s) => s.subtasks);
  const addSubtasks = useSubtasks((s) => s.addSubtask);
  const clear = useSubtasks((s) => s.clear);
  const [dueDate, setDueDate] = useState(new Date());
  const [label, setLabel] = useState("");
  const [labelEmpty, setLabelEmpty] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const { templateId } = useLocalSearchParams<{
    templateId?: string;
  }>();

  useEffect(() => {
    return () => {
      clear();
    };
  }, [clear]);

  useEffect(() => {
    if (!templateId) return;

    const handleGetTemplate = async () => {
      const template = await getTemplate(+templateId);
      if (!template) return;

      const day = new Date();
      const today = day.setHours(0, 0, 0, 0);
      setLabel(template.label);
      setDueDate(new Date(today + template.offsetDate));

      // cahnge to an array handover
      template.subtasks.forEach((subtask) => {
        addSubtasks(subtask.label, today + subtask.offsetDate);
      });
    };
    handleGetTemplate();
  }, [templateId]);

  const create = useCallback(
    async (label: string, dueDate: number, parentId?: number) =>
      await addTask(db, label, dueDate, parentId),
    [db],
  );

  return (
    <View
      className="flex flex-1 bg-white"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="px-3">
        <View className="mb-5">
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
              />
            )}
          </View>
        </View>
        <View className="flex flex-row justify-between items-center">
          <Text className="">Subtasks:</Text>
          <IconButton
            name={{
              ios: "plus",
              android: "add",
              web: "add",
            }}
            onPress={() =>
              router.navigate({
                pathname: "/subtask",
                params: { maxDueDate: dueDate.getTime() + "" },
              })
            }
          />
        </View>
      </View>
      <TaskListContainer className="px-2 pt-2 mx-2 rounded-2xl">
        {subtasks.map((t) => {
          return (
            <TaskListNode
              key={t.id}
              t={t}
              onPress={() =>
                router.navigate({
                  pathname: "/subtask",
                  params: {
                    id: t.id,
                    maxDueDate: dueDate.getTime() + "",
                  },
                })
              }
            />
          );
        })}
      </TaskListContainer>
      <View className="flex flex-row justify-around">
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
        <IconButton
          name={{
            ios: "square.and.arrow.down",
            android: "save",
            web: "save",
          }}
          onPress={async () => {
            const day = new Date();
            const today = day.setHours(0, 0, 0, 0);
            const obj = {
              label,
              id: Date.now(),
              subtasks: subtasks.map((st) => ({
                label: st.label,
                offsetDate: st.dueDate - today,
              })),
              offsetDate: dueDate.getTime() - today,
            };
            await saveTemplate(obj);
            router.dismissTo("/");
          }}
        />
        <IconButton
          name={{
            ios: "checkmark",
            android: "check",
            web: "check",
          }}
          onPress={async () => {
            if (label.length === 0) {
              setLabelEmpty(true);
              return;
            }
            await create(label, dueDate.getTime());
            router.dismissTo("/");
          }}
        />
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
