import React from "react";
import { Text } from "react-native";

type Props = {
  name?: string;
  size?: number;
  color?: string;
};

export const IconSymbol = ({ name, size, color }: Props) => {
  return (
    <Text style={{ fontSize: size ?? 16, color: color ?? "#000" }}>{name}</Text>
  );
};

export default IconSymbol;
