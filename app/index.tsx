import { Pressable, Text, View } from "react-native";

import TaskListContainer from "@/components/TaskListContainer";
import TaskListNode from "@/components/TaskListNode";
import { getTasks, Task } from "@/db/tasks";
import { useDbVersion } from "@/utils/dbVersion";
import SegmentedControl from "@expo/ui/community/segmented-control";
import Checkbox from "expo-checkbox";
import { useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabOneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sortIndex, setSortIndex] = useState(0);
  const [showCompleteTasks, setShowCompleteTasks] = useState(true);

  return (
    <View className="flex h-screen bg-white" style={{ paddingTop: insets.top }}>
      <View className="flex justify-center items-center p-3">
        <Text className="text-xl font-semibold">Tasker</Text>
        {/* <Text className="text-black">Daily Progress: 50%</Text> */}
      </View>
      <View
        className="grow bg-gray-100 px-2 mx-2 pt-4 rounded-2xl"
        style={{ marginBottom: insets.bottom }}
      >
        <View className="flex flex-row mb-4 gap-2 items-center">
          <Text className="">Sorting:</Text>
          <SegmentedControl
            style={{ flexGrow: 1 }}
            values={["Due Date", "Label"]}
            selectedIndex={sortIndex}
            onChange={(event) => {
              setSortIndex(event.nativeEvent.selectedSegmentIndex);
            }}
          />
        </View>
        <View className="flex flex-row gap-2 mb-2">
          <Text className="">Show complete tasks:</Text>
          <Checkbox
            value={showCompleteTasks}
            onValueChange={(v) => setShowCompleteTasks(v)}
            color="#6750a4"
          />
        </View>
        <TasksList
          showCompleteTasks={showCompleteTasks}
          sortIndex={sortIndex}
        />
      </View>
      <Pressable
        className="size-14 flex items-center justify-center bg-[#6750a4] rounded-2xl"
        style={{ position: "absolute", right: 12, bottom: insets.bottom + 4 }}
        onPress={() => router.navigate("/tasks/new")}
      >
        <Text className="text-3xl text-white">+</Text>
      </Pressable>
    </View>
  );
}

function TasksList({
  showCompleteTasks,
  sortIndex,
}: {
  showCompleteTasks: boolean;
  sortIndex: number;
}) {
  const router = useRouter();
  const db = useSQLiteContext();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sortedTasks, setSortedTasks] = useState<Task[]>([]);
  const dbVersion = useDbVersion((s) => s.version);

  const load = useCallback(async () => setTasks(await getTasks(db)), [db]);
  useEffect(() => {
    load();
  }, [dbVersion, load]);

  useEffect(() => {
    if (sortIndex === 0) setSortedTasks(tasks);
    else
      setSortedTasks(
        [...tasks].sort((a, b) => {
          if (a.label < b.label) return -1;
          if (a.label > b.label) return 1;
          return 0;
        }),
      );
  }, [tasks, sortIndex]);

  return (
    <TaskListContainer>
      {sortedTasks.map((t) => {
        return (
          (!t.isCompleted || showCompleteTasks) && (
            <TaskListNode
              key={t.id}
              t={t}
              onPress={() =>
                router.navigate({
                  pathname: "/tasks/[id]/edit",
                  params: { id: t.id },
                })
              }
            />
          )
        );
      })}
    </TaskListContainer>
  );
}
