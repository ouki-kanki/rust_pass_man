import { useState } from 'react';
import {
  Table,
  Text,
  ActionIcon,
  Group,
  Container,
  Title,
  Loader,
  Alert,
  Paper,
} from '@mantine/core';

export interface PasswordEntry {
  id: number | null;
  appName: string;
  username: string | null;
  email: string | null;
  password: string;
}

export interface PasswordTableProps {
  entries: PasswordEntry[];
  loading: boolean;
  error: string | null;
}


export function PasswordTable({ entries, loading, error }: PasswordTableProps) {
  const [visiblePasswords, setVisiblePasswords] = useState<Record<number, boolean>>({});

  const togglePasswordVisibility = (index: number) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  if (loading) {
    return (
      <Group justify="center" p="xl">
        <Loader />
      </Group>
    );
  }

  if (error) {
    return (
      <Alert color="red" title="Error loading entries">
        {error}
      </Alert>
    );
  }

  const rows = entries.map((entry, index) => {
    const isVisible = !!visiblePasswords[index];
    const key = entry.id ?? index;

    return (
      <Table.Tr key={key}>
        <Table.Td fw={500} ta="left">{entry.appName}</Table.Td>

        <Table.Td ta='left'>{entry.username || <Text c="dimmed" size="sm">—</Text>}</Table.Td>

        <Table.Td ta="left">{entry.email || <Text c="dimmed" size="sm">—</Text>}</Table.Td>
        <Table.Td>
          <Group gap="xs" wrap="nowrap">
            <Text ff="monospace" size="sm">
              {isVisible ? entry.password : '••••••••••••'}
            </Text>
            <ActionIcon
              variant="subtle"
              size="sm"
              onClick={() => togglePasswordVisibility(index)}
              aria-label={isVisible ? 'Hide password' : 'Show password'}
            >
              {isVisible ? '🙈' : '👁️'}
            </ActionIcon>
          </Group>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <Paper withBorder radius="md" p="md">
      <Table.ScrollContainer minWidth={500}>
        <Table striped highlightOnHover verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>App</Table.Th>
              <Table.Th>Username</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Password</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.length > 0 ? (
              rows
            ) : (
              <Table.Tr>
                <Table.Td colSpan={4} ta="center" py="lg">
                  <Text c="dimmed">No password entries found.</Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Paper>
  );
}
