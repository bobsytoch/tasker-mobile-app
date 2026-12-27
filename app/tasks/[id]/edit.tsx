import CustomTextInput from "@/components/CustomTextInput";
import IconButton from "@/components/IconButton";
import TaskListContainer from "@/components/TaskListContainer";
import TaskListNode from "@/components/TaskListNode";
import {
  deleteTask,
  getSubtasks,
  getTask,
  setCompleted,
  Task,
  TaskChanges,
  updateTask,
} from "@/db/tasks";
import { useDbVersion } from "@/utils/dbVersion";
import { useSubtasks } from "@/utils/subtasks";
import DateTimePicker from "@expo/ui/community/datetime-picker";
import Checkbox from "expo-checkbox";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const now = new Date();

export default function EditTask() {
  const insets = useSafeAreaInsets();
  const { id, maxDueDate } = useLocalSearchParams<{
    id: string;
    maxDueDate?: string;
  }>();
  const router = useRouter();
  const db = useSQLiteContext();
  const dbVersion = useDbVersion((s) => s.version);
  const [task, setTask] = useState<Task | null>(null);
  const [subtasks, setSubtasks] = useState<Task[]>([]);
  const [dueDate, setDueDate] = useState(new Date());
  const [label, setLabel] = useState("");
  const newSubtasks = useSubtasks((s) => s.subtasks);
  const clear = useSubtasks((s) => s.clear);
  const [labelEmpty, setLabelEmpty] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const load = useCallback(
    async () => setTask(await getTask(db, +id)),
    [db, id],
  );

  const loadSubtasks = useCallback(
    async () => setSubtasks(await getSubtasks(db, +id)),
    [db, id],
  );

  const update = useCallback(
    async (changes: TaskChanges) => updateTask(db, +id, changes),
    [db, id],
  );

  useEffect(() => {
    load();
  }, [load, dbVersion]);

  useEffect(() => {
    if (task && task.parentId == +id) {
      loadSubtasks();
    }
    if (task) {
      setLabel(task.label);
      setDueDate(new Date(task.dueDate));
    }
  }, [id, task, loadSubtasks, setLabel, setDueDate]);

  useEffect(() => {
    return () => {
      clear();
    };
  }, [clear]);

  if (!task) return null;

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
              onValueChange={(_, selectedDate) => {
                setDueDate(selectedDate);
                setShowDatePicker(false);
              }}
              onDismiss={() => setShowDatePicker(false)}
              mode="datetime"
              maximumDate={
                maxDueDate && now.getTime() <= +maxDueDate
                  ? new Date(+maxDueDate)
                  : undefined
              }
            />
          )}
        </View>
      </View>
      {task.id === task.parentId && (
        <>
          <View className="px-3 flex flex-row justify-between items-center">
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
          <TaskListContainer className="px-2 pt-2 mx-2 rounded-2xl">
            {newSubtasks.map((t) => {
              return (
                <TaskListNode
                  key={t.id}
                  t={t}
                  onPress={() =>
                    router.push({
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
            {subtasks.map((t) => {
              return (
                <TaskListNode
                  key={t.id}
                  t={t}
                  onPress={() =>
                    router.push({
                      pathname: "/tasks/[id]/edit",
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
        </>
      )}
      <View className="flex mt-auto flex-row justify-around items-center">
        <IconButton
          name={{
            ios: "trash",
            android: "delete",
            web: "delete",
          }}
          onPress={async () => {
            await deleteTask(db, +id);
            router.back();
          }}
          disabled={id == undefined}
        />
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
        <Checkbox
          color="#6750a4"
          value={task.isCompleted}
          onValueChange={(done) => setCompleted(db, task.id, done)}
        />
        <IconButton
          name={{
            ios: "square.and.pencil",
            android: "edit",
            web: "edit",
          }}
          onPress={async () => {
            if (label.length === 0) {
              setLabelEmpty(true);
              return;
            }
            await update({
              label,
              dueDate: dueDate.getTime(),
            });
            clear();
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
