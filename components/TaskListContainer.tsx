import { ReactNode } from "react";
import { ScrollView, ScrollViewProps } from "react-native";

type Props = ScrollViewProps & {
  children: ReactNode;
  contentContainerClassName?: string;
};

export default function TaskListContainer({
  children,
  contentContainerClassName,
  className,
  ...scrollViewProps
}: Props) {
  return (
    <ScrollView
      className={`flex-1 bg-gray-100 ${className}`}
      contentContainerClassName={`pt-2 pb-12 px-1 gap-2 ${contentContainerClassName}`}
      {...scrollViewProps}
    >
      {children}
    </ScrollView>
  );
}
