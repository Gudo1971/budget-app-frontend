import {
  HStack,
  Text,
  IconButton,
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverBody,
  useColorModeValue,
} from "@chakra-ui/react";
import { InfoOutlineIcon } from "@chakra-ui/icons";

type SubSectionHeaderProps = {
  label: string;
  info?: string;
};

export function SubSectionHeader({ label, info }: SubSectionHeaderProps) {
  const labelColor = useColorModeValue("gray.800", "gray.200");
  const iconColor = useColorModeValue("gray.600", "gray.400");
  const popoverBg = useColorModeValue("white", "gray.700");
  const arrowBg = useColorModeValue("white", "gray.800");
  const popoverBorder = useColorModeValue("gray.200", "whiteAlpha.300");
  const popoverText = useColorModeValue("gray.800", "gray.100");

  return (
    <HStack w="full" justify="space-between">
      <Text fontSize="sm" fontWeight="semibold" color={labelColor}>
        {label}
      </Text>

      {info && (
        <Popover placement="top-end">
          <PopoverTrigger>
            <IconButton
              aria-label="info"
              icon={<InfoOutlineIcon boxSize={3} />}
              size="xs"
              variant="ghost"
              color={iconColor}
              _hover={{ color: labelColor }}
              _active={{ bg: "transparent" }}
              _focus={{ boxShadow: "none" }}
            />
          </PopoverTrigger>
          <PopoverContent
            bg={popoverBg}
            border="1px solid"
            borderColor={popoverBorder}
            backdropFilter="blur(6px)"
            color={popoverText}
            p={3}
            maxW="260px"
          >
            <PopoverArrow bg={arrowBg} borderColor={popoverBorder} />
            <PopoverBody fontSize="sm">{info}</PopoverBody>
          </PopoverContent>
        </Popover>
      )}
    </HStack>
  );
}
