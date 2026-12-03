import { TextInput } from "react-native";

export default function CustomTextInput({
  label,
  onChangeText,
}: {
  label: string;
  onChangeText: (t: string) => void;
}) {
  return (
    <TextInput
      placeholder="Task label*"
      className="text-lg mb-3 p-2 border-2 rounded-sm border-gray-300"
      onChangeText={onChangeText}
      value={label}
      placeholderTextColor="#99a1af"
    />
  );
}
