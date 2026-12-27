import { useState } from "react";
import {
  Table,
  Text,
  ActionIcon,
  Group,
  CopyButton,
  Loader,
  Alert,
  Paper,
  Tooltip,
  Flex,
} from "@mantine/core";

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
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<number, boolean>
  >({});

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
    const rowKey = entry.id ?? index;

    return (
      <Table.Tr key={rowKey}>
        <Table.Td
          ta="left"
          fw={500}
          style={{ overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {entry.appName}
        </Table.Td>
        <Table.Td
          ta="left"
          style={{ overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {entry.username || (
            <Text component="span" c="dimmed" size="sm">
              —
            </Text>
          )}
        </Table.Td>
        <Table.Td
          ta="left"
          style={{ overflow: "hidden", textOverflow: "ellipsis" }}
        >
          {entry.email || (
            <Text component="span" c="dimmed" size="sm">
              —
            </Text>
          )}
        </Table.Td>
        <Table.Td ta="left" style={{ minWidth: 260 }}>
          <Flex
            justify="space-between"
            align="center"
            gap="xs"
            wrap="nowrap"
            w="100%"
          >
            <Text
              component="span"
              ff="monospace"
              size="sm"
              maw={220}
              style={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {isVisible ? entry.password : "••••••••••"}
            </Text>

            <Group gap={4} wrap="nowrap" style={{ flexShrink: 0 }}>
              <CopyButton value={entry.password} timeout={1500}>
                {({ copied, copy }) => (
                  <Tooltip
                    label={copied ? "Copied" : "Copy password"}
                    withArrow
                  >
                    <ActionIcon
                      variant="subtle"
                      size="sm"
                      color={copied ? "teal" : "gray"}
                      onClick={copy}
                      aria-label="Copy password"
                    >
                      {copied ? "✓" : "📋"}
                    </ActionIcon>
                  </Tooltip>
                )}
              </CopyButton>

              <Tooltip
                label={isVisible ? "Hide password" : "Show password"}
                withArrow
              >
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  onClick={() => togglePasswordVisibility(index)}
                  aria-label={isVisible ? "Hide password" : "Show password"}
                >
                  {isVisible ? "🙈" : "👁️"}
                </ActionIcon>
              </Tooltip>
            </Group>
          </Flex>
        </Table.Td>
      </Table.Tr>
    );
  });

  return (
    <Paper withBorder radius="md" p="md">
      <Table.ScrollContainer minWidth={600}>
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
