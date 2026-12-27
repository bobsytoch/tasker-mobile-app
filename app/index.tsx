import { Pressable, Text, View } from "react-native";

import TaskListContainer from "@/components/TaskListContainer";
import TaskListNode from "@/components/TaskListNode";
import { getTasks, getTodayProgress, Task } from "@/db/tasks";
import { useDbVersion } from "@/utils/dbVersion";
import SegmentedControl from "@expo/ui/community/segmented-control";
import Checkbox from "expo-checkbox";
import { SymbolView } from "expo-symbols";
import Svg, { Path } from "react-native-svg";
import { useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { Fragment, useCallback, useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabOneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sortIndex, setSortIndex] = useState(0);
  const [showCompleteTasks, setShowCompleteTasks] = useState(true);
  const [dailyTasksPercentage, setDailyTasksPercentage] = useState(0);
  const dbVersion = useDbVersion((s) => s.version);
  const db = useSQLiteContext();

  useEffect(() => {
    (async () => {
      const progress = await getTodayProgress(db);
      setDailyTasksPercentage(progress.percent);
    })();
  }, [dbVersion, db, setDailyTasksPercentage]);

  const angle = dailyTasksPercentage * 1.8;
  const rad = (angle * Math.PI) / 180;
  const endX = 70 - 40 * Math.cos(rad);
  const endY = 60 - 40 * Math.sin(rad);
  const largeArcFlag = angle >= 180 ? 1 : 0;

  return (
    <View
      className="flex flex-1 bg-white"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View className="flex items-center p-3">
        <Text className="text-xl font-semibold">Tasker</Text>
        <View style={{ position: "relative", width: 140, height: 70 }}>
          <Svg width={140} height={70}>
            <Path
              d="M 30 60 A 40 40 0 0 1 110 60"
              fill="none"
              stroke="rgba(0,0,0,0.4)"
              strokeWidth={4}
            />
            <Path
              d={`M 30 60 A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY}`}
              fill="none"
              stroke="black"
              strokeWidth={4}
            />
          </Svg>
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 40,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#111" }}>
              {Math.round(dailyTasksPercentage)}%
            </Text>
          </View>
        </View>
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
      <View
        className="flex gap-2"
        style={{ position: "absolute", right: 12, bottom: insets.bottom + 4 }}
      >
        <Pressable
          className="size-14 flex items-center justify-center bg-[#6750a4] rounded-2xl"
          onPress={() => {
            router.navigate("/modal");
          }}
        >
          <SymbolView
            name={{
              ios: "list.bullet",
              android: "list",
              web: "list",
            }}
            size={20}
            tintColor="white"
          />
        </Pressable>

        <Pressable
          className="size-14 flex items-center justify-center bg-[#6750a4] rounded-2xl"
          onPress={() => router.navigate("/tasks/new")}
        >
          <SymbolView
            name={{
              ios: "plus",
              android: "add",
              web: "add",
            }}
            size={20}
            tintColor="white"
          />
        </Pressable>
      </View>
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
      {sortIndex === 0 ? (
        <SortedByDueDateTaskList
          tasks={tasks}
          showCompleteTasks={showCompleteTasks}
        />
      ) : (
        <SortedByName
          sortedTasks={sortedTasks}
          showCompleteTasks={showCompleteTasks}
        />
      )}
    </TaskListContainer>
  );
}

function SortedByDueDateTaskList({
  tasks,
  showCompleteTasks,
}: {
  tasks: Task[];
  showCompleteTasks: boolean;
}) {
  const router = useRouter();

  const day = new Date();
  const today = day.setHours(0, 0, 0, 0);
  const tomorrow = day.setDate(day.getDate() + 1);
  const nextWeek = day.setDate(day.getDate() + ((8 - day.getDay()) % 7));

  const getTitle = (due: number) => {
    if (due < today) return "Overdue";
    if (due < tomorrow) return "Due today";
    if (due < nextWeek) return "Due this week";
    return "Other";
  };

  let currentTitle = "";
  return tasks.map((t) => {
    if (t.isCompleted && !showCompleteTasks) return;

    const title = getTitle(t.dueDate);
    const showDivider = title !== currentTitle;
    currentTitle = title;

    return (
      <Fragment key={t.id}>
        {showDivider && (
          <Text className="bg-[#8570bf] text-white py-1 px-2 rounded-xl">
            {title}
          </Text>
        )}
        <TaskListNode
          t={t}
          onPress={() =>
            router.navigate({
              pathname: "/tasks/[id]/edit",
              params: { id: t.id },
            })
          }
        />
      </Fragment>
    );
  });
}

function SortedByName({
  sortedTasks,
  showCompleteTasks,
}: {
  sortedTasks: Task[];
  showCompleteTasks: boolean;
}) {
  const router = useRouter();

  return sortedTasks.map((t) => {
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
  });
}
