import { Box, useColorModeValue } from "@chakra-ui/react";
import { ReactNode } from "react";

export const CardWrapper = ({ children }: { children: ReactNode }) => {
  const bg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "transparent");

  return (
    <Box
      w="100%"
      maxW="500px"
      bg={bg}
      border="1px solid"
      borderColor={borderColor}
      borderRadius="lg"
      boxShadow="md"
      p={4}
      mx="auto"
      display="flex"
      flexDirection="column"
      gap={4}
      overflow="hidden" // ⭐ FIX: hoeken blijven rond, inhoud blijft binnen de kaart
    >
      {children}
    </Box>
  );
};
