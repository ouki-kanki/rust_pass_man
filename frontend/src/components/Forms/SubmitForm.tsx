import { useEffect, useState, type FormEvent } from "react";
import { Box, Input, TextInput, Button, Grid, Group } from '@mantine/core';
import styles from './submitForm.module.scss'; // Import our custom styles

export interface PasswordEntryInput {
  id?: number | null;
  appName: string;
  username: string;
  email: string;
  password: string;
}

interface SubmitFormProps {
  initialValues?: PasswordEntryInput | null;
  isSubmitting?: boolean;
  onSubmit: (values: PasswordEntryInput) => Promise<void> | void;
  onCancel: () => void;
}

const EMPTY_FORM: PasswordEntryInput = {
  id: null,
  appName: "",
  username: "",
  email: "",
  password: "",
};

export const SubmitForm = ({
  initialValues = null,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: SubmitFormProps) => {
  const [formValues, setFormValues] = useState<PasswordEntryInput>(initialValues ?? EMPTY_FORM);
  const isEditing = Boolean(initialValues?.id);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit(formValues);

    if (!isEditing) {
      setFormValues(EMPTY_FORM);
    }

    onCancel()
  }

  return (
    <Box p="md">
      <Grid>
        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Input.Label htmlFor="appName" style={{ color: 'dark', marginBottom: '0' }}>Application Name</Input.Label>
          <TextInput
            id="appName"
            value={formValues.appName}
            onChange={(e) => setFormValues((prev) => ({ ...prev, appName: e.target.value }))}
            placeholder="e.g. GitHub"
            required
            radius="md"
            style={{ height: '2.5rem', marginBottom: '0' }}
          />
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Input.Label htmlFor="username" style={{ color: 'dark', marginBottom: '0' }}>Username</Input.Label>
          <TextInput
            id="username"
            value={formValues.username}
            onChange={(e) => setFormValues((prev) => ({ ...prev, username: e.target.value }))}
            placeholder="e.g. johndoe"
            radius="md"
            style={{ height: '2.5rem', marginBottom: '0' }}
          />
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Input.Label htmlFor="email" style={{ color: 'dark', marginBottom: '0' }}>Email</Input.Label>
          <TextInput
            id="email"
            type="email"
            value={formValues.email}
            onChange={(e) => setFormValues((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="e.g. john@example.com"
            radius="md"
            style={{ height: '2.5rem', marginBottom: '0' }}
          />
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 6 }}>
          <Input.Label htmlFor="password" style={{ color: 'dark', marginBottom: '0' }}>Password</Input.Label>
          <TextInput
            id="password"
            type="password"
            value={formValues.password}
            onChange={(e) => setFormValues((prev) => ({ ...prev, password: e.target.value }))}
            placeholder="e.g. mysecretpassword"
            radius="md"
            style={{ height: '2.5rem', marginBottom: '0' }}
          />
        </Grid.Col>

        <Grid.Col span={{ base: 12 }}>
          <Group justify="flex-end" gap='sm' mt='md'>
            <Button
              size='md'
              onClick={onCancel}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="md"
              onClick={handleSubmit}
              loading={isSubmitting}
              radius="md"
            >
              {isEditing ? 'Update Entry' : 'Create Entry'}
            </Button>
          </Group>
        </Grid.Col>
      </Grid>
    </Box>
  );
};

