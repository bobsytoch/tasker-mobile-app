import { Pressable, StyleSheet } from "react-native";
import { SymbolView, type SymbolViewProps } from "expo-symbols";

export type IconButtonProps = {
  name: SymbolViewProps["name"];
  onPress?: () => void;
  size?: number;
  disabled?: boolean;
  tintColor?: string;
};

export default function IconButton({
  name,
  onPress = () => {},
  size = 28,
  disabled = false,
  tintColor = "#6750a4",
}: IconButtonProps) {
  const touchSize = size + Math.round(size / 1.5);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.container,
        { width: touchSize, height: touchSize },
        disabled && styles.disabled,
      ]}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <SymbolView name={name} size={size} tintColor={tintColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.5,
  },
});
