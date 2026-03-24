import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { z } from 'zod';

import { colors, radius, spacing, typography } from '@/constants/tokens';
import type { Barangay, User } from '@/types/models';
import { AppButton } from '@/components/common/app-button';
import { FilterChip } from '@/components/common/filter-chip';
import { SearchInput } from '@/components/common/search-input';

const profileSchema = z.object({
  fullName: z.string().min(2, 'Enter a display name.'),
  role: z.enum(['resident', 'visitor', 'student', 'employee']),
  preferredBarangayId: z.string().nullable(),
  notificationPreferences: z.object({
    announcements: z.boolean(),
    emergency: z.boolean(),
    services: z.boolean(),
    tourism: z.boolean(),
  }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileFormProps {
  initialValues: User;
  barangays: Barangay[];
  onSubmit: (values: ProfileFormValues) => void;
}

function ToggleRow({
  label,
  description,
  value,
  onValueChange,
}: {
  label: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleCopy}>
        <Text style={styles.toggleTitle}>{label}</Text>
        <Text style={styles.toggleDescription}>{description}</Text>
      </View>
      <Switch
        onValueChange={onValueChange}
        thumbColor={value ? '#FFFFFF' : '#FFFFFF'}
        trackColor={{ false: colors.border, true: colors.primary }}
        value={value}
      />
    </View>
  );
}

export function ProfileForm({ initialValues, barangays, onSubmit }: ProfileFormProps) {
  const [barangaySearch, setBarangaySearch] = useState('');
  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialValues,
  });

  const filteredBarangays = barangays.filter((item) =>
    item.name.toLowerCase().includes(barangaySearch.trim().toLowerCase())
  );
  const selectedBarangay = watch('preferredBarangayId');

  return (
    <View style={styles.form}>
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Display name</Text>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, value } }) => (
            <TextInput
              onChangeText={onChange}
              placeholder="Enter your name"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
              value={value}
            />
          )}
        />
        {errors.fullName ? <Text style={styles.error}>{errors.fullName.message}</Text> : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Profile type</Text>
        <Controller
          control={control}
          name="role"
          render={({ field: { onChange, value } }) => (
            <View style={styles.choiceRow}>
              <FilterChip active={value === 'resident'} label="Resident" onPress={() => onChange('resident')} />
              <FilterChip active={value === 'visitor'} label="Visitor" onPress={() => onChange('visitor')} />
              <FilterChip active={value === 'student'} label="Student" onPress={() => onChange('student')} />
              <FilterChip active={value === 'employee'} label="Employee" onPress={() => onChange('employee')} />
            </View>
          )}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Preferred barangay</Text>
        <SearchInput
          onChangeText={setBarangaySearch}
          placeholder="Search barangay"
          value={barangaySearch}
        />
        <Controller
          control={control}
          name="preferredBarangayId"
          render={({ field: { onChange } }) => (
            <View style={styles.choiceWrap}>
              {filteredBarangays.map((item) => (
                <FilterChip
                  active={selectedBarangay === item.id}
                  key={item.id}
                  label={item.name}
                  onPress={() => onChange(item.id)}
                />
              ))}
            </View>
          )}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Notifications</Text>
        <Controller
          control={control}
          name="notificationPreferences.announcements"
          render={({ field: { onChange, value } }) => (
            <ToggleRow
              description="Official city updates and bulletin notices"
              label="Announcements"
              onValueChange={onChange}
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="notificationPreferences.emergency"
          render={({ field: { onChange, value } }) => (
            <ToggleRow
              description="Priority alerts, hotlines, and disaster advisories"
              label="Emergency alerts"
              onValueChange={onChange}
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="notificationPreferences.services"
          render={({ field: { onChange, value } }) => (
            <ToggleRow
              description="Service directory and city program reminders"
              label="Service updates"
              onValueChange={onChange}
              value={value}
            />
          )}
        />
        <Controller
          control={control}
          name="notificationPreferences.tourism"
          render={({ field: { onChange, value } }) => (
            <ToggleRow
              description="Tourism highlights and city visitor information"
              label="Tourism updates"
              onValueChange={onChange}
              value={value}
            />
          )}
        />
      </View>

      <AppButton label="Save preferences" onPress={handleSubmit(onSubmit)} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontFamily: typography.displaySemiBold,
    fontSize: 15,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    fontFamily: typography.body,
    fontSize: 15,
  },
  error: {
    color: colors.danger,
    fontFamily: typography.bodyMedium,
    fontSize: 12,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  choiceWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  toggleRow: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
    alignItems: 'center',
  },
  toggleCopy: {
    flex: 1,
    gap: 4,
  },
  toggleTitle: {
    color: colors.text,
    fontFamily: typography.bodySemiBold,
    fontSize: 14,
  },
  toggleDescription: {
    color: colors.textMuted,
    fontFamily: typography.body,
    fontSize: 13,
    lineHeight: 18,
  },
});
