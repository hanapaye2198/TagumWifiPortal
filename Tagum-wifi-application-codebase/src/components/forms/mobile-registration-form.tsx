import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useEffect, useRef } from 'react';
import { Keyboard, StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';

import { AppButton } from '@/components/common/app-button';
import { colors, radius, spacing, typography } from '@/constants/tokens';
import { isValidPhilippineMobileNumber } from '@/lib/mobile';

const mobileRegistrationSchema = z.object({
  mobileNumber: z
    .string()
    .min(1, 'Enter your mobile number.')
    .refine((value) => isValidPhilippineMobileNumber(value), {
      message: 'Use a valid PH mobile number such as 09171234567 or +639171234567.',
    }),
});

type MobileRegistrationValues = z.infer<typeof mobileRegistrationSchema>;

interface MobileRegistrationFormProps {
  initialValue?: string | null;
  loading?: boolean;
  showHeader?: boolean;
  submitLabel?: string;
  onSubmit: (values: MobileRegistrationValues) => void | Promise<void>;
}

export function MobileRegistrationForm({
  initialValue,
  loading = false,
  showHeader = true,
  submitLabel = 'Save mobile number',
  onSubmit,
}: MobileRegistrationFormProps) {
  const inputRef = useRef<TextInput | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MobileRegistrationValues>({
    resolver: zodResolver(mobileRegistrationSchema),
    defaultValues: {
      mobileNumber: initialValue ?? '',
    },
  });

  useEffect(() => {
    reset({
      mobileNumber: initialValue ?? '',
    });
  }, [initialValue, reset]);

  function handlePressSubmit() {
    inputRef.current?.blur();
    Keyboard.dismiss();

    setTimeout(() => {
      void handleSubmit(onSubmit)();
    }, 80);
  }

  return (
    <View style={styles.form}>
      {showHeader ? (
        <View style={styles.copy}>
          <Text style={styles.title}>Enter mobile number</Text>
          <Text style={styles.description}>This will be used for hotspot login, receipts, and voucher lookup.</Text>
        </View>
      ) : null}

      <Controller
        control={control}
        name="mobileNumber"
        render={({ field: { onChange, value } }) => (
          <TextInput
            autoComplete="tel"
            blurOnSubmit
            keyboardType="phone-pad"
            onChangeText={onChange}
            placeholder="0917 123 4567"
            placeholderTextColor={colors.textMuted}
            ref={inputRef}
            returnKeyType="done"
            submitBehavior="blurAndSubmit"
            style={styles.input}
            value={value}
          />
        )}
      />
      {errors.mobileNumber ? <Text style={styles.error}>{errors.mobileNumber.message}</Text> : null}

      <Text style={styles.hint}>0917 123 4567 or +63917 123 4567</Text>

      <AppButton
        accessibilityLabel="Register mobile number for hotspot access"
        icon="cellphone-check"
        label={submitLabel}
        loading={loading}
        onPress={handlePressSubmit}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  copy: {
    gap: 2,
  },
  title: {
    color: colors.text,
    fontFamily: typography.displayBold,
    fontSize: 18,
  },
  description: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 18,
  },
  input: {
    backgroundColor: colors.backgroundStrong,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 15,
    color: colors.text,
    fontFamily: typography.body,
    fontSize: 17,
  },
  error: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
    marginTop: -4,
  },
  hint: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 11,
    lineHeight: 15,
    marginTop: -2,
  },
});
