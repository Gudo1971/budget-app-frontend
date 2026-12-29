import {
  Flex,
  Box,
  VStack,
  Text,
  NumberInput,
  NumberInputField,
  Button,
  useToast,
  useColorModeValue,
  IconButton,
} from "@chakra-ui/react";
import { useState, useEffect, useRef } from "react";

import { saveBudget, updateBudget } from "../api/budgetApi";
import { useBudget } from "../hooks/useBudget";

import { FiSettings } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useNeonColor } from "@/hooks/useNeonColor";
import { t, getLocale, formatNumber } from "@/i18n/i18n";

type BudgetFormProps = {
  month: string;
  suggested: number | null;
  suggestionNote?: string;
  message: string;
  onUpdated: () => void | Promise<void>;
  isSaved: boolean;
  onRequireSave: () => void;
  setIsSaved: React.Dispatch<React.SetStateAction<boolean>>;
  remaining: number;
  totalExpenses: number;
};

export function BudgetForm({
  month,
  suggested,
  suggestionNote,
  message,
  onUpdated,
  isSaved,
  onRequireSave,
  remaining,
  totalExpenses,
}: BudgetFormProps) {
  const navigate = useNavigate();
  const toast = useToast();
  const { budget, refetch } = useBudget(month);

  const inputRef = useRef<HTMLInputElement>(null);

  const hasBudget =
    budget &&
    typeof budget.total_budget === "number" &&
    budget.total_budget > 0;

  // The input holds the amount set by the user; the rollover comes on top.
  const rollover = budget?.rollover ?? 0;
  const setAmount = (total: number) => Number((total - rollover).toFixed(2));

  const originalValue = hasBudget ? setAmount(budget.total_budget) : null;

  const initialValue = hasBudget
    ? setAmount(budget.total_budget)
    : (suggested ?? 0);

  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(false);

  const totalValue = Number((value + rollover).toFixed(2));

  // ⭐ remaining wordt altijd dynamisch berekend
  const localRemaining = Number((totalValue - totalExpenses).toFixed(2));

  // ⭐ Wanneer budget verandert → update value
  useEffect(() => {
    if (hasBudget) {
      setValue(setAmount(budget.total_budget));
    } else if (suggested != null) {
      setValue(suggested);
    }
  }, [budget, suggested]);

  const [year, monthNumber] = month.split("-").map(Number);
  const previousMonthName = new Date(
    year,
    monthNumber - 2,
  ).toLocaleDateString(getLocale(), { month: "long" });
  const euro = (amount: number) =>
    amount.toLocaleString(getLocale(), { style: "currency", currency: "EUR" });

  const bg = useColorModeValue("rgba(255,255,255,0.06)", "rgba(0,0,0,0.35)");
  const border = useColorModeValue("whiteAlpha.300", "whiteAlpha.200");
  const inputText = useColorModeValue("gray.800", "white");
  const neon = useNeonColor(month);

  // ⭐ Disabled‑logica
  const isUnchanged = hasBudget && Number(value) === Number(originalValue);

  const isInvalid = Number.isNaN(value) || value < 0 || localRemaining < 0;

  const disableSave = isUnchanged || isInvalid;

  const handleSave = async () => {
    try {
      setLoading(true);

      if (hasBudget) {
        await updateBudget(month, {
          total_budget: totalValue,
          remaining: localRemaining,
        });
      } else {
        await saveBudget({
          month,
          total_budget: totalValue,
          remaining: localRemaining,
        });
      }

      toast({
        title: t("budget.saved"),
        status: "success",
        duration: 2000,
      });

      await onUpdated();
      await refetch(); // ⭐ nieuwe budgetwaarde ophalen
    } catch (err) {
      toast({
        title: t("common.saveFailed"),
        status: "error",
        duration: 2000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      p={5}
      borderRadius="lg"
      bg={bg}
      border="1px solid"
      borderColor={border}
      backdropFilter="blur(8px)"
      boxShadow={`0 0 25px ${neon.glow}`}
      transition="0.25s ease"
      minH="140px"
      _hover={{
        transform: "scale(1.01)",
        boxShadow: `0 0 35px ${neon.glow}`,
      }}
    >
      <VStack align="stretch" spacing={3}>
        <Flex justify="space-between" align="flex-start" w="100%">
          <VStack align="flex-start" spacing={0} flex="1">
            <Text fontSize="sm" color="gray.400">
              {t("budget.setMonthly")}
            </Text>

            {suggested !== null && suggested > 0 && !hasBudget && (
              <Text fontSize="xs" color="orange.300" mt={1} lineHeight="1.2">
                {t("budget.smartSuggestion")}: €{formatNumber(suggested)}
                {suggestionNote && <Box as="span" display="block">{suggestionNote}</Box>}
              </Text>
            )}
          </VStack>

          <IconButton
            icon={<FiSettings />}
            aria-label={t("common.settings")}
            variant="ghost"
            color="gray.300"
            onClick={() => {
              if (!isSaved) {
                onRequireSave();
                return;
              }
              navigate(`/app/budget/settings/${month.replace("-", "/")}`);
            }}
          />
        </Flex>

        {message && (
          <Text fontSize="sm" color="gray.400">
            {message}
          </Text>
        )}

        <NumberInput
          value={value}
          onChange={(v) => setValue(Number(v))}
          min={0}
          precision={2}
        >
          <NumberInputField
            ref={inputRef}
            placeholder={t("budget.amountPlaceholder")}
            fontSize="lg"
            fontWeight="bold"
            color={hasBudget ? inputText : "gray.400"}
            borderColor={hasBudget ? neon.color : "orange.300"}
            _focus={{
              borderColor: neon.color,
              boxShadow: `0 0 15px ${neon.glow}`,
              color: inputText,
            }}
          />
        </NumberInput>

        {rollover > 0 && (
          <Box fontSize="sm">
            <Flex justify="space-between" color="gray.500">
              <Text>
                {t("budget.rolloverFrom", { month: previousMonthName })}
              </Text>
              <Text>+ {euro(rollover)}</Text>
            </Flex>
            <Flex justify="space-between" fontWeight="bold">
              <Text>{t("budget.totalMonthly")}</Text>
              <Text>{euro(totalValue)}</Text>
            </Flex>
          </Box>
        )}

        {!hasBudget && (
          <Text fontSize="xs" color="orange.300">
            {t("budget.suggestedAmount")}
          </Text>
        )}

        <Button
          onClick={handleSave}
          isLoading={loading}
          isDisabled={disableSave}
          size="md"
          borderRadius="md"
          bg={disableSave ? "gray.600" : neon.color}
          color="white"
          _hover={
            disableSave
              ? {}
              : {
                  bg: neon.color,
                  boxShadow: `0 0 20px ${neon.glow}`,
                  transform: "scale(1.02)",
                }
          }
          transition="0.2s ease"
        >
          {isUnchanged ? t("common.noChanges") : t("common.save")}
        </Button>
      </VStack>
    </Box>
  );
}
