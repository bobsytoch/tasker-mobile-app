import CustomTextInput from "@/components/CustomTextInput";
import IconButton from "@/components/IconButton";
import TaskListContainer from "@/components/TaskListContainer";
import TaskListNode from "@/components/TaskListNode";
import { addTask } from "@/db/tasks";
import { useSubtasks } from "@/utils/subtasks";
import { getTemplate, saveTemplate, Template } from "@/utils/templates";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import { SymbolView } from "expo-symbols";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function NewTask() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const db = useSQLiteContext();
  const subtasks = useSubtasks((s) => s.subtasks);
  const addSubtasks = useSubtasks((s) => s.addSubtask);
  const clear = useSubtasks((s) => s.clear);
  const params = useLocalSearchParams<{
    templateId?: string;
    [key: string]: string | string[] | undefined
  }>();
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
    return () => {
      clear();
    };
  }, [clear]);

  useEffect(() => {
    const templateID = params.templateId;
    if (!templateID) return;

    const handleGetTemplate = async () => {
      const template = await getTemplate(+templateID);
      if (!template) return;

      let reconstructed = template.label;

      for (const [name, index] of Object.entries(template.fields).sort((a, b) => b[1] - a[1])) {
        const value = params[name];
        reconstructed =
          reconstructed.slice(0, index) +
          (typeof value === "string" ? value : `{{${name}}}`) +
          reconstructed.slice(index);
      }

      setLabel(reconstructed);
      const d = new Date(Date.now() + template.dueDate);
      d.setSeconds(0, 0);
      setDueDate(d);

      template.subtasks.forEach((subtask) => {
        addSubtasks(subtask.label, Date.now() + subtask.dueDate);
      });
    };
    handleGetTemplate();
  }, [params.templateId]);

  const create = useCallback(
    async (label: string, dueDate: number, parentId?: number) =>
      await addTask(db, label, dueDate, parentId),
    [db],
  );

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
                  <Text
                    numberOfLines={1}
                    style={styles.dateText}
                  >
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
            {Platform.OS == "android" && (showDatePicker || showTimePicker) && (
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
              />
            )}
            {Platform.OS == "ios" && (
              <DateTimePicker
                value={dueDate}
                onValueChange={(event, selectedDate) => {
                  setDueDate(selectedDate);
                }}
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

            const fields: { [name: string]: number } = {};

            const result = label.replace(/{{(.*?)}}/gm, (match, name, index) => {
              fields[name] = index;
              return "";
            });

            const obj: Template = {
              label: result,
              id: Date.now(),
              dueDate: dueDate.valueOf() - Date.now(),
              fields,
              subtasks: subtasks.map((st) => ({
                label: st.label,
                dueDate: st.dueDate.valueOf() - Date.now()
              })),
            };
            Alert.alert(
              "Save Template",
              "Are you sure you wish to save this as a template?",
              [
                { text: "Cancel", style: "cancel", onPress: () => {} },
                { text: "Save", onPress: async () => { 
                  await saveTemplate(obj); 
                  router.back(); 
                } },
              ],
            );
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
            router.back();
          }}
        />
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
