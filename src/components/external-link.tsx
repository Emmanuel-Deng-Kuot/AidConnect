import React from "react";
import { Text, TouchableOpacity } from "react-native";

export const ExternalLink = ({ children, onPress }: any) => (
  <TouchableOpacity onPress={onPress}>
    <Text>{children}</Text>
  </TouchableOpacity>
);

export default ExternalLink;
