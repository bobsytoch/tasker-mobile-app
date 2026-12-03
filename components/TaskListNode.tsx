import { setCompleted, Task } from "@/db/tasks";
import { Subtask } from "@/utils/subtasks";
import Checkbox from "expo-checkbox";
import { useSQLiteContext } from "expo-sqlite";
import { Pressable, Text, View } from "react-native";

export default function TaskListNode({
  t,
  onPress,
}: {
  t: Task | Subtask;
  onPress: () => void;
}) {
  const db = useSQLiteContext();
  const tc =
    "isCompleted" in t && t.isCompleted
      ? "text-gray-500 line-through"
      : "text-black";

  const bgc =
    "isCompleted" in t && t.isCompleted ? "opacity-50" : "opacity-100";

  return (
    <Pressable
      key={t.id}
      onPress={onPress}
      className={`flex gap-1 p-2 bg-white rounded-xl ${bgc}`}
    >
      <View className="flex flex-row items-start gap-3">
        {"isCompleted" in t && (
          <Checkbox
            value={t.isCompleted}
            onValueChange={(done) => setCompleted(db, t.id, done)}
            color="#6750a4"
          />
        )}
        <Text className={`shrink ${tc}`}>{t.label}</Text>
      </View>
      <Text className="text-gray-500 text-xs ml-auto">
        {new Date(t.dueDate).toLocaleDateString()}
      </Text>
    </Pressable>
  );
}
